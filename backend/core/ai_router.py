"""Единый AI Router: Woody не привязан к одному AI-провайдеру."""
from __future__ import annotations

import contextvars
import logging
import re
from abc import ABC, abstractmethod

import httpx

from backend.config import ProviderConfig

logger = logging.getLogger("woody.ai")

TASKS = ("conversation", "vision", "coding", "translation")


# Модели, которые пользователь отключил в настройках. Задаётся на время одного запроса (ContextVar не смешивает людей).
_DISABLED: contextvars.ContextVar[frozenset] = contextvars.ContextVar("woody_disabled_models", default=frozenset())
_COMBINE: contextvars.ContextVar[bool] = contextvars.ContextVar("woody_combine_models", default=False)


def set_user_models(disabled: list[str] | set[str] | frozenset, combine: bool = False) -> None:
    _DISABLED.set(frozenset(str(x).strip().lower() for x in disabled if str(x).strip()))
    _COMBINE.set(bool(combine))


def disabled_models() -> frozenset:
    return _DISABLED.get()


usage_sink = None  # callable(provider, paid, prompt_tokens, completion_tokens) — задаётся в main.py


class ProviderError(Exception):
    def __init__(self, message: str, status: int | None = None) -> None:
        super().__init__(message)
        self.status = status  # HTTP-код провайдера (402/429 — закончился лимит)


class AIUnavailable(Exception):
    """Ни один провайдер не смог ответить."""

    quota: bool = False  # True, если причина — закончился лимит/деньги на ключе
    disabled: bool = False  # True, если пользователь сам выключил все ИИ-модели


class AIProvider(ABC):
    name: str
    tasks: tuple[str, ...]

    @abstractmethod
    async def complete(self, messages: list[dict[str, str]], **opts) -> str: ...


class OpenAICompatibleProvider(AIProvider):
    def __init__(self, cfg: ProviderConfig) -> None:
        self.cfg = cfg
        self.name = cfg.name
        self.tasks = cfg.tasks

    def _redact(self, text: str) -> str:
        """Убирает из текста ошибки сам ключ и всё, что на него похоже."""
        if self.cfg.api_key:
            text = text.replace(self.cfg.api_key, "***")
        return re.sub(r"(sk|gsk|xai|AIza)[A-Za-z0-9_\-*.]{6,}", "***", text)

    async def _post(self, payload: dict, timeout: float | None = None, path: str = "/chat/completions") -> dict:
        """POST /chat/completions с единым разбором ошибок (ключи в сообщения не попадают)."""
        try:
            async with httpx.AsyncClient(timeout=timeout or self.cfg.timeout) as client:
                resp = await client.post(
                    f"{self.cfg.base_url}{path}",
                    headers={"Authorization": f"Bearer {self.cfg.api_key}"},
                    json=payload,
                )
            resp.raise_for_status()
            data = resp.json()
            if usage_sink is not None:
                try:
                    u = data.get("usage") or {}
                    usage_sink(self.name, bool(getattr(self, "is_openai", False)), int(u.get("prompt_tokens", u.get("input_tokens", 0)) or 0),
                               int(u.get("completion_tokens", u.get("output_tokens", 0)) or 0))
                except Exception:  # noqa: BLE001 — статистика не должна ломать ответ
                    pass
            return data
        except httpx.HTTPStatusError as exc:
            # Только код ответа и код ошибки провайдера (например invalid_api_key) — без заголовков и тела.
            code = ""
            try:
                body = exc.response.json()
                err = body.get("error", body) if isinstance(body, dict) else {}
                if isinstance(err, list) and err:
                    err = err[0].get("error", {}) if isinstance(err[0], dict) else {}
                if isinstance(err, dict):
                    message = str(err.get("message") or err.get("code") or err.get("type") or "")
                    code = self._redact(message)[:200]
            except ValueError:
                pass
            hint = {401: "неверный ключ", 403: "доступ запрещён", 404: "неверный адрес или модель",
                    402: "нет средств на счёте", 429: "лимит запросов"}.get(exc.response.status_code, "")
            detail = " ".join(x for x in (str(exc.response.status_code), code, f"({hint})" if hint else "") if x)
            raise ProviderError(f"{self.name}: HTTP {detail}", exc.response.status_code) from exc
        except (httpx.HTTPError, ValueError) as exc:
            # В сообщение не попадают ключи/заголовки — только тип ошибки.
            raise ProviderError(f"{self.name}: {type(exc).__name__}") from exc

    async def complete(self, messages: list[dict[str, str]], **opts) -> str:
        payload = {"model": self.cfg.model, "messages": messages, "temperature": opts.get("temperature", 0.7)}
        if opts.get("max_tokens"):
            payload["max_tokens"] = opts["max_tokens"]
        data = await self._post(payload, opts.get("timeout"))
        try:
            return (data["choices"][0]["message"]["content"] or "").strip()
        except (KeyError, IndexError, TypeError, AttributeError) as exc:
            raise ProviderError(f"{self.name}: {type(exc).__name__}") from exc

    async def responses(self, payload: dict, timeout: float | None = None) -> dict:
        """OpenAI Responses API (/responses) — для новых моделей (gpt-6.x и др.)."""
        return await self._post(payload, timeout or max(self.cfg.timeout, 120.0), "/responses")

    @property
    def is_openai(self) -> bool:
        return "api.openai.com" in self.cfg.base_url

    async def complete_message(self, messages: list[dict], tools: list[dict] | None = None, **opts) -> dict:
        """Полное сообщение ассистента (content + tool_calls) — для режима Jarvis (function calling)."""
        model = opts.get("model") if (opts.get("model") and self.is_openai) else self.cfg.model
        payload: dict = {"model": model, "messages": messages}
        # у reasoning-моделей (o1/o3/gpt-5…) температура фиксирована — не отправляем её
        if not re.match(r"^(o\d|gpt-5)", model):
            payload["temperature"] = opts.get("temperature", 0.5)
        if opts.get("max_tokens"):
            payload["max_completion_tokens" if self.is_openai else "max_tokens"] = opts["max_tokens"]
        if tools:
            payload["tools"] = tools
            payload["tool_choice"] = "auto"
        data = await self._post(payload, opts.get("timeout") or max(self.cfg.timeout, 90.0))
        try:
            return data["choices"][0]["message"]
        except (KeyError, IndexError, TypeError) as exc:
            raise ProviderError(f"{self.name}: {type(exc).__name__}") from exc


