"""Jarvis-режим Woody: OpenAI function calling. Модель сама выбирает инструменты (погода, поиск, задачи,
файлы, картинки, действия на устройстве), мы их выполняем и возвращаем результат — цикл до готового ответа.

Безопасность: инструменты работают только в рамках пользователя (user_id) и песочницы; произвольный shell
не поддерживается; run_python выключен, пока владелец явно не включит JARVIS_ALLOW_CODE=1."""
from __future__ import annotations

import ast
import asyncio
import base64
import html
import ipaddress
import json
import logging
import math
import operator
import os
import re
import socket
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Awaitable, Callable
from urllib.parse import parse_qs, unquote, urlparse

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.actions.files import shared_dir
from backend.core.ai_router import AIRouter, AIUnavailable, ProviderError
from backend.core.memory import MemoryService
from backend.database.models import Task, User

logger = logging.getLogger("woody.jarvis")

MAX_STEPS = 6
MAX_TOOL_CHARS = 6000
UA = "Mozilla/5.0 (compatible; WoodyJarvis/1.0)"
CLIENT_ACTIONS = ("open_url", "copy_to_clipboard", "vibrate", "notify", "camera_on", "camera_off",
                  "voice_mode", "set_theme", "new_chat", "share_invite", "open_app")


def code_enabled() -> bool:
    return os.getenv("JARVIS_ALLOW_CODE", "").strip().lower() in ("1", "true", "yes")


def enabled(router: AIRouter) -> bool:
    if os.getenv("JARVIS_ENABLED", "1").strip().lower() in ("0", "false", "no"):
        return False
    return bool(router.candidates("conversation"))


# ------------------------------------------------------------------ OpenAI Live (голос по WebRTC)
LIVE_DEFAULT_VOICE = "voice_6b150c86a830819189835ac57691b519"


def live_enabled() -> bool:
    return os.getenv("LIVE_ENABLED", "1").strip().lower() not in ("0", "false", "no")


def live_session_config(user_name: str = "") -> dict[str, Any]:
    """Сессия для POST /v1/live/sessions. Рассуждения и поиск делегируются модели Responses (gpt-6.2-astra)."""
    who = f" Хозяина зовут {user_name}." if user_name else ""
    instructions = os.getenv("LIVE_INSTRUCTIONS", "").strip() or (
        "Ты Woody, голосовой ассистент-мажордом в духе Jarvis. Говори по-русски, живо, коротко, как человек в разговоре: "
        "одна-две фразы, без списков и без «как ИИ». Женский, спокойный, ровный голос среднего тона и умеренной скорости." + who)
    return {
        "model": os.getenv("LIVE_MODEL", "gpt-live-1.1").strip(),
        "instructions": instructions,
        "audio": {"output": {"voice": {"id": os.getenv("LIVE_VOICE_ID", LIVE_DEFAULT_VOICE).strip()}}},
        "delegation": {"type": "responses", "responses": {
            "parallel_tool_calls": False,
            "model": os.getenv("LIVE_DELEGATE_MODEL", "").strip() or os.getenv("JARVIS_MODEL", "").strip() or "gpt-6.2-astra",
            "reasoning": {"effort": os.getenv("LIVE_REASONING", "medium").strip()},
            "tools": [{"type": "web_search"}]}},
    }


def responses_mode() -> bool:
    """JARVIS_API=responses — основной мозг идёт через OpenAI Responses API (модель из JARVIS_MODEL)."""
    return os.getenv("JARVIS_API", "chat").strip().lower() == "responses" and bool(os.getenv("JARVIS_MODEL", "").strip())


def jarvis_model() -> str | None:
    """Модель для chat/completions. В режиме Responses здесь резервная (JARVIS_FALLBACK_MODEL), основная — в responses_loop."""
    if responses_mode():
        return os.getenv("JARVIS_FALLBACK_MODEL", "").strip() or None
    return os.getenv("JARVIS_MODEL", "").strip() or None


@dataclass
class Ctx:
    session: Session
    user: User
    router: AIRouter
    tz: str = "UTC"
    actions: list[dict[str, Any]] = field(default_factory=list)   # команды браузеру
    images: list[str] = field(default_factory=list)               # data:image/png;base64,…
    tools_used: list[str] = field(default_factory=list)

    def zone(self):
        try:
            from zoneinfo import ZoneInfo
            return ZoneInfo(self.tz)
        except Exception:  # noqa: BLE001 — нет tzdata или неверное имя
            return timezone.utc

    def now_local(self) -> datetime:
        return datetime.now(timezone.utc).astimezone(self.zone())


