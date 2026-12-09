/* Рассылка от администратора: мини-окно появляется у тех, кто сейчас онлайн. Закрывается крестиком.
   Офлайн-пользователям рассылка не приходит: при входе мы только запоминаем «точку отсчёта». */
const Broadcast = (() => {
  const host = () => document.getElementById("bc-host");
  let timer = 0, after = -1, shown = new Set();
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function show(item) {
    if (shown.has(item.id)) return; shown.add(item.id);
    const card = document.createElement("div"); card.className = "bc-card"; card.setAttribute("role", "alertdialog");
    const body = esc(item.text).replace(/\n/g, "<br>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    card.innerHTML = `<div class="bc-head"><span class="bc-ic"><svg viewBox="0 0 24 24"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></svg></span><b>${esc(item.title || "Сообщение от администратора")}</b><button type="button" class="bc-x" aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bc-body">${body}</div>`;
    card.querySelector(".bc-x").onclick = () => { card.classList.add("out"); setTimeout(() => card.remove(), 220); };
    host().prepend(card);
    if (navigator.vibrate) navigator.vibrate(60);
  }

  async function tick() {
    if (document.hidden) return;
    try {
      const r = await Api.request("/broadcast/poll?after=" + after);
      if (after < 0) { after = r.latest; return; }       // первое обращение: только точка отсчёта
      after = Math.max(after, r.latest);
      for (const it of r.items) show(it);
    } catch (_) { /* нет связи — в следующий раз */ }
  }
  function start() { stop(); after = -1; shown = new Set(); tick(); timer = setInterval(tick, 12000); }
  function stop() { clearInterval(timer); timer = 0; const h = host(); if (h) h.innerHTML = ""; }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && timer) { after = after < 0 ? -1 : after; tick(); } });
  return { start, stop };
})();
