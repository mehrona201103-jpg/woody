"""Админ-бот Telegram: заявки на оплату, /start, approve/reject, статистика."""
from __future__ import annotations

import base64
import logging
import os
import re
from datetime import datetime, timezone

import httpx
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from backend.core.billing import activate_plan
from backend.database.models import Feedback, PaymentRequest, User, TelegramBinding, UserAdminState

logger = logging.getLogger("woody.admin")


from backend.core import tgbots

LAST_SEND: dict = {"ok": None, "error": "", "t": 0}


def bot_token() -> str:
    return tgbots.admin_token()


def admin_chat_id() -> str:
    return (os.getenv("TELEGRAM_ADMIN_CHAT_ID") or "").strip()


def is_moderator(chat_id: str) -> bool:
    """Только админ-чат и явно перечисленные модераторы могут выполнять команды."""
    allowed = {admin_chat_id()} if admin_chat_id() else set()
    allowed.update(x.strip() for x in (os.getenv("TELEGRAM_MODERATORS") or "").split(",") if x.strip())
    return str(chat_id) in allowed


def _api() -> str:
    return f"https://api.telegram.org/bot{bot_token()}"


async def tg_send(method: str, **kwargs) -> dict:
    """Отправка через админ-бота. Если он не может написать админу — пробуем остальные токены ботов из окружения."""
    import time as _t
    token = bot_token()
    if not token:
        logger.warning("TELEGRAM_ADMIN_BOT_TOKEN не задан")
        LAST_SEND.update(ok=False, error="Не задан TELEGRAM_ADMIN_BOT_TOKEN", t=int(_t.time()))
        return {}
    order = [token] + [t for t in dict.fromkeys(tgbots.all_tokens().values()) if t != token and t != tgbots.login_token()] + ([tgbots.login_token()] if tgbots.login_token() not in (token, "") else [])
    last: dict = {}
    for tk in order[:4]:
        try:
            async with httpx.AsyncClient(timeout=60) as client:
                r = await client.post(f"https://api.telegram.org/bot{tk}/{method}", json=kwargs)
                data = r.json()
        except Exception as exc:
            logger.error("Telegram %s failed: %s", method, exc)
            last = {"ok": False, "description": str(exc)}
            continue
        if data.get("ok"):
            LAST_SEND.update(ok=True, error="" if tk == token else "ушло через запасной бот", t=int(_t.time()))
            return data
        logger.error("Telegram %s: %s", method, data)
        last = data
        if "chat not found" not in str(data.get("description", "")).lower() and data.get("error_code") not in (401, 403):
            break
    LAST_SEND.update(ok=False, error=str(last.get("description") or "ошибка Telegram")[:200], t=int(_t.time()))
    return last


async def tg_send_photo_bytes(chat_id: str, photo_bytes: bytes, caption: str = "") -> dict:
    token = bot_token()
    if not token:
        return {}
    try:
        async with httpx.AsyncClient(timeout=90) as client:
            files = {"photo": ("receipt.jpg", photo_bytes, "image/jpeg")}
            data = {"chat_id": chat_id, "caption": caption[:1000]}
            r = await client.post(f"{_api()}/sendPhoto", data=data, files=files)
            return r.json()
    except Exception as exc:
        logger.error("sendPhoto failed: %s", exc)
        return {}


def _decode_data_url(data_url: str) -> bytes | None:
    if not data_url or not data_url.startswith("data:"):
        return None
    try:
        header, b64 = data_url.split(",", 1)
        return base64.b64decode(b64)
    except Exception:
        return None


async def notify_payment(session: Session, req: PaymentRequest, user: User) -> bool:
    chat = admin_chat_id()
    if not bot_token():
        logger.warning("Бот: нет TELEGRAM_ADMIN_BOT_TOKEN")
        return False
    if not chat:
        logger.warning("Бот: нет TELEGRAM_ADMIN_CHAT_ID — укажи id чата админа")
        return False

    if req.plan == "donate":
        text = (
            f"🎁 Пожертвование #{req.id}\n"
            f"👤 {user.name} (id={user.id})\n"
            f"📧 {user.email or '—'}\n"
            f"💰 {req.amount} {getattr(req, 'currency', 'TJS')}\n"
            f"💬 {(req.admin_note or '').strip() or '—'}\n\n"
            f"✅ Получено: /approve_{req.id}\n"
            f"❌ Не пришло: /reject_{req.id}"
        )
        photo = _decode_data_url(req.receipt_data or "")
        if photo:
            res = await tg_send_photo_bytes(chat, photo, caption=text)
            if res.get("ok"):
                return True
        return bool((await tg_send("sendMessage", chat_id=chat, text=text)).get("ok"))

    text = (
        f"💳 Заявка #{req.id}\n"
        f"👤 {user.name} (id={user.id})\n"
        f"📧 {user.email or '—'}\n"
        f"📦 Тариф: {req.plan.upper()} / {req.period}\n"
        f"💰 {req.amount} {getattr(req, 'currency', 'TJS')}\n"
        f"⏳ status: {req.status}\n\n"
        f"✅ Одобрить: /approve_{req.id}\n"
        f"❌ Отклонить: /reject_{req.id}"
    )
    photo = _decode_data_url(req.receipt_data or "")
    if photo:
        res = await tg_send_photo_bytes(chat, photo, caption=text)
        if res.get("ok"):
            return True
        # fallback text
    res = await tg_send("sendMessage", chat_id=chat, text=text)
    return bool(res.get("ok"))