@dataclass
class JarvisResult:
    reply: str
    provider: str
    actions: list[dict[str, Any]]
    images: list[str]
    tools_used: list[str]


def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


# ------------------------------------------------------------------ вспомогательное
_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod, ast.Pow: operator.pow,
        ast.USub: operator.neg, ast.UAdd: operator.pos}
_FUNCS = {n: getattr(math, n) for n in ("sqrt", "sin", "cos", "tan", "log", "log10", "exp", "floor", "ceil", "factorial", "radians", "degrees")}
_FUNCS.update(abs=abs, round=round, min=min, max=max)
_CONSTS = {"pi": math.pi, "e": math.e}


def safe_eval(expr: str) -> float | int:
    """Безопасный калькулятор: только числа, операторы и функции из math."""
    def ev(n: ast.AST):
        if isinstance(n, ast.Expression):
            return ev(n.body)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)) and not isinstance(n.value, bool):
            return n.value
        if isinstance(n, ast.Name) and n.id in _CONSTS:
            return _CONSTS[n.id]
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            a, b = ev(n.left), ev(n.right)
            if isinstance(n.op, ast.Pow) and (abs(b) > 1000 or abs(a) > 1e12):
                raise ValueError("слишком большая степень")
            return _OPS[type(n.op)](a, b)
        if isinstance(n, ast.UnaryOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.operand))
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in _FUNCS and not n.keywords:
            return _FUNCS[n.func.id](*[ev(a) for a in n.args])
        raise ValueError("неподдерживаемое выражение")
    if len(expr) > 200:
        raise ValueError("выражение слишком длинное")
    return ev(ast.parse(expr.replace("^", "**"), mode="eval"))


def html_to_text(raw: str) -> str:
    raw = re.sub(r"(?is)<(script|style|noscript|svg|head).*?</\1>", " ", raw)
    raw = re.sub(r"(?s)<!--.*?-->", " ", raw)
    raw = re.sub(r"(?i)<(br|/p|/div|/li|/h\d|/tr)\b[^>]*>", "\n", raw)
    text = html.unescape(re.sub(r"<[^>]+>", " ", raw))
    text = re.sub(r"[ \t\r\f\v]+", " ", text)
    return re.sub(r"\n\s*\n+", "\n\n", text).strip()


async def _public_host(host: str) -> bool:
    """SSRF-защита: ходим только на публичные адреса (не localhost, не внутренняя сеть, не метаданные облака)."""
    try:
        infos = await asyncio.to_thread(socket.getaddrinfo, host, None)
    except OSError:
        return False
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified:
            return False
    return bool(infos)


def _clip(text: str, n: int = MAX_TOOL_CHARS) -> str:
    return text if len(text) <= n else text[:n] + "\n…(обрезано)"


_WMO = {0: "ясно", 1: "в основном ясно", 2: "переменная облачность", 3: "пасмурно", 45: "туман", 48: "изморозь",
        51: "лёгкая морось", 53: "морось", 55: "сильная морось", 61: "небольшой дождь", 63: "дождь", 65: "сильный дождь",
        71: "небольшой снег", 73: "снег", 75: "сильный снег", 80: "ливни", 81: "сильные ливни", 82: "очень сильные ливни",
        95: "гроза", 96: "гроза с градом", 99: "сильная гроза с градом"}


# ------------------------------------------------------------------ инструменты
async def t_get_datetime(ctx: Ctx, timezone_name: str = "") -> str:
    if timezone_name:
        ctx = Ctx(ctx.session, ctx.user, ctx.router, timezone_name)
    n = ctx.now_local()
    return f"{n:%A, %d.%m.%Y %H:%M:%S} ({ctx.tz})"


async def t_calculate(ctx: Ctx, expression: str) -> str:
    try:
        return str(safe_eval(expression))
    except (ValueError, SyntaxError, ZeroDivisionError, TypeError, OverflowError) as exc:
        return f"Ошибка вычисления: {exc}"


