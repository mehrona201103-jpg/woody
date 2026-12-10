"""Какой Telegram-бот за что отвечает.

  • админ-бот: заявки на оплату, команды админа (TELEGRAM_ADMIN_BOT_TOKEN);
  • бот регистрации/входа: сюда Woody отправляет новых пользователей. Токен ищется по ПОНЯТНЫМ именам переменных
    (TELEGRAM_REGISTER_BOT_TOKEN, TELEGRAM_LOGIN_BOT_TOKEN, …), а если имя другое — автоматически: любой токен бота в окружении,
    который не равен админскому.
"""
from __future__ import annotations

import hashlib
import os
import re
import time

import httpx

_TOKEN = re.compile(r"^\d{6,12}:[A-Za-z0-9_-]{30,}$")
_LOGIN_NAMES = ("TELEGRAM_REGISTER_BOT_TOKEN", "TELEGRAM_REGISTRATION_BOT_TOKEN", "TELEGRAM_REG_BOT_TOKEN", "TELEGRAM_LOGIN_BOT_TOKEN", "TELEGRAM_AUTH_BOT_TOKEN",
                "TELEGRAM_SIGNUP_BOT_TOKEN", "REGISTER_BOT_TOKEN", "REGISTRATION_BOT_TOKEN", "LOGIN_BOT_TOKEN", "AUTH_BOT_TOKEN", "SIGNUP_BOT_TOKEN")
_ADMIN_NAMES = ("TELEGRAM_ADMIN_BOT_TOKEN", "ADMIN_BOT_TOKEN")
_GENERIC = ("TELEGRAM_BOT_TOKEN", "BOT_TOKEN")
_SKIP = ("REVIEW", "PAY", "NOTIFY", "ALERT", "LOG")


def _val(name: str) -> str:
    return (os.getenv(name) or "").strip()


def all_tokens() -> dict[str, str]:
    """{имя переменной: токен} — все значения в окружении, похожие на токен бота."""
    return {k: v.strip() for k, v in os.environ.items() if v and _TOKEN.match(v.strip())}


def admin_token() -> str:
    for n in _ADMIN_NAMES:
        if _val(n):
            return _val(n)
    explicit_login = next((_val(n) for n in _LOGIN_NAMES if _val(n)), "")
    for n in _GENERIC:
        if _val(n) and _val(n) != explicit_login:
            return _val(n)
    return ""


def login_token() -> str:
    for n in _LOGIN_NAMES:
        if _val(n):
            return _val(n)
    adm = admin_token()
    others = {k: v for k, v in all_tokens().items() if v != adm and not any(s in k.upper() for s in _SKIP) and "ADMIN" not in k.upper()}
    if others:
        pref = [v for k, v in others.items() if re.search(r"REG|LOGIN|AUTH|SIGN|USER|CLIENT|APP|WOODY|BOT", k.upper())]
        return (pref or list(others.values()))[0]
    return adm or _val("TELEGRAM_BOT_TOKEN") or _val("BOT_TOKEN")


def separate() -> bool:
    return bool(login_token() and admin_token() and login_token() != admin_token())


def secret_for(token: str) -> str:
    return hashlib.sha256(("woody-hook:" + token).encode()).hexdigest()[:40]


_ME: dict[str, tuple[float, dict]] = {}


async def me(token: str) -> dict:
    """getMe с кэшем на 10 минут: имя бота берём у самого Telegram, а не из переменных."""
    if not token:
        return {}
    hit = _ME.get(token)
    if hit and time.time() - hit[0] < 600:
        return hit[1]
    try:
        async with httpx.AsyncClient(timeout=8) as c:
            r = (await c.get(f"https://api.telegram.org/bot{token}/getMe")).json()
        info = r.get("result") or {} if r.get("ok") else {}
    except Exception:  # noqa: BLE001
        info = {}
    if info:
        _ME[token] = (time.time(), info)
    return info


async def send(token: str, chat_id: str | int, text: str, reply_markup: dict | None = None) -> dict:
    if not token or not chat_id:
        return {}
    try:
        async with httpx.AsyncClient(timeout=12) as c:
            r = await c.post(f"https://api.telegram.org/bot{token}/sendMessage",
                             json={"chat_id": chat_id, "text": text, **({"reply_markup": reply_markup} if reply_markup else {})})
            return r.json()
    except Exception:  # noqa: BLE001
        return {}


async def set_webhook(token: str, url: str) -> dict:
    try:
        async with httpx.AsyncClient(timeout=15) as c:
            r = await c.post(f"https://api.telegram.org/bot{token}/setWebhook",
                             json={"url": url, "secret_token": secret_for(token), "allowed_updates": ["message"], "drop_pending_updates": False})
            return r.json()
    except Exception as exc:  # noqa: BLE001
        return {"ok": False, "description": str(exc)}


def source_name(token: str) -> str:
    """Имя переменной окружения, где лежит токен (сам токен не показываем)."""
    return next((k for k, v in all_tokens().items() if v == token), "")