def decide_payment(session: Session, req_id: int, approve: bool, note: str = "") -> str:
    row = session.get(PaymentRequest, req_id)
    if not row:
        return f"❌ Заявка #{req_id} не найдена"
    if row.status != "pending":
        return f"⚠️ Заявка #{req_id} уже: {row.status}"
    user = session.get(User, row.user_id)
    if not user:
        return "❌ Пользователь не найден"
    row.status = "approved" if approve else "rejected"
    row.admin_note = note or ""
    row.decided_at = datetime.now(timezone.utc).replace(tzinfo=None)
    session.add(row)
    if approve and row.plan == "donate":
        session.commit()
        return f"💚 Пожертвование #{req_id} получено ({row.amount} сомони от {user.name}). Спасибо ему!"
    if approve:
        activate_plan(session, user, row.plan, row.period)
        return f"✅ Заявка #{req_id} одобрена → {user.name} получил {row.plan.upper()}"
    session.commit()
    return f"❌ Заявка #{req_id} отклонена ({user.name})"


HELP = (
    "🤖 Woody Admin Bot\n\n"
    "/start — это меню\n"
    "/stats — статистика приложения\n"
    "/users — последние пользователи\n"
    "/pending — заявки на оплату и пожертвования\n"
    "/wishes — последние пожелания пользователей\n"
    "/approve_ID — одобрить заявку\n"
    "/reject_ID — отклонить\n"
    "/me — узнать свой chat id\n\n"
    "Когда пользователь шлёт чек в приложении — сюда приходит фото и кнопки-команды."
)