async def t_get_weather(ctx: Ctx, city: str) -> str:
    async with httpx.AsyncClient(timeout=15) as c:
        g = (await c.get("https://geocoding-api.open-meteo.com/v1/search", params={"name": city, "count": 1, "language": "ru"})).json()
        if not g.get("results"):
            return f"Город «{city}» не найден."
        r = g["results"][0]
        w = (await c.get("https://api.open-meteo.com/v1/forecast", params={
            "latitude": r["latitude"], "longitude": r["longitude"], "timezone": "auto", "forecast_days": 3,
            "current": "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code"})).json()
    cur, d = w["current"], w["daily"]
    lines = [f"{r['name']}, {r.get('country', '')}: сейчас {cur['temperature_2m']}°C (ощущается {cur['apparent_temperature']}°C), "
             f"{_WMO.get(cur['weather_code'], 'без описания')}, влажность {cur['relative_humidity_2m']}%, ветер {cur['wind_speed_10m']} км/ч."]
    for i, day in enumerate(d["time"]):
        lines.append(f"{day}: {d['temperature_2m_min'][i]}…{d['temperature_2m_max'][i]}°C, {_WMO.get(d['weather_code'][i], '')}, "
                     f"осадки до {d['precipitation_probability_max'][i]}%")
    return "\n".join(lines)


async def t_web_search(ctx: Ctx, query: str) -> str:
    out: list[str] = []
    try:
        async with httpx.AsyncClient(timeout=15, headers={"User-Agent": UA}, follow_redirects=True) as c:
            r = await c.post("https://html.duckduckgo.com/html/", data={"q": query, "kl": "ru-ru"})
        links = re.findall(r'<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>(.*?)</a>', r.text, re.S)
        snips = re.findall(r'class="result__snippet"[^>]*>(.*?)</a>', r.text, re.S)
        for i, (href, title) in enumerate(links[:6]):
            if "uddg=" in href:
                href = unquote(parse_qs(urlparse(href).query).get("uddg", [href])[0])
            snip = html_to_text(snips[i]) if i < len(snips) else ""
            out.append(f"{i + 1}. {html_to_text(title)}\n   {href}\n   {snip}")
    except httpx.HTTPError as exc:
        logger.info("DDG недоступен: %s", type(exc).__name__)
    if not out:  # запасной путь — Википедия
        try:
            async with httpx.AsyncClient(timeout=15, headers={"User-Agent": UA}) as c:
                j = (await c.get("https://ru.wikipedia.org/w/api.php", params={
                    "action": "query", "list": "search", "srsearch": query, "format": "json", "srlimit": 5})).json()
            for i, it in enumerate(j.get("query", {}).get("search", [])):
                out.append(f"{i + 1}. {it['title']} — {html_to_text(it['snippet'])}\n   https://ru.wikipedia.org/wiki/{it['title'].replace(' ', '_')}")
        except (httpx.HTTPError, ValueError) as exc:
            return f"Поиск недоступен: {type(exc).__name__}"
    return "\n".join(out) or "Ничего не найдено."


async def t_fetch_url(ctx: Ctx, url: str) -> str:
    cur = url.strip()
    async with httpx.AsyncClient(timeout=20, headers={"User-Agent": UA}, follow_redirects=False) as c:
        for _ in range(4):
            u = urlparse(cur)
            if u.scheme not in ("http", "https") or not u.hostname:
                return "Нужна обычная ссылка http(s)."
            if not await _public_host(u.hostname):
                return "Эта ссылка запрещена: адрес не публичный."
            r = await c.get(cur)
            if r.is_redirect and r.headers.get("location"):
                cur = str(httpx.URL(cur).join(r.headers["location"]))
                continue
            break
        else:
            return "Слишком много перенаправлений."
    if r.status_code >= 400:
        return f"Сайт ответил ошибкой {r.status_code}."
    body = r.text[:1_500_000]
    ctype = r.headers.get("content-type", "")
    return _clip(html_to_text(body) if "html" in ctype or body.lstrip().startswith("<") else body)


async def t_remember_fact(ctx: Ctx, key: str, value: str) -> str:
    mem = MemoryService(ctx.session).remember(ctx.user.id, "FACT", key.strip()[:60], value.strip()[:300])
    return "Запомнил." if mem else "Память отключена в настройках — не могу запомнить."


async def t_recall_facts(ctx: Ctx) -> str:
    rows = MemoryService(ctx.session).list(ctx.user.id)[:40]
    return "\n".join(f"{m.key}: {m.value}" for m in rows) or "Пока ничего не запомнено."


