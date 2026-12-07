/* Отзыв о Woody: звёзды + причина → публикация в Telegram-канал отзывов. Woody сам просит оценить 2 раза в день. */
const Review = (() => {
  const KEY = "woody_review_v1";
  const STAR = '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
  const LABELS = ["", "Ужасно", "Плохо", "Нормально", "Хорошо", "Отлично"];
  const today = () => new Date().toISOString().slice(0, 10);
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) { return {}; } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) { /* — */ } };

  function form(onDone) {
    let stars = 0;
    const box = document.createElement("div"); box.className = "rv-form";
    box.innerHTML = '<div class="rv-stars" role="radiogroup" aria-label="Оценка"></div><div class="rv-label">Выбери оценку</div>' +
      '<textarea class="rv-ta" rows="4" maxlength="800" placeholder="Напиши, почему такая оценка"></textarea>' +
      '<p class="rv-err" role="alert"></p><div class="rv-row"><button type="button" class="btn3d primary rv-send" disabled>Опубликовать</button></div>' +
      '<p class="rv-note">Отзыв появится в нашем Telegram-канале с твоим именем.</p>';
    const wrap = box.querySelector(".rv-stars"), label = box.querySelector(".rv-label"), send = box.querySelector(".rv-send"), ta = box.querySelector(".rv-ta"), err = box.querySelector(".rv-err");
    const btns = [1, 2, 3, 4, 5].map((n) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "rv-star"; b.innerHTML = STAR; b.title = n + " из 5"; b.setAttribute("role", "radio");
      b.onclick = () => { stars = n; paint(); check(); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); };
      b.onmouseenter = () => paint(n); b.onmouseleave = () => paint();
      wrap.appendChild(b); return b;
    });
    function paint(h) { const v = h || stars; btns.forEach((b, i) => b.classList.toggle("on", i < v)); label.textContent = v ? v + " из 5 · " + LABELS[v] : "Выбери оценку"; }
    function check() { send.disabled = !(stars && ta.value.trim().length >= 3); }
    ta.oninput = check;
    send.onclick = async () => {
      send.disabled = true; err.textContent = "";
      try {
        const r = await Api.request("/review", { method: "POST", body: JSON.stringify({ stars, text: ta.value.trim() }) });
        const s = load(); s.reviewed = today(); save(s);
        box.innerHTML = '<div class="rv-done"><div class="rv-check"></div><b>Спасибо за отзыв!</b><p>' + (r.published ? "Он уже опубликован в нашем канале." : "Мы получили его и передали команде.") + "</p></div>";
        if (onDone) setTimeout(onDone, 1800);
      } catch (e) { err.textContent = e.userMessage || "Не удалось отправить. Попробуй ещё раз."; send.disabled = false; }
    };
    return box;
  }

  function modal() {
    if (document.querySelector(".rv-modal")) return;
    const m = document.createElement("div"); m.className = "rv-modal";
    const card = document.createElement("div"); card.className = "rv-card";
    card.innerHTML = '<button type="button" class="rv-x" aria-label="Закрыть">×</button><h3>Как тебе Woody?</h3><p class="rv-sub">Поставь оценку и напиши пару слов — нам это очень помогает.</p>';
    const close = () => { m.classList.remove("on"); setTimeout(() => m.remove(), 250); };
    card.appendChild(form(close)); m.appendChild(card);
    m.onclick = (e) => { if (e.target === m) close(); }; card.querySelector(".rv-x").onclick = close;
    document.body.appendChild(m); requestAnimationFrame(() => m.classList.add("on"));
  }

  // 2 напоминания в день: в случайное время, по накопленной активности (минуты, пока приложение открыто)
  function plan(s) {
    if (s.day !== today()) { const d1 = 3 + Math.random() * 12; Object.assign(s, { day: today(), active: 0, asked: 0, due: [d1, d1 + 60 + Math.random() * 120] }); }
    return s;
  }
  let ticks = 0;
  function tick() {
    if (document.hidden || !document.querySelector("#chat-view.active, #chat-view.on") || document.querySelector(".rv-modal")) return;
    let s = plan(load());
    if (s.reviewed === today()) { save(s); return; }
    s.active += 0.5;
    if (s.asked < 2 && s.active >= s.due[s.asked]) {
      s.asked++; save(s);
      if (typeof Chat !== "undefined") Chat.add("woody", s.asked === 1 ? "Тебе нравится Woody? Поставь оценку — это займёт десять секунд." : "Если есть минутка, оцени Woody ещё раз: твой отзыв помогает мне стать лучше.");
      modal(); return;
    }
    if (++ticks % 4 === 0) save(s);
  }
  function start() { setInterval(tick, 30000); }
  return { form, modal, start };
})();
Review.start();