async def handle_update(db: Session, data: dict, providers_count: int = 0) -> None:
    """Обработка любого update от Telegram (webhook или polling)."""
    msg = data.get("message") or data.get("edited_message") or {}
    if not msg:
        return
    text = (msg.get("text") or "").strip()
    chat = msg.get("chat") or {}
    chat_id = str(chat.get("id") or "")
    if not chat_id:
        return

    # /me и /start доступны всем (чтобы админ узнал свой id)
    if text in ("/start", "/help", "start"):
        await tg_send("sendMessage", chat_id=chat_id, text=HELP)
        # если TELEGRAM_ADMIN_CHAT_ID пуст — подскажем
        if not admin_chat_id():
            await tg_send(
                "sendMessage",
                chat_id=chat_id,
                text=f"⚠️ TELEGRAM_ADMIN_CHAT_ID не задан.\nТвой chat id: `{chat_id}`\nДобавь его в Variables Railway.",
                parse_mode="Markdown",
            )
        elif chat_id != admin_chat_id():
            await tg_send(
                "sendMessage",
                chat_id=chat_id,
                text=f"Твой id: {chat_id}\nАдмин-чат в настройках: {admin_chat_id()}\nКоманды статистики только из админ-чата.",
            )
        return

    if text.startswith("/me"):
        await tg_send("sendMessage", chat_id=chat_id, text=f"Твой chat id: `{chat_id}`", parse_mode="Markdown")
        return

    # дальше только админ или модератор
    if not is_moderator(chat_id):
        await tg_send("sendMessage", chat_id=chat_id, text="⛔ Только для админа / модератора Woody.")
        return

    if text.startswith("/approve_"):
        m = re.search(r"/approve_(\d+)", text)
        if not m:
            await tg_send("sendMessage", chat_id=chat_id, text="Формат: /approve_12")
            return
        result = decide_payment(db, int(m.group(1)), True)
        await tg_send("sendMessage", chat_id=chat_id, text=result)
        return

    if text.startswith("/reject_"):
        m = re.search(r"/reject_(\d+)", text)
        if not m:
            await tg_send("sendMessage", chat_id=chat_id, text="Формат: /reject_12")
            return
        result = decide_payment(db, int(m.group(1)), False)
        await tg_send("sendMessage", chat_id=chat_id, text=result)
        return

    if text.startswith("/wishes"):
        rows = db.scalars(select(Feedback).order_by(Feedback.id.desc()).limit(10)).all()
        if not rows:
            await tg_send("sendMessage", chat_id=chat_id, text="Пока нет пожеланий.")
        else:
            await tg_send("sendMessage", chat_id=chat_id, text="💡 Последние пожелания:\n\n" + "\n\n".join(f"#{r.id}: {r.text[:300]}" for r in rows))
        return

    if text.startswith("/stats"):
        users_n = db.scalar(select(func.count()).select_from(User)) or 0
        pending = db.scalar(select(func.count()).select_from(PaymentRequest).where(PaymentRequest.status == "pending")) or 0
        pro_n = db.scalar(select(func.count()).select_from(User).where(User.plan.in_(["pro", "ultra"]))) or 0
        txt = (
            f"📊 Woody\n"
            f"Users: {users_n}\n"
            f"Pro/Ultra: {pro_n}\n"
            f"Pending payments: {pending}\n"
            f"AI providers: {providers_count}"
        )
        await tg_send("sendMessage", chat_id=chat_id, text=txt)
        return

    if text.startswith("/users"):
        rows = db.scalars(select(User).order_by(User.id.desc()).limit(18)).all()
        lines = []
        for u in rows:
            state = db.scalar(select(UserAdminState).where(UserAdminState.user_id == u.id))
            tg = db.scalar(select(TelegramBinding).where(TelegramBinding.user_id == u.id))
            status = "BLOCKED" if state and state.blocked else "active"
            contact = ("@" + tg.username) if tg and tg.username else (tg.phone if tg and tg.phone else "TG—")
            lines.append(f"{u.id}. {u.name} | {u.email or 'нет почты'} | {u.plan or 'free'} | {status} | {contact}\n/block_{u.id} /unblock_{u.id} /pro_{u.id} /free_{u.id}")
        await tg_send("sendMessage", chat_id=chat_id, text="Пользователи (последние 18):\n\n" + ("\n\n".join(lines) or "пусто"))
        return

    action_match = re.fullmatch(r"/(block|unblock|pro|free)_(\d+)", text)
    if action_match:
        action, uid = action_match.group(1), int(action_match.group(2))
        target = db.get(User, uid)
        if not target:
            await tg_send("sendMessage", chat_id=chat_id, text="Пользователь не найден."); return
        state = db.scalar(select(UserAdminState).where(UserAdminState.user_id == uid))
        if state is None: state = UserAdminState(user_id=uid); db.add(state)
        if action == "block": state.blocked = True
        elif action == "unblock": state.blocked = False
        elif action == "pro":
            state.plan_access = True; activate_plan(db, target, "pro", "month")
        elif action == "free":
            state.plan_access = False; target.plan = "free"; target.plan_until = None
        db.commit()
        await tg_send("sendMessage", chat_id=chat_id, text=f"Готово: {target.name} — {action}.")
        return

    if text.startswith("/pending"):
        rows = db.scalars(
            select(PaymentRequest).where(PaymentRequest.status == "pending").order_by(PaymentRequest.id.desc()).limit(20)
        ).all()
        if not rows:
            await tg_send("sendMessage", chat_id=chat_id, text="Нет заявок в ожидании.")
            return
        lines = []
        for r in rows:
            u = db.get(User, r.user_id)
            lines.append(f"#{r.id} {r.plan} {r.amount} {getattr(r, 'currency', 'TJS')} — {u.name if u else r.user_id} → /approve_{r.id} /reject_{r.id}")
        await tg_send("sendMessage", chat_id=chat_id, text="Pending:\n" + "\n".join(lines))
        return

    # любое другое сообщение админу
    await tg_send("sendMessage", chat_id=chat_id, text="Не понял. Используй /help.")


async def setup_webhook(public_base: str) -> None:
    """Ставит webhook на /api/admin/telegram при старте сервера."""
    token = bot_token()
    if not token or not public_base:
        return
    url = public_base.rstrip("/") + "/api/admin/telegram"
    secret = (os.getenv("TELEGRAM_WEBHOOK_SECRET") or "").strip()
    payload = {"url": url, "allowed_updates": ["message", "pre_checkout_query"]}
    if secret:
        payload["secret_token"] = secret
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            r = await client.post(f"{_api()}/setWebhook", json=payload)
            data = r.json()
            logger.info("setWebhook %s → %s", url, data)
            # проверка
            info = await client.get(f"{_api()}/getWebhookInfo")
            logger.info("webhook info: %s", info.json())
    except Exception as exc:
        logger.error("setWebhook failed: %s", exc)


async def notify_paid(user: User, req: PaymentRequest, how: str) -> bool:
    """Автоматическая оплата (Telegram Stars / Crypto) прошла — сообщаем админу."""
    chat = admin_chat_id()
    if not chat or not bot_token():
        return False
    text = (f"✅ Оплата получена ({how})\n👤 {user.name} (id={user.id})\n📧 {user.email or '—'}\n"
            f"📦 Тариф: {req.plan.upper()} / {req.period}\n💰 {req.amount} {getattr(req, 'currency', '')}\n🔖 заявка #{req.id} — тариф активирован автоматически")
    return bool((await tg_send("sendMessage", chat_id=chat, text=text)).get("ok"))


async def notify_feedback(fb: Feedback, user: User) -> bool:
    chat = admin_chat_id()
    if not bot_token() or not chat:
        return False
    text = (
        f"💡 Пожелание #{fb.id}\n👤 {user.name} (id={user.id}) · {user.plan or 'free'}\n📧 {user.email or '—'}\n\n{fb.text[:3500]}"
    )
    return bool((await tg_send("sendMessage", chat_id=chat, text=text)).get("ok"))