def _task_line(t: Task, zone) -> str:
    due = ""
    if t.due_at:
        due = " · срок " + t.due_at.replace(tzinfo=timezone.utc).astimezone(zone).strftime("%d.%m %H:%M")
    return f"#{t.id} [{'x' if t.done else ' '}] {t.title}{due}"


async def t_add_task(ctx: Ctx, title: str, in_minutes: float | None = None, at_local: str = "") -> str:
    due = None
    if in_minutes:
        due = _utcnow() + timedelta(minutes=float(in_minutes))
    elif at_local:
        try:
            dt = datetime.strptime(at_local.strip(), "%Y-%m-%d %H:%M").replace(tzinfo=ctx.zone())
            due = dt.astimezone(timezone.utc).replace(tzinfo=None)
        except ValueError:
            return "Время нужно в формате YYYY-MM-DD HH:MM (по местному времени хозяина)."
    t = Task(user_id=ctx.user.id, title=title.strip()[:300], due_at=due)
    ctx.session.add(t)
    ctx.session.commit()
    return "Добавлено: " + _task_line(t, ctx.zone())


async def t_list_tasks(ctx: Ctx, include_done: bool = False) -> str:
    q = select(Task).where(Task.user_id == ctx.user.id)
    if not include_done:
        q = q.where(Task.done.is_(False))
    rows = ctx.session.scalars(q.order_by(Task.due_at.is_(None), Task.due_at, Task.id).limit(50)).all()
    return "\n".join(_task_line(t, ctx.zone()) for t in rows) or "Список пуст."


async def t_complete_task(ctx: Ctx, task_id: int, delete: bool = False) -> str:
    t = ctx.session.get(Task, int(task_id))
    if not t or t.user_id != ctx.user.id:
        return "Нет такой задачи."
    if delete:
        ctx.session.delete(t)
        ctx.session.commit()
        return "Удалено."
    t.done = True
    ctx.session.commit()
    return "Готово: " + _task_line(t, ctx.zone())


def _user_dir(ctx: Ctx) -> Path:
    d = shared_dir() / f"u{ctx.user.id}"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _safe_name(name: str) -> str | None:
    n = Path(name.replace("\\", "/")).name.strip()
    return n if n and not n.startswith(".") and len(n) <= 120 and re.fullmatch(r"[\w .()\-]+", n, re.U) else None


async def t_list_files(ctx: Ctx) -> str:
    rows = sorted(p for p in _user_dir(ctx).iterdir() if p.is_file())
    return "\n".join(f"{p.name} ({p.stat().st_size} Б)" for p in rows[:100]) or "Папка пуста."


async def t_read_file(ctx: Ctx, name: str) -> str:
    n = _safe_name(name)
    p = _user_dir(ctx) / n if n else None
    if not p or not p.is_file():
        return "Файл не найден."
    return _clip(p.read_text("utf-8", errors="replace"))


async def t_write_file(ctx: Ctx, name: str, content: str, append: bool = False) -> str:
    n = _safe_name(name)
    if not n:
        return "Недопустимое имя файла."
    if len(content) > 200_000:
        return "Слишком большой файл (максимум 200 КБ)."
    p = _user_dir(ctx) / n
    with p.open("a" if append else "w", encoding="utf-8") as f:
        f.write(content)
    return f"Сохранил файл {n} ({p.stat().st_size} Б) в твоей папке."


async def t_generate_image(ctx: Ctx, prompt: str, size: str = "1024x1024") -> str:
    prov = next((p for p in ctx.router.providers if getattr(p, "is_openai", False)), None)
    if prov is None:
        return "Для картинок нужен ключ OpenAI (OPENAI_API_KEY)."
    cfg = prov.cfg
    last = ""
    async with httpx.AsyncClient(timeout=150) as c:
        for model in (os.getenv("JARVIS_IMAGE_MODEL", "gpt-image-1").strip(), "dall-e-3"):
            sizes = ("1024x1024", "1536x1024", "1024x1536") if model.startswith("gpt-image") else ("1024x1024", "1792x1024", "1024x1792")
            payload: dict[str, Any] = {"model": model, "prompt": prompt[:3000], "n": 1, "size": size if size in sizes else sizes[0]}
            if model.startswith("dall-e"):
                payload["response_format"] = "b64_json"
            else:
                payload["quality"] = "medium"
            try:
                r = await c.post(f"{cfg.base_url}/images/generations", headers={"Authorization": f"Bearer {cfg.api_key}"}, json=payload)
            except httpx.HTTPError as exc:
                last = type(exc).__name__
                continue
            if r.status_code == 200:
                item = (r.json().get("data") or [{}])[0]
                b64 = item.get("b64_json")
                if not b64 and item.get("url"):
                    b64 = base64.b64encode((await c.get(item["url"])).content).decode()
                if b64:
                    ctx.images.append("data:image/png;base64," + b64)
                    return "Картинка готова и показана хозяину в чате."
            last = f"{model}: HTTP {r.status_code}"
    return f"Не получилось нарисовать ({last})."


