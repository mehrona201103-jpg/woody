"""Jarvis: калькулятор, разбор HTML, цикл инструментов на поддельном роутере."""
import asyncio

import pytest

from backend.core import jarvis


def test_safe_eval_math_and_limits():
    assert jarvis.safe_eval("2+2*3") == 8
    assert jarvis.safe_eval("sqrt(16)+2^3") == 12
    for bad in ("__import__('os').system('x')", "open('f')", "9**9**9", "a+1"):
        with pytest.raises((ValueError, SyntaxError, TypeError)):
            jarvis.safe_eval(bad)


def test_html_to_text_strips_scripts():
    out = jarvis.html_to_text("<html><head><title>x</title></head><body><script>evil()</script><p>Привет &amp; пока</p></body></html>")
    assert "evil" not in out and "Привет & пока" in out


def test_tool_specs_hide_code_runner_by_default(monkeypatch):
    monkeypatch.delenv("JARVIS_ALLOW_CODE", raising=False)
    assert "run_python" not in [t["function"]["name"] for t in jarvis.tool_specs()]
    monkeypatch.setenv("JARVIS_ALLOW_CODE", "1")
    assert "run_python" in [t["function"]["name"] for t in jarvis.tool_specs()]


def test_device_action_validation():
    ctx = jarvis.Ctx(session=None, user=None, router=None)
    assert "Нужна ссылка" in asyncio.run(jarvis.t_device_action(ctx, "open_url", "javascript:alert(1)"))
    assert not ctx.actions
    asyncio.run(jarvis.t_device_action(ctx, "set_theme", "neon"))
    assert ctx.actions == [{"type": "set_theme", "value": "neon"}]


def test_run_loop_executes_tool_then_answers():
    class FakeRouter:
        providers = [object()]
        calls = 0

        async def complete_message(self, messages, tools=None, **opts):
            FakeRouter.calls += 1
            if FakeRouter.calls == 1:
                return {"content": None, "tool_calls": [{"id": "c1", "type": "function",
                        "function": {"name": "calculate", "arguments": '{"expression": "6*7"}'}}]}, "fake"
            assert messages[-1]["role"] == "tool" and messages[-1]["content"] == "42"
            return {"content": "[calm] Будет 42."}, "fake"

    res = asyncio.run(jarvis.run(FakeRouter(), None, None, [{"role": "system", "content": "s"}, {"role": "user", "content": "6*7"}]))
    assert res.reply.endswith("42.") and res.tools_used == ["calculate"]


def test_ssrf_guard_blocks_local_addresses():
    assert not asyncio.run(jarvis._public_host("127.0.0.1"))
    assert not asyncio.run(jarvis._public_host("169.254.169.254"))


def test_responses_mode_runs_tool_and_uses_previous_response_id(monkeypatch):
    monkeypatch.setenv("JARVIS_API", "responses")
    monkeypatch.setenv("JARVIS_MODEL", "gpt-6.2-astra")
    sent = []

    class FakeRouter:
        providers = [object()]

        async def responses(self, payload):
            sent.append(payload)
            if len(sent) == 1:
                return {"id": "r1", "output": [{"type": "function_call", "call_id": "c1", "name": "calculate", "arguments": '{"expression":"2+2"}'}]}, "openai"
            return {"id": "r2", "output": [{"type": "message", "content": [{"type": "output_text", "text": "Четыре."}]}]}, "openai"

    res = asyncio.run(jarvis.run(FakeRouter(), None, None, [{"role": "system", "content": "s"}, {"role": "user", "content": "2+2"}]))
    assert res.reply == "Четыре." and res.tools_used == ["calculate"]
    assert sent[0]["model"] == "gpt-6.2-astra" and sent[0]["tools"][0]["name"]
    assert sent[1]["previous_response_id"] == "r1" and sent[1]["input"][0]["type"] == "function_call_output"
