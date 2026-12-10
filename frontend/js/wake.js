/* «Слушать всегда» — как Siri: микрофон ждёт слово «Вуди» (или Woody/Джарвис), дальше команда: «Вуди, открой Инстаграм».
   Работает, пока приложение открыто (ограничение браузера: в фоне и при выключенном экране распознавание речи останавливается). */
const Wake = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const KEY = "woody_wake";
  const WAKE = /(?:^|\s)(?:эй\s+|привет\s+|слушай\s+|hey\s+|ok\s+)?(вуди|вуд[иы]|woody|джарвис|jarvis)(?=\s|$|[,.!?])[\s,.!?]*/i;
  let rec = null, on = false, paused = false, armedUntil = 0, timer = 0, fails = 0, pill = null;
  const store = { get: () => { try { return localStorage.getItem(KEY) === "1"; } catch (_) { return false; } }, set: (v) => { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (_) { /* — */ } } };

  function ui(state, text) {
    if (!pill) { pill = document.createElement("div"); pill.className = "wake-pill hidden"; pill.setAttribute("aria-live", "polite"); document.body.appendChild(pill); }
    pill.className = "wake-pill " + state; pill.textContent = text || ""; pill.classList.toggle("hidden", !text);
  }

  function handle(final) {
    if (typeof Voice !== "undefined" && Voice.speaking) return;         // не слушаем самого себя
    const text = final.trim(); if (!text) return;
    const m = text.match(WAKE);
    let cmd = "";
    if (m) cmd = text.slice(m.index + m[0].length).trim();
    else if (Date.now() < armedUntil) cmd = text;                      // после «Вуди?» следующая фраза — команда
    else return;
    if (typeof Voice !== "undefined") Voice.stopSpeaking();
    if (!cmd) {                                                         // позвали по имени, команды нет
      armedUntil = Date.now() + 7000; ui("armed", "Слушаю…");
      if (typeof Voice !== "undefined") Voice.speak("Слушаю.", { tone: "calm", force: true });
      return;
    }
    armedUntil = 0; ui("on", "Слушаю: скажи «Вуди, …»");
    const nav = document.getElementById("nav-chat"); if (nav && !document.getElementById("chat-view").classList.contains("active") && !document.getElementById("voice-view").classList.contains("active")) nav.click();
    Chat.send(cmd, "voice");
  }

  function build() {
    rec = new SR(); rec.lang = "ru-RU"; rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => { fails = 0; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) handle(e.results[i][0].transcript); };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { on = false; store.set(false); ui("off", "Микрофон запрещён — режим «слушать всегда» выключен"); setTimeout(() => ui("off", ""), 4000); }
    };
    rec.onend = () => { if (on && !paused) { clearTimeout(timer); timer = setTimeout(run, Math.min(400 + fails * 500, 5000)); fails++; } };
  }
  function run() {
    if (!on || paused || !SR) return;
    try { if (!rec) build(); rec.start(); ui("on", "Слушаю: скажи «Вуди, …»"); } catch (_) { /* уже запущен */ }
  }
  function start() { if (!SR || !store.get()) return false; on = true; paused = false; run(); return true; }
  function stop() { on = false; clearTimeout(timer); try { rec && rec.stop(); } catch (_) { /* — */ } rec = null; ui("off", ""); }
  function pause() { paused = true; try { rec && rec.stop(); } catch (_) { /* — */ } if (on) ui("off", ""); }
  function resume() { if (!on) return; paused = false; clearTimeout(timer); timer = setTimeout(run, 600); }
  function set(v) { store.set(v); if (v) { on = true; paused = false; run(); } else stop(); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (on && !paused) { clearTimeout(timer); timer = setTimeout(run, 500); } });
  return { start, stop, pause, resume, set, enabled: () => store.get(), supported: !!SR };
})();