async def t_run_python(ctx: Ctx, code: str) -> str:
    if not code_enabled():
        return "Запуск кода выключен владельцем (JARVIS_ALLOW_CODE=1 включает его)."
    if len(code) > 20_000:
        return "Код слишком длинный."

    def run() -> str:
        def limits():  # pragma: no cover — работает в дочернем процессе
            try:
                import resource
                resource.setrlimit(resource.RLIMIT_CPU, (10, 10))
                resource.setrlimit(resource.RLIMIT_AS, (512 * 1024 * 1024, 512 * 1024 * 1024))
                resource.setrlimit(resource.RLIMIT_FSIZE, (5 * 1024 * 1024, 5 * 1024 * 1024))
            except Exception:  # noqa: BLE001
                pass
        with tempfile.TemporaryDirectory(prefix="jarvis_") as tmp:
            try:
                r = subprocess.run([sys.executable, "-I", "-c", code], cwd=tmp, capture_output=True, text=True, timeout=15,
                                   env={"PATH": "/usr/bin:/bin", "LANG": "C.UTF-8"}, preexec_fn=limits if os.name == "posix" else None)
            except subprocess.TimeoutExpired:
                return "Время выполнения вышло (15 с)."
        return _clip((r.stdout or "") + (("\n[stderr]\n" + r.stderr) if r.stderr else "")) or "(нет вывода)"
    return await asyncio.to_thread(run)


async def t_device_action(ctx: Ctx, action: str, value: str = "") -> str:
    if action not in CLIENT_ACTIONS:
        return "Такого действия нет. Доступны: " + ", ".join(CLIENT_ACTIONS)
    if action == "open_url":
        u = urlparse(value.strip())
        if u.scheme not in ("http", "https") or not u.netloc:
            return "Нужна ссылка http(s)."
    if action == "set_theme" and value not in ("dark", "light", "neon"):
        return "Тема: dark, light или neon."
    if action == "open_app":
        from backend.core import devices
        app = devices.find_app(value)
        if app is None:
            return "Такого приложения в моём списке нет. Могу открыть сайт ссылкой (open_url)."
        value = devices.action_value(app)
    ctx.actions.append({"type": action, "value": value[:2000]})
    return "Команда отправлена на устройство хозяина (браузер выполнит её, если это разрешено в настройках)."


def _spec(name: str, desc: str, props: dict[str, Any] | None = None, required: list[str] | None = None) -> dict:
    return {"type": "function", "function": {"name": name, "description": desc,
            "parameters": {"type": "object", "properties": props or {}, "required": required or []}}}