class AIRouter:
    def __init__(self, providers: list[AIProvider]) -> None:
        self.providers = providers
        # Кэш ответов: экономия платных токенов. Ключ = hash(task + last user msg)
        self._cache: dict[str, tuple[str, str]] = {}
        self._cache_max = 400

    def _cache_key(self, messages: list[dict], task: str) -> str:
        import hashlib
        last = ""
        for m in reversed(messages or []):
            if m.get("role") == "user":
                last = str(m.get("content") or "")[:1200]
                break
        active = ",".join(sorted(p.name for p in self.candidates(task)))
        raw = f"{task}|{active}|{last}".encode("utf-8", "ignore")
        return hashlib.sha256(raw).hexdigest()[:40]

    def _is_paid(self, p: AIProvider) -> bool:
        """Платные OpenAI-ключи (openai.com) — используем только если бесплатные не справились."""
        name = (getattr(p, "name", "") or "").lower()
        url = ""
        cfg = getattr(p, "cfg", None)
        if cfg is not None:
            url = (getattr(cfg, "base_url", "") or "").lower()
        return "api.openai.com" in url or name in ("openai", "openai-paid", "gpt")

    @classmethod
    def from_config(cls, configs: list[ProviderConfig]) -> "AIRouter":
        return cls([OpenAICompatibleProvider(c) for c in configs])

    def candidates(self, task: str) -> list[AIProvider]:
        off = _DISABLED.get()
        pool = [p for p in self.providers if p.name.lower() not in off] if off else list(self.providers)
        specific = [p for p in pool if task in p.tasks]
        if specific:
            return specific
        # Vision-capable модели часто ошибочно не помечены TASKS=vision в .env.
        # Пробуем настроенные провайдеры как резерв: несовместимая модель вернёт
        # обычную ошибку API, после чего маршрутизатор продолжит следующий вариант.
        return pool

    def _all_off(self) -> bool:
        return bool(self.providers) and not [p for p in self.providers if p.name.lower() not in _DISABLED.get()]

    def _unavailable(self, errors: list[str], statuses: list, task: str) -> AIUnavailable:
        err = AIUnavailable("; ".join(errors) or f"Нет настроенных провайдеров для задачи '{task}'")
        err.quota = bool(statuses) and all(st in (402, 429) for st in statuses)
        err.disabled = self._all_off()
        return err

    async def complete_message(self, messages: list[dict], tools: list[dict] | None = None, task: str = "conversation", **opts) -> tuple[dict, str]:
        """Как complete(), но возвращает сообщение целиком (с tool_calls). OpenAI-ключи пробуем первыми."""
        errors: list[str] = []
        statuses: list[int | None] = []
        cands = sorted(self.candidates(task), key=lambda p: not getattr(p, "is_openai", False))
        for provider in cands:
            if not hasattr(provider, "complete_message"):
                continue
            try:
                return await provider.complete_message(messages, tools, **opts), provider.name
            except ProviderError as exc:
                logger.warning("Провайдер недоступен (tools): %s", exc)
                errors.append(str(exc))
                statuses.append(exc.status)
        raise self._unavailable(errors, statuses, task)

    async def responses(self, payload: dict) -> tuple[dict, str]:
        """Responses API только на ключах OpenAI. При сбое — AIUnavailable (вызывающий код откатится на chat/completions)."""
        errors: list[str] = []
        for provider in self.providers:
            if not getattr(provider, "is_openai", False):
                continue
            try:
                return await provider.responses(payload), provider.name
            except ProviderError as exc:
                logger.warning("Responses API недоступен: %s", exc)
                errors.append(str(exc))
        raise AIUnavailable("; ".join(errors) or "Нет ключа OpenAI для Responses API")

    async def complete_all(self, messages: list[dict[str, str]], task: str = "conversation", **opts) -> list[tuple[str, str]]:
        """Спрашивает ВСЕ подходящие ИИ одновременно. Возвращает [(имя, текст)] тех, кто ответил."""
        import asyncio

        async def one(p):
            try:
                return p.name, await p.complete(messages, **opts)
            except ProviderError as exc:
                logger.warning("Провайдер недоступен (parallel): %s", exc)
                return p.name, None

        res = await asyncio.gather(*(one(p) for p in self.candidates(task)))
        return [(n, t) for n, t in res if t]

    async def complete_ensemble(self, messages: list[dict[str, str]], task: str = "conversation", **opts) -> tuple[str, str]:
        """Если у пользователя включено несколько моделей и стоит «объединять» — спрашиваем все и собираем один лучший ответ."""
        cands = self.candidates(task)
        if not _COMBINE.get() or len(cands) < 2:
            return await self.complete(messages, task, **opts)
        results = await self.complete_all(messages, task, **opts)
        if not results:
            return await self.complete(messages, task, no_cache=True, **opts)
        if len(results) == 1:
            return results[0][1], results[0][0]
        question = next((str(m.get("content") or "") for m in reversed(messages) if m.get("role") == "user"), "")[:4000]
        body = "\n\n".join(f"### Ответ {i + 1}\n{t[:6000]}" for i, (_, t) in enumerate(results))
        merge = [
            {"role": "system", "content": (
                "Ты — главный редактор. Ниже вопрос и несколько ответов от разных ИИ. Собери ОДИН итоговый ответ: оставь то, в чём ответы сходятся, "
                "исправь ошибки, возьми самое точное и полезное. При противоречии выбери то, что вернее. Сохрани язык, формат и тон ответов. "
                "Не упоминай, что ответов было несколько, и не пиши про «ответ 1/2».")},
            {"role": "user", "content": f"ВОПРОС:\n{question}\n\n{body}"},
        ]
        try:
            merged, who = await self.complete(merge, task, no_cache=True, **{**opts, "temperature": 0.2})
            return merged, "ensemble:" + "+".join(n for n, _ in results)
        except AIUnavailable:
            return results[0][1], results[0][0]

    async def complete(self, messages: list[dict[str, str]], task: str = "conversation", **opts) -> tuple[str, str]:
        """Возвращает (текст, имя провайдера). Сначала бесплатные/дешёвые, платный OpenAI — только при необходимости.
        Кэширует успешные ответы, чтобы не тратить платные токены повторно."""
        key = self._cache_key(messages, task)
        if key in self._cache and not opts.get("no_cache"):
            text, name = self._cache[key]
            logger.info("AI cache hit (%s)", name)
            return text, name + "+cache"

        errors: list[str] = []
        statuses: list[int | None] = []
        # Сначала бесплатные/openrouter/groq/deepseek, потом платный OpenAI
        cands = sorted(self.candidates(task), key=lambda p: self._is_paid(p))
        for provider in cands:
            try:
                text = await provider.complete(messages, **opts)
                # Сохраняем в кэш (особенно если был платный)
                if len(self._cache) >= self._cache_max:
                    # удаляем старые
                    for _ in range(40):
                        self._cache.pop(next(iter(self._cache)), None)
                self._cache[key] = (text, provider.name)
                return text, provider.name
            except ProviderError as exc:
                logger.warning("Провайдер недоступен: %s", exc)
                errors.append(str(exc))
                statuses.append(exc.status)
        raise self._unavailable(errors, statuses, task)

    def status(self) -> list[dict[str, object]]:
        return [{"name": p.name, "tasks": list(p.tasks)} for p in self.providers]
