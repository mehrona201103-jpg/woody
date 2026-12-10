"""Woody Code Runner: запуск проектов пользователя локально (на сервере/компьютере Woody) в ограниченной среде.

Как это устроено
  • проект пишется в личную рабочую папку, зависимости ставятся там же (venv / npm);
  • процесс получает порт из PORT (и мы находим реальный порт, даже если код слушает 5000/8000/3000 сам);
  • наружу проект отдаётся через Woody по ссылке /preview/<id>/ (на хостинге открыт только один порт);
  • защита: чистое окружение без секретов Woody, лимиты ресурсов, отдельный непривилегированный uid на каждого
    пользователя (когда Woody запущен от root, как в Docker), таймаут жизни, проверка кода на явно опасное,
    запуск только после разрешения «terminal» и только на платных тарифах.
Полной изоляции без контейнеров не бывает — поэтому на боевом сервере запуск включается переменной WOODY_CODE_RUN=1.
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import secrets
import shutil
import signal
import socket
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Awaitable, Callable

from backend.config import get_settings
from backend.core import codegen

logger = logging.getLogger("woody.runner")
settings = get_settings()

IS_POSIX = os.name == "posix"
ROOT_DIR = Path(os.getenv("WOODY_RUN_DIR") or (Path(os.getenv("TMPDIR", "/tmp")) / "woody_runs"))
PORT_LO, PORT_HI = 9100, 9399
MAX_GLOBAL = int(os.getenv("WOODY_RUN_MAX", "8"))
LIMITS = {
    "pro": {"ttl": 30 * 60, "concurrent": 1, "mem_mb": 512},
    "ultra": {"ttl": 3 * 60 * 60, "concurrent": 2, "mem_mb": 1024},
}
SETUP_TIMEOUT = 300
READY_TIMEOUT = 50

Step = Callable[[str, str], None]  # (текст, вид)


def enabled() -> bool:
    """Запуск включён: явно WOODY_CODE_RUN=1, либо по умолчанию вне production (твой компьютер)."""
    raw = (os.getenv("WOODY_CODE_RUN") or "").strip().lower()
    if raw in ("1", "true", "yes", "on"):
        return True
    if raw in ("0", "false", "no", "off"):
        return False
    return settings.app_env != "production"


def _is_root() -> bool:
    return IS_POSIX and hasattr(os, "geteuid") and os.geteuid() == 0


def _uid_for(user_id: int) -> int:
    return 30000 + (int(user_id) % 30000)


_DROP: dict = {"ok": None, "why": ""}


async def can_drop() -> bool:
    """Можно ли запускать процессы под отдельным uid. На Railway/в некоторых контейнерах setuid запрещён (Errno 1) — тогда работаем без смены uid."""
    if _DROP["ok"] is not None:
        return bool(_DROP["ok"])
    ok, why = False, ""
    if _is_root():
        try:
            proc = await asyncio.create_subprocess_exec(sys.executable, "-c", "pass", preexec_fn=_preexec(_uid_for(0) + 1, 60),
                                                        stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL, stdin=asyncio.subprocess.DEVNULL)
            ok = (await proc.wait()) == 0
            why = "" if ok else "процесс не стартовал под другим uid"
        except Exception as exc:  # noqa: BLE001
            ok, why = False, f"{type(exc).__name__}: {exc}"
    else:
        why = "Woody запущен не от root"
    _DROP.update(ok=ok, why=why)
    return ok


async def _uid(user_id: int) -> int | None:
    return _uid_for(user_id) if await can_drop() else None


# журнал запусков для админки и диагностики
EVENTS: list[dict] = []


def _log_event(user_id: int, project: str, ok: bool, error: str = "", kind: str = "") -> None:
    EVENTS.append({"t": int(time.time()), "user": int(user_id), "project": project, "ok": ok, "error": error[:300], "kind": kind})
    del EVENTS[:-60]


# ------------------------------------------------------------------ проверка кода
_DANGER = [
    (r"rm\s+-rf?\s+(/|~|\$HOME|\*)(\s|$)", "удаление корня/домашней папки"),
    (r":\(\)\s*\{\s*:\|:&\s*\};:", "fork-бомба"),
    (r"\bmkfs(\.\w+)?\b|\bdd\s+if=/dev/(zero|random|urandom)|>\s*/dev/sd", "порча диска"),
    (r"/dev/tcp/|\bnc\s+(-\w+\s+)*-e\b|bash\s+-i\s*>&|\bncat\b.*-e", "reverse shell"),
    (r"\b(xmrig|minerd|cpuminer|stratum\+tcp)\b", "майнер"),
    (r"\b(masscan|nmap|hydra|sqlmap|metasploit|msfconsole|aircrack)\b", "сканер/атакующий инструмент"),
    (r"/proc/(\d+|self|\*)/(environ|mem|maps|cmdline)", "чтение окружения процессов"),
    (r"/etc/(shadow|sudoers)|/root/|\.ssh/id_|\.aws/credentials", "чтение секретов системы"),
    (r"woody\.db|/app/data|\bWOODY_ACCESS_TOKEN\b|\bOPENAI_API_KEY\b|AI_PROVIDER_\d|RAILWAY_API_TOKEN|ADMIN_PANEL_KEY", "доступ к данным Woody"),
    (r"\b(shutdown|reboot|halt|poweroff)\s+(-\w+\s*)*(now|-h|0)\b", "выключение машины"),
]
_DANGER_RE = [(re.compile(p, re.I), why) for p, why in _DANGER]


def scan(files: dict[str, str]) -> list[str]:
    bad: list[str] = []
    for path, code in files.items():
        if len(code) > 400_000:
            bad.append(f"{path}: файл слишком большой для запуска")
            continue
        for rx, why in _DANGER_RE:
            if rx.search(code):
                bad.append(f"{path}: {why}")
                break
    return bad[:6]


# ------------------------------------------------------------------ определение способа запуска
@dataclass
class Plan:
    kind: str                                   # python | node | static
    setup: list[list[str]] = field(default_factory=list)
    cmd: list[str] = field(default_factory=list)
    note: str = ""


def _py(ws: Path) -> str:
    return str(ws / (".venv/Scripts/python.exe" if os.name == "nt" else ".venv/bin/python"))


def detect(files: dict[str, str], ws: Path) -> Plan | None:
    names = set(files)
    top = {n for n in names if "/" not in n}
    if "package.json" in names:
        try:
            pkg = json.loads(files["package.json"])
        except Exception:  # noqa: BLE001
            pkg = {}
        setup = [["npm", "install", "--no-audit", "--no-fund", "--loglevel=error"]]
        scripts = pkg.get("scripts") or {}
        if "start" in scripts:
            return Plan("node", setup, ["npm", "start", "--silent"])
        entry = pkg.get("main") or next((n for n in ("server.js", "index.js", "app.js", "main.js") if n in names), None)
        if entry:
            return Plan("node", setup, ["node", entry])
        return None
    py_files = [n for n in names if n.endswith(".py")]
    if py_files:
        entry = next((n for n in ("main.py", "app.py", "server.py", "run.py", "bot.py", "src/main.py", "app/main.py") if n in names), None) \
            or next((n for n in sorted(py_files) if "/" not in n), None)
        setup = [[sys.executable, "-m", "venv", ".venv"]]
        if "requirements.txt" in names:
            setup.append([_py(ws), "-m", "pip", "install", "-q", "-r", "requirements.txt"])
        if "manage.py" in names:
            return Plan("python", setup, [_py(ws), "manage.py", "runserver", "0.0.0.0:{PORT}"])
        if entry:
            text = files.get(entry, "")
            mod = re.sub(r"\.py$", "", entry).replace("/", ".")
            if "FastAPI(" in text and "uvicorn.run" not in text:
                setup.append([_py(ws), "-m", "pip", "install", "-q", "uvicorn[standard]"])
                return Plan("python", setup, [_py(ws), "-m", "uvicorn", f"{mod}:app", "--host", "0.0.0.0", "--port", "{PORT}"])
            if "Flask(" in text and ".run(" not in text:
                return Plan("python", setup, [_py(ws), "-m", "flask", "--app", entry, "run", "--host", "0.0.0.0", "--port", "{PORT}"])
            return Plan("python", setup, [_py(ws), entry])
        return None
    if "index.html" in top:
        return Plan("static", [], [sys.executable, "-m", "http.server", "{PORT}", "--bind", "127.0.0.1"])
    return None


# ------------------------------------------------------------------ запущенные проекты
@dataclass
class Run:
    id: str
    user_id: int
    project: str
    port: int
    ws: Path
    log: Path
    started: float
    ttl: int
    kind: str
    cmd: str
    proc: asyncio.subprocess.Process | None = None
    status: str = "starting"          # starting | running | crashed | stopped | expired
    real_port: int = 0

    @property
    def path(self) -> str:
        return f"/preview/{self.id}/"

    def alive(self) -> bool:
        return self.proc is not None and self.proc.returncode is None

    def public(self) -> dict:
        return {"id": self.id, "project": self.project, "port": self.real_port or self.port, "path": self.path, "status": self.status if self.alive() or self.status != "running" else "running",
                "kind": self.kind, "cmd": self.cmd, "uptime": int(time.time() - self.started), "left": max(0, int(self.ttl - (time.time() - self.started))), "alive": self.alive()}


RUNS: dict[str, Run] = {}


def get(run_id: str) -> Run | None:
    return RUNS.get(run_id)


def for_user(user_id: int) -> list[Run]:
    return [r for r in RUNS.values() if r.user_id == user_id]


def tail(run: Run, n: int = 40, max_chars: int = 5000) -> str:
    try:
        data = run.log.read_text(encoding="utf-8", errors="replace")
    except Exception:  # noqa: BLE001
        return ""
    lines = data.splitlines()[-n:]
    return "\n".join(lines)[-max_chars:]


def _free_port() -> int:
    used = {r.port for r in RUNS.values() if r.alive()} | {r.real_port for r in RUNS.values() if r.alive()}
    for _ in range(200):
        p = PORT_LO + secrets.randbelow(PORT_HI - PORT_LO)
        if p in used:
            continue
        with socket.socket() as s:
            try:
                s.bind(("127.0.0.1", p))
                return p
            except OSError:
                continue
    raise RuntimeError("Нет свободных портов для запуска.")


def _port_open(port: int) -> bool:
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.4):
            return True
    except OSError:
        return False


_PORT_RE = re.compile(r"(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::\]|:::|port|порт)\D{0,4}(\d{4,5})", re.I)


def _env(ws: Path, port: int, mem_mb: int) -> dict[str, str]:
    """Чистое окружение: никаких ключей и токенов Woody."""
    env = {
        "PATH": os.getenv("PATH", "/usr/local/bin:/usr/bin:/bin"),
        "HOME": str(ws), "TMPDIR": str(ws / ".tmp"), "LANG": "C.UTF-8",
        "PORT": str(port), "HOST": "0.0.0.0",
        "PYTHONUNBUFFERED": "1", "PYTHONDONTWRITEBYTECODE": "1", "PIP_DISABLE_PIP_VERSION_CHECK": "1", "PIP_NO_INPUT": "1",
        "NODE_OPTIONS": f"--max-old-space-size={max(128, mem_mb - 128)}", "npm_config_cache": str(ws / ".npm"), "CI": "1",
        "FORCE_COLOR": "0", "NO_COLOR": "1",
    }
    if os.name == "nt":
        for k in ("SYSTEMROOT", "COMSPEC", "PATHEXT", "USERPROFILE"):
            if os.getenv(k):
                env[k] = os.environ[k]
    return env


def _preexec(uid: int | None, cpu_s: int):
    def fn() -> None:
        import resource
        os.setsid()
        for res, val in ((resource.RLIMIT_CPU, cpu_s), (resource.RLIMIT_FSIZE, 300 * 1024 * 1024), (resource.RLIMIT_NOFILE, 1024), (resource.RLIMIT_CORE, 0)):
            try:
                resource.setrlimit(res, (val, val))
            except Exception:  # noqa: BLE001
                pass
        if uid is not None:
            try:
                resource.setrlimit(resource.RLIMIT_NPROC, (256, 256))
            except Exception:  # noqa: BLE001
                pass
            os.setgid(uid)
            try:
                os.setgroups([])
            except Exception:  # noqa: BLE001
                pass
            os.setuid(uid)
    return fn


async def _spawn(argv: list[str], ws: Path, env: dict[str, str], log_fh, uid: int | None, cpu_s: int) -> asyncio.subprocess.Process:
    kw: dict = {"cwd": str(ws), "env": env, "stdout": log_fh, "stderr": asyncio.subprocess.STDOUT, "stdin": asyncio.subprocess.DEVNULL}
    if IS_POSIX:
        kw["preexec_fn"] = _preexec(uid, cpu_s)
    return await asyncio.create_subprocess_exec(*argv, **kw)


def _kill(proc: asyncio.subprocess.Process | None) -> None:
    if proc is None or proc.returncode is not None:
        return
    try:
        if IS_POSIX:
            os.killpg(proc.pid, signal.SIGTERM)
        else:
            proc.terminate()
    except Exception:  # noqa: BLE001
        pass

    async def hard() -> None:
        await asyncio.sleep(3)
        if proc.returncode is None:
            try:
                if IS_POSIX:
                    os.killpg(proc.pid, signal.SIGKILL)
                else:
                    proc.kill()
            except Exception:  # noqa: BLE001
                pass
    try:
        asyncio.get_running_loop().create_task(hard())
    except RuntimeError:
        pass


def stop(run_id: str) -> bool:
    run = RUNS.get(run_id)
    if not run:
        return False
    _kill(run.proc)
    run.status = "stopped"
    return True


def stop_user(user_id: int) -> int:
    n = 0
    for r in for_user(user_id):
        if r.alive():
            n += 1
        stop(r.id)
    return n


def stop_all() -> None:
    for r in list(RUNS.values()):
        _kill(r.proc)


async def reaper() -> None:
    """Фоновая уборка: гасит просроченные проекты и забывает давно умершие."""
    while True:
        await asyncio.sleep(30)
        now = time.time()
        for rid, r in list(RUNS.items()):
            if r.alive() and now - r.started > r.ttl:
                _kill(r.proc)
                r.status = "expired"
            elif not r.alive():
                if r.status in ("running", "starting"):
                    r.status = "crashed"
                if now - r.started > r.ttl + 1800:
                    RUNS.pop(rid, None)


# ------------------------------------------------------------------ рабочая папка
def workspace_dir(user_id: int) -> Path:
    return ROOT_DIR / f"u{int(user_id)}"


def write_files(user_id: int, project: str, files: dict[str, str]) -> Path:
    ws = workspace_dir(user_id)
    meta = ws / ".woody_project"
    ROOT_DIR.mkdir(parents=True, exist_ok=True)
    try:
        os.chmod(ROOT_DIR, 0o711)
    except Exception:  # noqa: BLE001
        pass
    if ws.exists() and (not meta.exists() or meta.read_text(errors="ignore").strip() != project):
        shutil.rmtree(ws, ignore_errors=True)
    ws.mkdir(parents=True, exist_ok=True)
    (ws / ".tmp").mkdir(exist_ok=True)
    meta.write_text(project, encoding="utf-8")
    for rel, code in files.items():
        clean = codegen.clean_path(rel)
        if not clean:
            continue
        target = (ws / clean).resolve()
        if ws.resolve() not in target.parents:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(code, encoding="utf-8")
    if _is_root() and _DROP["ok"]:
        uid = _uid_for(user_id)
        for base, dirs, fs in os.walk(ws):
            for n in dirs + fs:
                try:
                    os.chown(os.path.join(base, n), uid, uid, follow_symlinks=False)
                except Exception:  # noqa: BLE001
                    pass
        try:
            os.chown(ws, uid, uid)
            os.chmod(ws, 0o700)
        except Exception:  # noqa: BLE001
            pass
    return ws


def harden() -> None:
    """Вызывается при старте Woody от root: закрывает данные и ключи от процессов пользователей (они идут под другим uid)."""
    if not (enabled() and _is_root() and _DROP["ok"]):
        return
    try:
        data = Path(settings.db_path).parent
        data.mkdir(parents=True, exist_ok=True)
        os.chmod(data, 0o700)
        env_file = Path(os.getenv("WOODY_ENV_FILE") or ".env")
        if env_file.exists():
            os.chmod(env_file, 0o600)
        logger.info("Woody Code Runner: данные закрыты (700), процессы проектов идут под отдельными uid")
    except Exception as exc:  # noqa: BLE001
        logger.warning("harden: %s", exc)


# ------------------------------------------------------------------ запуск
async def _run_setup(plan: Plan, ws: Path, env: dict[str, str], log_path: Path, uid: int | None, step: Step) -> str | None:
    for argv in plan.setup:
        pretty = " ".join(Path(a).name if i == 0 else a for i, a in enumerate(argv))[:80]
        if argv[0] == "npm" and not shutil.which("npm"):
            return "На сервере не установлен Node.js/npm — Node-проект здесь не запустить."
        if argv[:3][-2:] == ["-m", "venv"] and (ws / ".venv").exists():
            continue
        step(f"$ {pretty}", "step")
        with open(log_path, "ab") as fh:
            fh.write(f"\n$ {pretty}\n".encode())
            fh.flush()
            try:
                proc = await _spawn(argv, ws, env, fh, uid, SETUP_TIMEOUT + 30)
            except Exception as exc:  # noqa: BLE001
                return f"Не удалось запустить «{pretty}»: {type(exc).__name__}: {exc}"
            try:
                code = await asyncio.wait_for(proc.wait(), SETUP_TIMEOUT)
            except asyncio.TimeoutError:
                _kill(proc)
                return f"Установка зависимостей зависла (> {SETUP_TIMEOUT} с): {pretty}"
        if code != 0:
            return f"Команда завершилась с ошибкой ({code}): {pretty}"
    return None


async def start(user_id: int, plan_name: str, project: str, files: dict[str, str], step: Step) -> dict:
    """Запускает проект. Возвращает {ok, run?, error?, logs?}."""
    if not enabled():
        return {"ok": False, "error": "Запуск проектов на этом сервере выключен владельцем (WOODY_CODE_RUN=1 включает).", "disabled": True}
    lim = LIMITS.get(plan_name)
    if lim is None:
        return {"ok": False, "error": "Запуск проектов доступен на тарифах Pro и Ultra."}
    bad = scan(files)
    if bad:
        return {"ok": False, "error": "Не запускаю: в коде есть опасное — " + "; ".join(bad), "unsafe": True}
    # лимиты
    mine = [r for r in for_user(user_id) if r.alive()]
    while len(mine) >= lim["concurrent"]:
        stop(mine.pop(0).id)
    if sum(1 for r in RUNS.values() if r.alive()) >= MAX_GLOBAL:
        return {"ok": False, "error": "Сервер сейчас занят чужими проектами. Попробуй через пару минут."}

    await can_drop()
    ws = write_files(user_id, project, files)
    plan = detect(files, ws)
    if plan is None:
        return {"ok": False, "error": "Не понял, как это запускать: нет package.json / .py-файла / index.html."}
    uid = await _uid(user_id)
    port = _free_port()
    rid = secrets.token_urlsafe(9).replace("-", "a").replace("_", "b")
    log = ws / ".woody_run.log"
    try:
        log.write_text("", encoding="utf-8")
    except Exception:  # noqa: BLE001
        pass
    env = _env(ws, port, lim["mem_mb"])
    step("Ставлю зависимости…" if plan.setup else "Запускаю…", "step")
    err = await _run_setup(plan, ws, env, log, uid, step)
    if err:
        tmp = Run(rid, user_id, project, port, ws, log, time.time(), lim["ttl"], plan.kind, "", None, "crashed")
        _log_event(user_id, project, False, err, plan.kind)
        return {"ok": False, "error": err, "logs": tail(tmp)}

    argv = [a.replace("{PORT}", str(port)) for a in plan.cmd]
    pretty = " ".join(Path(a).name if i == 0 else a for i, a in enumerate(argv))
    step(f"$ {pretty}", "step")
    fh = open(log, "ab")
    try:
        proc = await _spawn(argv, ws, env, fh, uid, lim["ttl"] + 60)
    except Exception as exc:  # noqa: BLE001
        fh.close()
        _log_event(user_id, project, False, f"{type(exc).__name__}: {exc}", plan.kind)
        return {"ok": False, "error": f"Не удалось запустить: {type(exc).__name__}: {exc}"}
    fh.close()
    run = Run(rid, user_id, project, port, ws, log, time.time(), lim["ttl"], plan.kind, pretty, proc, "starting")
    RUNS[rid] = run

    deadline = time.time() + READY_TIMEOUT
    while time.time() < deadline:
        await asyncio.sleep(0.7)
        if not run.alive():
            run.status = "crashed"
            _log_event(user_id, project, False, f"код {proc.returncode}", plan.kind)
            return {"ok": False, "error": f"Программа завершилась сразу после запуска (код {proc.returncode}).", "logs": tail(run), "run": run.public()}
        cands = [port] + [int(m) for m in _PORT_RE.findall(tail(run, 60, 4000)) if 1024 < int(m) < 65536]
        for p in dict.fromkeys(cands):
            if _port_open(p):
                run.real_port = p
                run.status = "running"
                _log_event(user_id, project, True, "", plan.kind)
                return {"ok": True, "run": run.public()}
    _kill(proc)
    run.status = "crashed"
    return {"ok": False, "error": f"Программа запущена, но не открыла порт за {READY_TIMEOUT} с (должна слушать порт из PORT).", "logs": tail(run), "run": run.public()}


async def exec_cmd(user_id: int, plan_name: str, command: str, timeout: int = 60) -> dict:
    """Команда в терминале рабочей папки проекта (те же ограничения). Для /sh и тестов."""
    if not enabled():
        return {"ok": False, "output": "Терминал на этом сервере выключен владельцем (WOODY_CODE_RUN=1)."}
    if plan_name not in LIMITS:
        return {"ok": False, "output": "Терминал доступен на тарифах Pro и Ultra."}
    for rx, why in _DANGER_RE:
        if rx.search(command):
            return {"ok": False, "output": f"Команду не выполняю: {why}."}
    await can_drop()
    ws = workspace_dir(user_id)
    if not ws.exists():
        return {"ok": False, "output": "Сначала создай проект."}
    env = _env(ws, 0, LIMITS[plan_name]["mem_mb"])
    env["PATH"] = f"{ws / '.venv' / 'bin'}:{ws / 'node_modules' / '.bin'}:{env['PATH']}"
    uid = await _uid(user_id)
    out = ws / ".woody_exec.log"
    with open(out, "wb") as fh:
        proc = await _spawn(["/bin/sh", "-c", command] if IS_POSIX else ["cmd", "/c", command], ws, env, fh, uid, timeout + 5)
        try:
            code = await asyncio.wait_for(proc.wait(), timeout)
        except asyncio.TimeoutError:
            _kill(proc)
            code = -9
    text = out.read_text(encoding="utf-8", errors="replace")[-6000:]
    return {"ok": code == 0, "code": code, "output": text.strip() or "(пусто)"}


# ------------------------------------------------------------------ диагностика («чек» запуска)
async def diagnose(full: bool = True) -> dict:
    """Проверяет все способы запуска: окружение, права, Python/venv, Node, Railway и (full) реальный пробный запуск + прокси-порт."""
    import urllib.request
    from backend.core import railway
    checks: list[dict] = []

    def add(name: str, ok: bool, detail: str = "", warn: bool = False) -> None:
        checks.append({"name": name, "ok": ok, "warn": warn and not ok, "detail": detail})

    add("Запуск включён", enabled(), "WOODY_CODE_RUN=1 включает на боевом сервере" if not enabled() else ("вне production" if settings.app_env != "production" else "WOODY_CODE_RUN=1"))
    dropped = await can_drop()
    add("Отдельный uid для проектов", dropped, "изоляция по пользователям" if dropped else (_DROP["why"] or "нет") + " — проекты идут под тем же пользователем, это нормально на Railway", warn=True)
    try:
        ROOT_DIR.mkdir(parents=True, exist_ok=True)
        probe = ROOT_DIR / ".probe"
        probe.write_text("ok")
        probe.unlink()
        add("Папка запусков", True, str(ROOT_DIR))
    except Exception as exc:  # noqa: BLE001
        add("Папка запусков", False, f"{type(exc).__name__}: {exc}")
    add("Python + venv", bool(sys.executable), sys.executable)
    add("Node.js / npm", bool(shutil.which("npm")), "для Node-проектов" if shutil.which("npm") else "не установлен — Node-проекты не запустятся", warn=True)
    add("Railway-токен владельца", bool(railway.owner_token()), "RAILWAY_API_TOKEN задан" if railway.owner_token() else "не задан — деплой только с токеном пользователя", warn=True)
    add("Свободные порты", True, f"{PORT_LO}–{PORT_HI}, активных проектов: {sum(1 for r in RUNS.values() if r.alive())}/{MAX_GLOBAL}")
    if full and enabled():
        steps: list[str] = []
        res = await start(0, "pro", "selftest", {"index.html": "<!doctype html><title>ok</title><h1>Woody OK</h1>"}, lambda t, k: steps.append(t))
        if res.get("ok"):
            run = res["run"]
            try:
                body = await asyncio.to_thread(lambda: urllib.request.urlopen(f"http://127.0.0.1:{run['port']}/", timeout=4).read(80))
                add("Пробный запуск + порт", b"Woody OK" in body, f"порт {run['port']}, ответ получен")
            except Exception as exc:  # noqa: BLE001
                add("Пробный запуск + порт", False, f"не ответил: {type(exc).__name__}")
            stop(run["id"])
            RUNS.pop(run["id"], None)
        else:
            add("Пробный запуск + порт", False, res.get("error") or "ошибка")
    ok = all(c["ok"] or c["warn"] for c in checks)
    return {"ok": ok, "checks": checks, "events": EVENTS[-15:][::-1], "runs": [r.public() | {"user": r.user_id} for r in RUNS.values()]}