S = {"type": "string"}
TOOLS: dict[str, tuple[dict, Callable[..., Awaitable[str]]]] = {
    "get_datetime": (_spec("get_datetime", "Точная текущая дата и время хозяина.", {"timezone_name": {**S, "description": "IANA-зона, например Asia/Tashkent (необязательно)"}}), t_get_datetime),
    "calculate": (_spec("calculate", "Точный калькулятор. Всегда используй для арифметики.", {"expression": S}, ["expression"]), t_calculate),
    "get_weather": (_spec("get_weather", "Погода сейчас и на 3 дня для города.", {"city": S}, ["city"]), t_get_weather),
    "web_search": (_spec("web_search", "Поиск в интернете: новости, факты, цены, всё, что могло измениться.", {"query": S}, ["query"]), t_web_search),
    "fetch_url": (_spec("fetch_url", "Открыть страницу по ссылке и получить её текст.", {"url": S}, ["url"]), t_fetch_url),
    "remember_fact": (_spec("remember_fact", "Запомнить важный факт о хозяине навсегда (имя, предпочтения, планы).", {"key": S, "value": S}, ["key", "value"]), t_remember_fact),
    "recall_facts": (_spec("recall_facts", "Вспомнить всё, что запомнено о хозяине."), t_recall_facts),
    "add_task": (_spec("add_task", "Создать задачу или напоминание. Для напоминания укажи in_minutes ИЛИ at_local.",
                       {"title": S, "in_minutes": {"type": "number", "description": "через сколько минут напомнить"},
                        "at_local": {**S, "description": "локальное время хозяина 'YYYY-MM-DD HH:MM'"}}, ["title"]), t_add_task),
    "list_tasks": (_spec("list_tasks", "Показать задачи и напоминания.", {"include_done": {"type": "boolean"}}), t_list_tasks),
    "complete_task": (_spec("complete_task", "Отметить задачу выполненной или удалить её.", {"task_id": {"type": "integer"}, "delete": {"type": "boolean"}}, ["task_id"]), t_complete_task),
    "list_files": (_spec("list_files", "Список файлов в личной папке хозяина."), t_list_files),
    "read_file": (_spec("read_file", "Прочитать текстовый файл из личной папки.", {"name": S}, ["name"]), t_read_file),
    "write_file": (_spec("write_file", "Создать или дополнить текстовый файл в личной папке (заметки, код, списки).", {"name": S, "content": S, "append": {"type": "boolean"}}, ["name", "content"]), t_write_file),
    "generate_image": (_spec("generate_image", "Нарисовать картинку по описанию.", {"prompt": {**S, "description": "подробное описание на английском или русском"}, "size": {**S, "enum": ["1024x1024", "1536x1024", "1024x1536"]}}, ["prompt"]), t_generate_image),
    "device_action": (_spec("device_action", "Действие на устройстве хозяина: open_url (value=ссылка), copy_to_clipboard (value=текст), vibrate, notify (value=текст), camera_on, camera_off, voice_mode, set_theme (dark|light|neon), new_chat, share_invite.",
                            {"action": {**S, "enum": list(CLIENT_ACTIONS)}, "value": S}, ["action"]), t_device_action),
}
TOOLS["run_python"] = (_spec("run_python", "Выполнить Python-код и получить вывод (вычисления, анализ данных, проверка кода).", {"code": S}, ["code"]), t_run_python)


def tool_specs() -> list[dict]:
    return [spec for name, (spec, _) in TOOLS.items() if name != "run_python" or code_enabled()]


JARVIS_RULES = (
    "РЕЖИМ JARVIS. Ты личный ассистент-мажордом хозяина: выполняешь его просьбы по-настоящему через инструменты. "
    "Если задачу можно решить инструментом — вызывай его, а не отговаривайся и не выдумывай результат. "
    "Факты, которые могли измениться (новости, цены, погода, курсы) — только через web_search / get_weather. "
    "Арифметику — через calculate. Время — через get_datetime. Результаты инструментов настоящие: говори о них уверенно и кратко. "
    "Исключение: отправку сообщений и удаление файлов ты не делаешь сам — это только через подтверждение хозяина. "
    "Если инструмент вернул ошибку — честно скажи и предложи вариант. Сложное разбивай на шаги и делай их по очереди."
)


def _responses_tools() -> list[dict]:
    return [{"type": "function", "name": t["function"]["name"], "description": t["function"]["description"],
             "parameters": t["function"]["parameters"]} for t in tool_specs()]


def _response_text(resp: dict) -> str:
    out = []
    for item in resp.get("output") or []:
        if item.get("type") == "message":
            for part in item.get("content") or []:
                if part.get("type") == "output_text":
                    out.append(part.get("text") or "")
    return "".join(out).strip()


