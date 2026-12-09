"""Деплой проекта Woody Code в Railway (тариф Ultra).

Берём токен аккаунта Railway: либо твой (переменная RAILWAY_API_TOKEN на сервере Woody — проекты появятся в твоём аккаунте),
либо токен самого пользователя (он вводит его в Woody Code; мы нигде его не сохраняем, только используем на время деплоя).
Схема как у `railway up`: создаём проект и сервис через GraphQL, заливаем tar.gz кода на backboard, выдаём публичный домен.
"""
from __future__ import annotations

import io
import json
import logging
import os
import re
import tarfile
import time
from typing import Callable

import httpx

from backend.core import codegen

logger = logging.getLogger("woody.railway")
HOST = os.getenv("RAILWAY_HOST", "railway.com")
GQL = f"https://backboard.{HOST}/graphql/v2"
Step = Callable[[str, str], None]


class RailwayError(Exception):
    pass


def owner_token() -> str:
    return (os.getenv("RAILWAY_API_TOKEN") or "").strip()


def dockerfile_for(files: dict[str, str]) -> str | None:
    names = set(files)
    if "Dockerfile" in names:
        return None
    if "package.json" in names:
        return ("FROM node:20-slim\nWORKDIR /app\nCOPY . .\nRUN npm install --no-audit --no-fund\nENV NODE_ENV=production\nCMD [\"npm\", \"start\"]\n")
    if any(n.endswith(".py") for n in names):
        entry = next((n for n in ("main.py", "app.py", "server.py", "run.py", "bot.py") if n in names), next((n for n in sorted(names) if n.endswith(".py") and "/" not in n), "main.py"))
        text = files.get(entry, "")
        mod = entry[:-3].replace("/", ".")
        if "FastAPI(" in text and "uvicorn.run" not in text:
            cmd = f"python -m uvicorn {mod}:app --host 0.0.0.0 --port ${{PORT:-8000}}"
            extra = "uvicorn[standard] "
        elif "Flask(" in text and ".run(" not in text:
            cmd = f"python -m flask --app {entry} run --host 0.0.0.0 --port ${{PORT:-8000}}"
            extra = ""
        else:
            cmd = f"python {entry}"
            extra = ""
        req = "RUN pip install --no-cache-dir -r requirements.txt\n" if "requirements.txt" in names else ""
        ex = f"RUN pip install --no-cache-dir {extra}\n" if extra else ""
        return f"FROM python:3.12-slim\nENV PYTHONUNBUFFERED=1\nWORKDIR /app\nCOPY . .\n{req}{ex}CMD sh -c \"{cmd}\"\n"
    if "index.html" in names:
        return "FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nCMD sh -c \"python -m http.server ${PORT:-8000} --bind 0.0.0.0\"\n"
    return None


def make_tarball(files: dict[str, str]) -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tar:
        for path, code in files.items():
            clean = codegen.clean_path(path)
            if not clean:
                continue
            data = code.encode("utf-8")
            info = tarfile.TarInfo("./" + clean)
            info.size = len(data)
            info.mtime = int(time.time())
            info.mode = 0o755 if clean.endswith(".sh") else 0o644
            tar.addfile(info, io.BytesIO(data))
    return buf.getvalue()


async def _gql(client: httpx.AsyncClient, token: str, query: str, variables: dict) -> dict:
    try:
        r = await client.post(GQL, json={"query": query, "variables": variables}, headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
    except httpx.HTTPError as exc:
        raise RailwayError(f"Нет связи с Railway ({type(exc).__name__}).") from exc
    if r.status_code in (401, 403):
        raise RailwayError("Railway не принял токен. Нужен API-токен аккаунта (railway.com → Account Settings → Tokens).")
    try:
        data = r.json()
    except ValueError as exc:
        raise RailwayError(f"Railway ответил непонятно (HTTP {r.status_code}).") from exc
    if data.get("errors"):
        msg = str(data["errors"][0].get("message") or "ошибка Railway")
        msg = re.sub(r"[A-Za-z0-9_\-]{28,}", "***", msg)
        raise RailwayError(msg[:300])
    return data.get("data") or {}


async def deploy(token: str, project: str, files: dict[str, str], saved: dict | None, step: Step) -> dict:
    """Создаёт (или обновляет) проект Railway. saved — id проекта/сервиса от прошлого деплоя этого workspace."""
    if not token:
        raise RailwayError("Нет токена Railway: впиши свой в Woody Code (/token) или попроси владельца Woody подключить RAILWAY_API_TOKEN.")
    files = dict(files)
    df = dockerfile_for(files)
    if df:
        files["Dockerfile"] = df
    if len(files) > 400:
        raise RailwayError("Слишком много файлов для деплоя.")
    async with httpx.AsyncClient(timeout=60) as client:
        saved = dict(saved or {})
        if not saved.get("project"):
            step("Railway: создаю проект…", "step")
            inp: dict = {"name": ("woody-" + codegen.slug(project))[:40]}
            if os.getenv("RAILWAY_WORKSPACE_ID"):
                inp["workspaceId"] = os.environ["RAILWAY_WORKSPACE_ID"].strip()
            d = await _gql(client, token, "mutation($i:ProjectCreateInput!){projectCreate(input:$i){id environments{edges{node{id name}}}}}", {"i": inp})
            p = d["projectCreate"]
            envs = [e["node"] for e in p["environments"]["edges"]]
            env = next((e for e in envs if e["name"] == "production"), envs[0])
            saved.update(project=p["id"], env=env["id"])
            step("Railway: создаю сервис…", "step")
            s = await _gql(client, token, "mutation($i:ServiceCreateInput!){serviceCreate(input:$i){id}}", {"i": {"projectId": p["id"], "name": "app"}})
            saved["service"] = s["serviceCreate"]["id"]
        step("Railway: загружаю код…", "step")
        body = make_tarball(files)
        if len(body) > 40 * 1024 * 1024:
            raise RailwayError("Проект слишком большой для деплоя (> 40 МБ).")
        url = f"https://backboard.{HOST}/project/{saved['project']}/environment/{saved['env']}/up"
        try:
            r = await client.post(url, params={"serviceId": saved["service"], "message": "Woody Code"}, content=body,
                                  headers={"Authorization": f"Bearer {token}", "Content-Type": "application/gzip"}, timeout=180)
        except httpx.HTTPError as exc:
            raise RailwayError(f"Загрузка не удалась ({type(exc).__name__}).") from exc
        if r.status_code >= 400:
            raise RailwayError(f"Railway отклонил загрузку (HTTP {r.status_code}).")
        try:
            up = r.json()
        except ValueError:
            up = {}
        if not saved.get("domain"):
            step("Railway: выдаю публичный адрес…", "step")
            try:
                dom = await _gql(client, token, "mutation($i:ServiceDomainCreateInput!){serviceDomainCreate(input:$i){domain}}",
                                 {"i": {"serviceId": saved["service"], "environmentId": saved["env"]}})
                saved["domain"] = dom["serviceDomainCreate"]["domain"]
            except RailwayError as exc:
                logger.warning("domain: %s", exc)
        return {"saved": saved, "url": f"https://{saved['domain']}" if saved.get("domain") else None,
                "logs_url": up.get("logsUrl") or up.get("url"), "deployment": up.get("deploymentId")}