async def responses_loop(ctx: Ctx, messages: list[dict]) -> JarvisResult:
    """Цикл инструментов через Responses API: состояние ведёт OpenAI (store=true + previous_response_id)."""
    instructions = "\n\n".join(m["content"] for m in messages if m["role"] == "system" and isinstance(m["content"], str))
    items: list[dict] = [{"role": m["role"], "content": m["content"]} for m in messages if m["role"] in ("user", "assistant")]
    base: dict[str, Any] = {
        "model": os.getenv("JARVIS_MODEL", "").strip(), "instructions": instructions, "tools": _responses_tools(), "store": True,
        "reasoning": {"effort": os.getenv("JARVIS_REASONING", "medium").strip(), "summary": "auto"},
        "text": {"format": {"type": "text"}, "verbosity": os.getenv("JARVIS_VERBOSITY", "medium").strip()},
    }
    prev: str | None = None
    provider = "?"
    for step in range(MAX_STEPS):
        payload = dict(base, input=items)
        if step == MAX_STEPS - 1:
            payload["tool_choice"] = "none"
        if prev:
            payload["previous_response_id"] = prev
        resp, provider = await ctx.router.responses(payload)
        calls = [i for i in resp.get("output") or [] if i.get("type") == "function_call"]
        if not calls or step == MAX_STEPS - 1:
            return JarvisResult(_response_text(resp) or "Готово.", provider, ctx.actions, ctx.images, ctx.tools_used)
        prev = resp.get("id")
        items = []
        for call in calls:
            result = await _exec_tool(ctx, call["name"], call.get("arguments"))
            items.append({"type": "function_call_output", "call_id": call["call_id"], "output": _clip(str(result))})
    raise AIUnavailable("responses loop")


async def _exec_tool(ctx: Ctx, name: str, raw_args: str | None) -> str:
    try:
        args = json.loads(raw_args or "{}")
        if not isinstance(args, dict):
            raise ValueError("arguments")
    except ValueError:
        args = {}
    entry = TOOLS.get(name)
    if entry is None or (name == "run_python" and not code_enabled()):
        return f"Неизвестный инструмент {name}."
    ctx.tools_used.append(name)
    try:
        return await asyncio.wait_for(entry[1](ctx, **args), timeout=60)
    except TypeError as exc:
        return f"Неверные аргументы: {exc}"
    except Exception as exc:  # noqa: BLE001 — сбой инструмента не должен ронять ответ
        logger.warning("Инструмент %s упал: %s", name, type(exc).__name__)
        ctx.session.rollback()
        return f"Ошибка инструмента: {type(exc).__name__}"


async def run(router: AIRouter, session: Session, user: User, messages: list[dict], tz: str = "UTC", task: str = "conversation") -> JarvisResult:
    ctx = Ctx(session, user, router, tz or "UTC")
    msgs = [dict(m) for m in messages]
    if msgs and msgs[0]["role"] == "system":
        msgs[0]["content"] += f"\n\n{JARVIS_RULES}\nСейчас у хозяина: {ctx.now_local():%d.%m.%Y %H:%M} ({ctx.tz})."
    if responses_mode():
        try:
            return await responses_loop(ctx, msgs)
        except AIUnavailable as exc:   # модель недоступна на ключе — откат на chat/completions
            logger.warning("Responses API не сработал, откат на chat/completions: %s", exc)
            ctx.actions.clear(); ctx.images.clear(); ctx.tools_used.clear()
    specs = tool_specs()
    provider = "?"
    for step in range(MAX_STEPS):
        last = step == MAX_STEPS - 1
        msg, provider = await router.complete_message(msgs, None if last else specs, task=task, model=jarvis_model(), temperature=0.5)
        calls = msg.get("tool_calls") or []
        if not calls or last:
            return JarvisResult((msg.get("content") or "").strip() or "Готово.", provider, ctx.actions, ctx.images, ctx.tools_used)
        msgs.append({"role": "assistant", "content": msg.get("content") or None, "tool_calls": calls})
        for call in calls:
            result = await _exec_tool(ctx, call["function"]["name"], call["function"].get("arguments"))
            msgs.append({"role": "tool", "tool_call_id": call["id"], "content": _clip(str(result))})
    raise AIUnavailable("jarvis loop")  # недостижимо, но явно


def due_reminders(session: Session, user_id: int) -> list[Task]:
    """Просроченные напоминания, о которых ещё не сообщали; помечает их как показанные."""
    rows = session.scalars(select(Task).where(Task.user_id == user_id, Task.done.is_(False), Task.notified.is_(False),
                                              Task.due_at.is_not(None), Task.due_at <= _utcnow())).all()
    for t in rows:
        t.notified = True
    if rows:
        session.commit()
    return list(rows)


__all__ = ["run", "enabled", "JarvisResult", "tool_specs", "TOOLS", "due_reminders", "safe_eval", "ProviderError"]
