(() => {
  const $ = (id) => document.getElementById(id);
  const api = Api.request;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ICON_MIC = '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>';
  const ICON_STOP = '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  const DEFAULTS = { disabled_models: "", ai_combine: false, memory_enabled: true, camera_enabled: true, microphone_enabled: true, hand_tracking_enabled: true, transfer_enabled: true, voice_replies: true, always_on_camera: true, learn_from_chats: true, voice_engine: "browser", voice_name: "coral" };
  let settings = { ...DEFAULTS }, user = { name: "", email: "" };
  let mode = "chat", voiceOn = false, micMuted = false, transferBusy = false, lastWave = 0;
  let voiceFinalTimer = 0, pendingVoiceText = "";

  // «переключись на чат» / «давай на голосовой режим» — по тексту и по голосу (в JS \b не работает с кириллицей)
  const TO_CHAT = /(переключ|перейд|перейти|давай|включи|открой|верн)[а-яё]*\s.{0,30}(чат|текст|переписк)/i;
  const TO_VOICE = /(переключ|перейд|перейти|давай|включи|открой|верн)[а-яё]*\s.{0,30}(голос|разговор|говор)/i;

  // ---------------------------------------------------------------- баннер / health
  function showBanner(text) { $("banner-text").textContent = text || "Не удалось подключиться к Woody."; $("banner").classList.remove("hidden"); }
  async function connect() {
    const ok = await Api.health();
    if (!ok) { Face.setEmotion("confused"); return false; }
    $("banner").classList.add("hidden"); return true;
  }

  // ---------------------------------------------------------------- режимы (чат / голос), всё плавно
  function switchMode(m) {
    mode = m;
    $("chat-view").classList.toggle("active", m === "chat");
    $("voice-view").classList.toggle("active", m === "voice");
    $("group-view").classList.toggle("active", m === "group");
    $("nav-chat").classList.toggle("active", m === "chat");
    $("nav-voice").classList.toggle("active", m === "voice");
    Face.mount(m === "voice" ? $("voice-face") : $("empty-face"));
    closeSidebar();
  }

  function caption(t) { $("caption").textContent = t || ""; }
  function ui(on) { $("stage").classList.toggle("listening", on); }

  async function enterVoice(greeting) {
    Wake.pause();
    if (mode === "voice") return;
    Voice.unlock(); micMuted = false; voiceOn = true;
    $("v-mic").classList.add("on"); caption("");
    switchMode("voice");
    // 3D Woody face (Three.js) — один раз инициализируем
    try {
      if (typeof Face3D !== "undefined" && localStorage.getItem("woody_3d") === "1") {
        const slot = $("voice-face");
        if (!Face3D.ready) {
          const ok = await Face3D.init(slot);
          if (ok) {
            Face3D.bridge();
            slot.classList.add("has-3d");
          }
        }
        if (Face3D.ready) {
          Face3D.show(true);
          $("stage").classList.add("woody3d-on");
          Face3D.setEmotion(Face.emotion || "neutral");
          Face3D.setActivity("listening");
        }
      }
    } catch (e) { console.warn("[Face3D]", e); }
    startCamera("auto");
    let liveOn = false;
    if (settings.live_voice && window.__liveOK) {   // OpenAI Live по WebRTC; не вышло — обычный голосовой режим
      try {
        await Live.start({ onSpeaking: (sp) => { ui(!sp); if (!sp && !Chat.busy) Chat.setStatus("Слушаю…"); }, onEnd: () => { if (voiceOn) caption("Живой голос отключился. Нажми микрофон, чтобы продолжить."); } });
        liveOn = true; Face.setActivity("listening"); Chat.setStatus("Слушаю…"); ui(true);
      } catch (err) { caption(err.message + " Включаю обычный режим."); }
    }
    if (!liveOn) try {
      await Voice.startConversation({
        onInterim: (t) => { clearTimeout(voiceFinalTimer); pendingVoiceText = ""; caption(t); },
        // Дожидаемся двух секунд тишины после последнего распознанного фрагмента.
        // Если пользователь продолжил говорить, следующий фрагмент отменит ответ.
        onFinal: (t) => {
          pendingVoiceText = [pendingVoiceText, t].filter(Boolean).join(" ").trim();
          clearTimeout(voiceFinalTimer);
          voiceFinalTimer = setTimeout(() => { const finalText = pendingVoiceText; pendingVoiceText = ""; if (finalText) onHeard(finalText); }, 2000);
        },
        onListening: (on) => { ui(on); if (on && !Chat.busy) { Face.setActivity("listening"); Chat.setStatus("Слушаю…"); } },
        onError: (code) => { caption(code === "nomic" ? "Микрофон не найден. Можно писать в чат." : code === "network" ? "Распознаванию речи нужен интернет. Проверь соединение и нажми микрофон." : "Нет доступа к микрофону. Разреши его в настройках сайта и нажми кнопку микрофона."); $("v-mic").classList.remove("on"); },
      });
    } catch (err) { caption(err.message); $("v-mic").classList.remove("on"); }
    if (greeting && voiceOn && !liveOn) { Voice.pause(); Face.setEmotion("happy"); await Voice.speak(greeting, { tone: "joy" }); if (voiceOn && !micMuted) Voice.resume(); }
  }

  async function exitVoice() {
    setTimeout(() => Wake.resume(), 800);
    if (!voiceOn && mode !== "voice") return;
    voiceOn = false; Live.stop(); clearTimeout(voiceFinalTimer); pendingVoiceText = ""; Voice.stopConversation(); Voice.stopSpeaking(); Chat.abort(); stopCamera();
    ui(false); Face.setActivity("idle"); Chat.setStatus(""); caption("");
    try {
      if (typeof Face3D !== "undefined" && Face3D.ready) {
        Face3D.show(false);
        $("stage").classList.remove("woody3d-on");
      }
    } catch (_) {}
    switchMode("chat");
  }

  async function onHeard(text) {
    if (!voiceOn || Chat.busy) return;
    caption(text); Voice.pause(); ui(false);
    if (TO_CHAT.test(text)) {
      Chat.add("user", text);
      const line = "Хорошо, продолжим в чате.";
      Chat.add("woody", line); Face.setEmotion("happy");
      await Voice.speak(line, { tone: "joy" });
      return exitVoice();
    }
    await Chat.send(text, "voice");
    caption("");
    if (voiceOn && !micMuted) Voice.resume();
  }

  $("stage").onclick = () => {          // касание лица — Woody замолкает и слушает
    if (!voiceOn) return;
    Voice.stopSpeaking(); Chat.abort();
    if (!micMuted) Voice.resume();
  };
  $("v-mic").onclick = async () => {
    if (Live.active) { micMuted = !micMuted; $("v-mic").classList.toggle("on", !micMuted); Live.mute(micMuted); Chat.setStatus(micMuted ? "Микрофон выключен" : "Слушаю…"); return; }
    if (!Voice.active) {   // слух не работал (отказ или ошибка) — запускаем заново, после разрешения микрофон включается сам
      const b = $("v-mic"); b.disabled = true;
      try { micMuted = false; voiceOn = true; await Voice.restart(); b.classList.add("on"); caption(""); Chat.setStatus("Слушаю…"); }
      catch (err) { b.classList.remove("on"); caption(err.message); }
      b.disabled = false; return;
    }
    micMuted = !micMuted; $("v-mic").classList.toggle("on", !micMuted);
    Voice.mute(micMuted); ui(false); Chat.setStatus(micMuted ? "Микрофон выключен" : "Слушаю…");
  };
  $("v-cam").onclick = async () => { if (HandTracker.active) stopCamera(); else await startCamera("user"); };
  $("v-chat").onclick = exitVoice;
  $("v-end").onclick = exitVoice;
  $("btn-to-voice").onclick = () => enterVoice();
  $("nav-voice").onclick = () => enterVoice();
  async function newChat() { if (mode === "voice") await exitVoice(); Groups.close(); Chat.newChat(); Photos.clear(); switchMode("chat"); History.render(); }
  $("nav-chat").onclick = newChat;
  History.init({
    openChat: async (id, sh) => { if (mode === "voice") await exitVoice(); Groups.close(); await Chat.open(id, sh); switchMode("chat"); History.render(); },
    confirmDelete: (q) => Permissions.choose(q, [["Да", true, "danger"], ["Отмена", false]]),
  });
  Groups.init({ show: () => switchMode("group"), back: () => switchMode("chat"), confirmDelete: (q) => Permissions.choose(q, [["Да", true, "danger"], ["Отмена", false]]) });
  Chat.onChanged = () => History.refresh();

  // ---------------------------------------------------------------- сайдбар
  function openSidebar() { $("sidebar").classList.add("on"); $("scrim").classList.add("on"); }
  function closeSidebar() { $("sidebar").classList.remove("on"); $("scrim").classList.remove("on"); }
  $("btn-menu").onclick = openSidebar; $("scrim").onclick = closeSidebar;
  $("nav-share").onclick = async () => { closeSidebar(); try { await Transfer.show(); } catch (e) { Chat.add("woody", e.message, true); } };
  $("nav-settings").onclick = () => { closeSidebar(); openSettings(); };
  $("nav-logout").onclick = async () => {
    const ok = await Permissions.choose("Выйти из аккаунта?", [["Да, выйти", true, "danger"], ["Отмена", false]]);
    if (ok) logout(true);
  };

  // ---------------------------------------------------------------- ввод в чате
  const ta = $("chat-input"), sendBtn = $("btn-send"), stopBtn = $("btn-stop");
  ta.oninput = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; sendBtn.disabled = !ta.value.trim() && !Photos.image && !Photos.file; };
  ta.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); $("chat-form").requestSubmit(); } };
  $("chat-form").onsubmit = (e) => {
    e.preventDefault();
    const t = ta.value.trim(), img = Photos.image, file = Photos.file; if ((!t && !img && !file) || Chat.busy) return;
    ta.value = ""; ta.style.height = "auto"; sendBtn.disabled = true;
    if (file) { Photos.clear(); Chat.sendFile(file, t || "Изучи этот файл и проверь его содержимое."); return; }
    if (img) { Photos.clear(); Chat.send(t, "text", img); return; }
    if (TO_VOICE.test(t)) {            // «давай на голосовой режим» → микрофон включается сам, чат плавно уходит
      Chat.add("user", t); const line = "Хорошо, включаю голосовой режим.";
      Chat.add("woody", line); return enterVoice("Я тебя слушаю.");
    }
    Chat.send(t, "text");
  };
  Chat.onBusy = (b) => { stopBtn.classList.toggle("hidden", !b); sendBtn.classList.toggle("hidden", b); };
  stopBtn.onclick = () => { Voice.stopSpeaking(); Chat.abort(); };
  $("banner-retry").onclick = () => boot();

  // ---------------------------------------------------------------- глаза: камера и жесты
  async function onFist() {
    if (transferBusy || Chat.busy) return;
    transferBusy = true;
    try { const line = "Я готов познакомиться с новым человеком."; Chat.add("woody", line); Face.setEmotion("excited"); Voice.speak(line, { tone: "joy" }); await Transfer.show(); }
    catch (e) { Chat.add("woody", e.message, true); Face.setEmotion("confused"); }
    finally { transferBusy = false; setTimeout(() => Face.setEmotion("neutral"), 2500); }
  }
  function onInvite() {
    if (!settings.transfer_enabled || Invite.open || Chat.busy) return;
    Face.flash("excited", 1200); Voice.speak("Ага, вижу! Сейчас отправлю приглашение.", { tone: "joy" }); Invite.start();
  }
  function onWave() {
    if (Chat.busy || Learn.active || Date.now() - lastWave < 15000) return;
    lastWave = Date.now(); Face.flash("happy", 1800); Voice.speak("Привет! Я тебя вижу.", { tone: "joy" });
  }
  function stopCamera() { HandTracker.stop(); $("v-cam").classList.remove("on"); }

  async function startCamera(how = "user") {
    if (HandTracker.active) return true;
    if (!settings.camera_enabled) { if (how === "user") caption("Камера выключена в настройках."); $("v-cam").classList.remove("on"); return false; }
    try {
      const { status } = await api("/permissions/camera/check", { method: "POST" });
      if (status === "denied") { $("v-cam").classList.remove("on"); caption("Камера запрещена в разрешениях."); return false; }
      if (status === "ask") {
        const ok = await Permissions.ensure("camera", "Woody хочет использовать камеру, чтобы видеть тебя и твои жесты. Видео остаётся на устройстве.", "two");
        if (!ok) { $("v-cam").classList.remove("on"); return false; }
      }
      const on = settings.hand_tracking_enabled;
      await HandTracker.start({ onFist: on ? onFist : null, onInvite: on ? onInvite : null, onWave: on ? onWave : null });
      $("v-cam").classList.add("on"); return true;
    } catch (e) { console.error("[Woody camera]", e); stopCamera(); caption(e.message || "Не удалось включить камеру."); return false; }
  }
  Device.hooks.camera = async (on) => { if (on) await enterVoice(); else stopCamera(); };
  Device.hooks.invite = () => Invite.start();
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "voice") Voice.pause(); else if (mode === "voice" && voiceOn && !micMuted && !Chat.busy) Voice.resume(); });

  window.addEventListener("woody:novoice", () => Chat.add("woody", "Не получается озвучить ответ: голос на сервере недоступен. Я отвечу текстом — он виден в чате.", true));
  window.addEventListener("woody:unauth", () => { if (Api.hasSession() === false && $("app").classList.contains("active")) logout(false); });

  // ---------------------------------------------------------------- вход в приложение / выход
  async function refreshPlan() {
    try { const d = await api("/plans"); window.__plan = d.current || "free"; window.__planData = d; } catch (_) { window.__plan = window.__plan || "free"; }
    const paid = window.__plan === "pro" || window.__plan === "ultra";
    $("btn-modes").classList.toggle("hidden", !paid);
    $("nav-code").classList.toggle("locked", !paid);
    if (!paid) { $("modes-menu").classList.add("hidden"); localStorage.removeItem("woody_pro_mode"); }
    renderModesMenu();
    if (typeof syncDictationButton === "function") syncDictationButton();
  }

  async function loadSession() {
    refreshPlan();
    const u = await api("/user");
    if (!u.registered) throw new Error("not_registered");
    user = { name: u.name, email: u.email || "" };
    settings = { ...DEFAULTS, ...u.settings };
    Voice.setVoiceReplies(settings.voice_replies); Voice.configure(settings);
    $("side-name").textContent = user.name; $("side-email").textContent = user.email; Avatars.fill($("side-avatar"), user.name, u.picture);
    $("empty-title").textContent = `Чем помочь, ${user.name}?`;
    Face.applyState(u.state);
    Chat.newChat(); History.refresh(); Groups.refresh();
    Auth.hide(); switchMode("chat"); $("app").classList.add("active");
    Broadcast.start();
    if (Wake.enabled()) Wake.start();
    joinFromLink();
    Learn.resume();
    // Push lifecycle hooks may be absent when the optional notifications module is not loaded.
    // They must never block a successful account login or app startup.
    if (typeof startNotifications === "function") startNotifications();
    if (typeof Jarvis !== "undefined") Jarvis.start();
    api("/status").then((st) => { if (!st.providers.length) Chat.add("woody", "ИИ-модели пока не подключены, но я живой: отвечаю из собственной памяти, считаю, шучу и открываю приложения. Для сложных вопросов добавь AI_PROVIDER_1_* в Variables на сервере.", true); }).catch(() => {});
  }

  // Ссылка-приглашение вида /?join=TOKEN: запоминаем до входа, потом присоединяем к общему чату с Woody
  try { const q = new URLSearchParams(location.search).get("join"); if (q) { sessionStorage.setItem("woody_join", q); history.replaceState(null, "", location.pathname); } } catch (_) { /* — */ }
  async function joinFromLink() {
    let tok = null; try { tok = sessionStorage.getItem("woody_join"); } catch (_) { /* — */ }
    if (!tok) return;
    try { sessionStorage.removeItem("woody_join"); } catch (_) { /* — */ }
    try {
      const r = await api("/chats/join", { method: "POST", body: JSON.stringify({ token: tok }) });
      await History.refresh(); await Chat.open(r.id, true); switchMode("chat"); History.render();
      Chat.add("woody", "Ты в общем чате «" + r.title + "». Теперь мы с тобой и твоим другом работаем вместе — пишите мне оба.");
    } catch (e) { Chat.add("woody", e.userMessage || "Не удалось присоединиться по приглашению.", true); }
  }
  $("btn-invite").onclick = () => Chat.invite();

  async function celebrate(name) {
    const el = $("celebrate"), burst = $("cel-burst");
    burst.innerHTML = "";
    const colors = ["#3de0ff", "#1b8cff", "#8b5cf6", "#34d399", "#fbbf24", "#f472b6"];
    for (let i = 0; i < 30; i++) {
      const p = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 110 + Math.random() * 190;
      p.style.cssText = `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--rot:${Math.random() * 720 - 360}deg;background:${colors[i % colors.length]};animation-delay:${Math.random() * .25}s`;
      burst.appendChild(p);
    }
    $("cel-title").textContent = `Приятно познакомиться, ${name}!`; $("cel-sub").textContent = "Теперь я всегда рядом.";
    Face.mount($("cel-face")); Face.setEmotion("excited");
    el.classList.add("on");
    Voice.unlock(); Voice.speak(`Приятно познакомиться, ${name}! Теперь я всегда рядом.`, { tone: "joy" });
    await sleep(3200);
    el.classList.remove("on");
    await sleep(450);
  }

  async function onAuthDone({ name, isNew }) {
    try {
      if (isNew) { const c = celebrate(name); await loadSession(); await c;
        Chat.add("woody", `Добро пожаловать, ${name}! Перед началом общения подпишись на наш Telegram-канал: [Подписаться на Woody AI](https://t.imem.me/woodyaiapp). После подписки можешь сразу писать мне — я уже здесь.`);
      } else await loadSession();
      Face.mount($("empty-face")); Face.setEmotion("happy"); setTimeout(() => Face.setEmotion("neutral"), 1800);
    } catch (e) { console.error("[Woody auth]", e); Auth.show(); Auth.error("Не удалось открыть аккаунт. Попробуй ещё раз."); }
  }

  async function logout(callApi) {
    voiceOn = false; Live.stop(); Voice.stopConversation(); Voice.stopSpeaking(); stopCamera(); Chat.abort();
    WoodyCode.close(); WoodyCode.reset(); Broadcast.stop(); Wake.stop(); window.__plan = "free";
    if (callApi) { try { await api("/auth/logout", { method: "POST" }); } catch (_) { /* — */ } }
    if (typeof stopNotifications === "function") stopNotifications();
    if (typeof Jarvis !== "undefined") Jarvis.stop();
    Api.clearSession(); closeSidebar(); $("settings").classList.remove("on");
    $("app").classList.remove("active"); Chat.newChat(); History.reset(); Groups.reset(); Photos.clear();
    setTimeout(() => Auth.show(), 200);
  }

  // ---------------------------------------------------------------- запуск
  async function boot() {
    Auth.init(); Auth.onDone = onAuthDone;
    const finishBoot = () => Splash.finish();
    if (!(await connect())) { finishBoot(); Auth.show(); Auth.error("Не удалось подключиться к Woody. Проверь интернет и попробуй ещё раз."); return; }
    const join = location.pathname.match(/^\/join\/([^/]+)\/?$/);
    if (join) { finishBoot(); const ok = await Transfer.join(decodeURIComponent(join[1]), Auth.intro); if (ok) { await sleep(600); location.replace("/"); } return; }
    if (Api.hasSession()) {
      try { await loadSession(); finishBoot(); return; }
      catch (e) { console.error("[Woody boot]", e); Api.clearSession(); }
    }
    finishBoot(); Auth.show();
  }

  // ---------------------------------------------------------------- настройки
  const sheet = $("settings"), body = $("settings-body");
  function openSettings() { setPage = null; sheet.classList.add("on"); renderSettings(); }
  $("settings-close").onclick = () => { sheet.classList.remove("on"); setPage = null; };
  $("settings-back").onclick = () => { setPage = null; renderSettings(); };

  const h = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); for (const k of kids) el.append(k); return el; };
  const section = (t) => h("h3", { textContent: t });
  const note = (t) => h("p", { className: "note", textContent: t });
  const save = async (patch) => { settings = { ...settings, ...(await api("/settings", { method: "PUT", body: JSON.stringify(patch) })) }; };

  function toggleRow(label, key, after) {
    const cb = h("input", { type: "checkbox", checked: !!settings[key] });
    cb.onchange = async () => {
      try { await save({ [key]: cb.checked }); if (after) after(cb.checked); }
      catch (e) { cb.checked = !cb.checked; Chat.add("woody", e.userMessage || "Не удалось сохранить настройку.", true); }
    };
    return h("div", { className: "row" }, h("span", { textContent: label }), h("label", { className: "sw" }, cb, h("i")));
  }
  const statusRow = (label, on) => h("div", { className: "row" }, h("span", {}, h("span", { className: "dot" + (on ? " on" : "") }), label), h("span", { textContent: on ? "ВКЛ" : "ВЫКЛ" }));


  const ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    voice: '<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    device: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
    spark: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.7l6.8-4.4M8.6 13.3l6.8 4.4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21.7l8.8-8.7a5.2 5.2 0 0 0 0-7.4z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    telegram: '<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/>',
    star: '<path d="M12 3l2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8L6.7 19.6l1-6L3.3 9.4l6-.9z"/>',
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  let setPage = null;   // открытый раздел настроек (null — список разделов)

  async function renderSettings() {
    body.innerHTML = "";
    const title = $("settings-title"), backBtn = $("settings-back");
    try {
      const [perms, status, mem, usage] = await Promise.all([
        api("/permissions"),
        api("/status"),
        api("/memory"),
        api("/usage").catch(() => ({ plan: "free", used: 0, remaining: 200000 })),
      ]);
      settings = { ...settings, ...status.settings };
      const plan = usage.plan || "free";

      const pAccount = () => {
      
      const nameIn = h("input", { type: "text", value: user.name, maxLength: 50 });
      nameIn.onchange = async () => {
        const v = nameIn.value.trim(); if (!v) { nameIn.value = user.name; return; }
        try { const r = await api("/user", { method: "PUT", body: JSON.stringify({ name: v }) }); user.name = r.name; $("side-name").textContent = r.name; $("empty-title").textContent = `Чем помочь, ${r.name}?`; } catch (_) { nameIn.value = user.name; }
      };
      body.append(h("div", { className: "row" }, h("span", { textContent: "Имя" }), nameIn));
      if (user.email) body.append(h("div", { className: "row" }, h("span", { textContent: "Почта" }), h("small", { textContent: user.email })));
      body.append(h("div", { className: "row" }, h("span", { textContent: "Тариф" }), h("b", { textContent: plan.toUpperCase() })));
      const left = usage.remaining == null ? "∞" : String(usage.remaining);
      body.append(h("div", { className: "row" }, h("span", { textContent: "Запросы" }), h("small", { textContent: `${usage.used || 0} / ${usage.limit == null ? "∞" : usage.limit} (осталось ${left})` })));

      body.append(section("Привязка Telegram"));
      const tgStatus = h("p", { className:"note", textContent:"Проверяем привязку…" });
      const tgBtn = h("button", { className:"btn3d wide", textContent:"Привязать Telegram" });
      tgBtn.onclick = async () => { tgBtn.disabled=true; try { const r=await api("/telegram/link",{method:"POST"}); if(r.linked){tgStatus.textContent="Telegram уже привязан.";} else { window.open(r.url,"_blank","noopener"); tgStatus.textContent="Нажми Start в боте. После подтверждения привязка появится здесь."; const check=async()=>{const st=await api("/telegram/link");if(st.linked){tgStatus.textContent="Telegram привязан: @"+(st.username||"");tgBtn.textContent="Привязан";tgBtn.disabled=true;return;}setTimeout(check,3000);};setTimeout(check,2500);} } catch(e){tgStatus.textContent=e.userMessage||e.message||"Не удалось создать ссылку.";tgBtn.disabled=false;} };
      body.append(tgStatus,tgBtn);
      api("/telegram/link").then(st=>{if(st.linked){tgStatus.textContent="Telegram привязан: @"+(st.username||"");tgBtn.textContent="Привязан";tgBtn.disabled=true;}else tgStatus.textContent="Telegram не привязан.";}).catch(()=>{tgStatus.textContent="Telegram-бот пока не настроен.";});
      };
      const pVoice = () => {
      // --- Голос
      body.append(section("Голос"));
      body.append(toggleRow("Отвечать голосом", "voice_replies", (on) => Voice.setVoiceReplies(on)));
      if (Wake.supported) {
        const wk = h("input", { type: "checkbox", checked: Wake.enabled() });
        wk.onchange = () => Wake.set(wk.checked);
        body.append(h("div", { className: "row" }, h("span", { textContent: "Слушать всегда: «Вуди, …»" }), h("label", { className: "sw" }, wk, h("i"))));
        body.append(note("Как Siri: скажи «Вуди, открой Инстаграм» или «Вуди, который час» — микрофон ждёт имя и выполняет команду. Работает, пока приложение открыто на экране; браузер не даёт слушать в фоне и при выключенном экране."));
      }
      if (window.__liveOK) body.append(toggleRow("Живой голос OpenAI (Live)", "live_voice"), note("Разговор в голосовом режиме идёт напрямую с OpenAI Live по WebRTC: быстрее и естественнее. Если не запустится, включится обычный режим."));
      const eng = h("input", { type: "checkbox", checked: settings.voice_engine !== "natural" });
      const vsel = h("select");
      const vrow = h("div", { className: "row" }, h("span", { textContent: "Тембр" }), vsel);
      const syncVoiceRow = () => vrow.classList.toggle("hidden", eng.checked);
      eng.onchange = async () => {
        try { await save({ voice_engine: eng.checked ? "browser" : "natural" }); Voice.configure(settings); syncVoiceRow(); }
        catch (e) { eng.checked = !eng.checked; }
      };
      body.append(h("div", { className: "row" }, h("span", { textContent: "Голос браузера" }), h("label", { className: "sw" }, eng, h("i"))));
      for (const [v, l] of [["coral", "Коралл"], ["nova", "Нова"], ["shimmer", "Шиммер"], ["sage", "Сейдж"], ["alloy", "Эллой"], ["ash", "Эш"], ["echo", "Эхо"], ["onyx", "Оникс"]])
        vsel.append(h("option", { value: v, textContent: l, selected: settings.voice_name === v }));
      vsel.onchange = async () => { await save({ voice_name: vsel.value }); Voice.configure(settings); };
      body.append(vrow); syncVoiceRow();

      };
      const pDevices = () => {
      // --- Устройства
      body.append(section("Устройства"));
      body.append(toggleRow("Камера", "camera_enabled"));
      body.append(toggleRow("Микрофон", "microphone_enabled"));
      body.append(toggleRow("Жесты рук", "hand_tracking_enabled"));
      body.append(statusRow("Камера сейчас", HandTracker.active));
      body.append(statusRow("Микрофон сейчас", Voice.active && !micMuted));

      // --- Разрешения (компактно)
      body.append(section("Разрешения"));
      for (const p of perms) {
        const sel = h("select");
        for (const [v, l] of [["", "Спрашивать"], ["ALLOW_ALWAYS", "Да"], ["DENY", "Нет"]])
          sel.append(h("option", { value: v, textContent: l, selected: (p.decision || "") === v }));
        sel.onchange = async () => { if (sel.value) await api("/permissions", { method: "POST", body: JSON.stringify({ action: p.action, decision: sel.value }) }); else await api(`/permissions/${p.action}`, { method: "DELETE" }); };
        body.append(h("div", { className: "row" }, h("span", { textContent: p.label }), sel));
      }

      };
      const pModels = () => {
      // --- ИИ-модели: включить / выключить каждую
      body.append(section("ИИ-модели"));
      body.append(note("Включай и выключай модели как хочешь. Работают только включённые. Если включена одна — отвечает она. Если включено несколько и стоит «Собирать общий ответ» — отвечают все сразу, а Woody собирает из них один самый точный ответ. Если выключить все — Woody отвечает только из собственной памяти, тем, что уже знает."));
      const holder = h("div"); body.append(holder);
      (async () => {
        try {
          const info = await api("/models");
          if (!info.models.length) { holder.append(note("На сервере пока не подключено ни одной модели.")); return; }
          const rows = [];
          const saveModels = async () => {
            const off = rows.filter((r) => !r.cb.checked).map((r) => r.name).join(",");
            try { await save({ disabled_models: off }); statusLine(); }
            catch (e) { Chat.add("woody", e.userMessage || "Не удалось сохранить.", true); }
          };
          const line = h("p", { className: "note" });
          const statusLine = () => {
            const on = rows.filter((r) => r.cb.checked).length;
            line.textContent = on === 0 ? "Все модели выключены — Woody отвечает из своей памяти." : on === 1 ? "Работает одна модель." : `Включено моделей: ${on}.`;
          };
          for (const m of info.models) {
            const cb = h("input", { type: "checkbox", checked: m.enabled });
            cb.onchange = saveModels;
            rows.push({ name: m.name, cb });
            holder.append(h("div", { className: "row" }, h("span", { textContent: m.name }), h("label", { className: "sw" }, cb, h("i"))));
          }
          holder.append(line, toggleRow("Собирать общий ответ из всех включённых", "ai_combine"));
          statusLine();
        } catch (e) { holder.append(note("Не удалось загрузить список моделей.")); }
      })();
      };
      const pMemory = () => {
      // --- Память и мозг
      body.append(section("Память"));
      body.append(toggleRow("Запоминать разговоры", "memory_enabled"));
      body.append(toggleRow("Учиться на вопросах", "learn_from_chats"));
      const br = status.brain || {};
      body.append(note(`Фактов о тебе: ${mem.length}`));
      body.append(note(`Знаний в мозге Woody: ${br.total || 0} · выучено самообучением: ${br.self_taught || 0} · из ответов ИИ: ${br.from_ai || 0}`));
      const learnBtn = h("button", { textContent: Learn.active ? "Остановить самообучение" : "Начать самообучение", className: "btn3d wide" });
      learnBtn.onclick = async () => { if (Learn.active) await Learn.stop(); else { try { const st = await Api.request("/learn/start", { method: "POST" }); if (st.active) { Learn.begin(); Chat.add("woody", "Начинаю самообучение. Скажи «хватит обучения», когда захочешь остановить."); } else Chat.add("woody", st.reason === "no_key" ? "Самообучение пока недоступно: на сервере не подключён AI-ключ." : "Не удалось запустить самообучение.", true); } catch (e) { Chat.add("woody", e.userMessage || "Не удалось начать обучение.", true); } } renderSettings(); };
      body.append(learnBtn, note("Можно также написать в чате: «начинай само обучение» или «хватит обучения»."));
      const clr = h("button", { textContent: "Очистить память и историю", className: "btn3d wide" });
      clr.onclick = async () => {
        const ok = await Permissions.choose("Удалить память и историю?", [["Да", true, "danger"], ["Отмена", false]]);
        if (ok) { await api("/memory", { method: "DELETE" }); Chat.newChat(); History.reset(); renderSettings(); }
      };
      body.append(clr);

      };
      const pJarvis = () => {
      body.append(section("Тема оформления"));
      const themeRow = h("div", { className: "row currency-row" });
      for (const [k, l] of [["dark", "Тёмная"], ["neon", "Неон"], ["light", "Светлая"]]) {
        const b = h("button", { type: "button", className: "btn3d mini" + ((document.documentElement.dataset.theme || "dark") === k ? " primary" : ""), textContent: l });
        b.onclick = () => { Jarvis.setTheme(k); renderSettings(); };
        themeRow.append(b);
      }
      body.append(themeRow);

      body.append(section("Сводка дня"));
      const cityIn = h("input", { type: "text", maxLength: 60, placeholder: "Твой город", value: lsGet("woody_city") || "" });
      cityIn.onchange = () => lsSet("woody_city", cityIn.value.trim());
      body.append(h("div", { className: "row" }, h("span", { textContent: "Город" }), cityIn));
      const brief = h("button", { type: "button", className: "btn3d wide primary", innerHTML: ic("sun") + "<span>Показать сводку сейчас</span>" });
      brief.onclick = () => { lsSet("woody_city", cityIn.value.trim()); sheet.classList.remove("on"); setPage = null; Jarvis.briefing(); };
      body.append(brief, note("Погода, задачи на сегодня и главные новости одним сообщением."));

      body.append(section("Быстрые команды"));
      body.append(note("Кнопки под приветствием в чате. Нажатие отправляет текст Woody."));
      const quickBox = h("div", { className: "quick-list" });
      const drawQuick = () => {
        quickBox.innerHTML = "";
        Jarvis.getQuick().forEach((q, i) => {
          const del = h("button", { type: "button", className: "jv-del", title: "Удалить команду", innerHTML: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' });
          del.onclick = () => { const l = Jarvis.getQuick(); l.splice(i, 1); Jarvis.setQuick(l); drawQuick(); };
          quickBox.append(h("div", { className: "quick-item" }, h("span", { textContent: q }), del));
        });
      };
      drawQuick();
      const quickIn = h("input", { type: "text", maxLength: 120, placeholder: "Например: что в моём календаре?" });
      const quickAdd = h("button", { type: "button", className: "btn3d mini primary", textContent: "Добавить" });
      quickAdd.onclick = () => { const v = quickIn.value.trim(); if (!v) return; Jarvis.setQuick([...Jarvis.getQuick(), v]); quickIn.value = ""; drawQuick(); };
      body.append(quickBox, h("div", { className: "row" }, quickIn, quickAdd));

      body.append(section("Уведомления и напоминания"));
      const notifSt = h("p", { className: "note", textContent: !("Notification" in window) ? "Этот браузер не показывает уведомления." : Notification.permission === "granted" ? "Уведомления включены." : Notification.permission === "denied" ? "Уведомления запрещены в браузере. Разреши их в настройках сайта." : "Уведомления выключены." });
      const notifBtn = h("button", { type: "button", className: "btn3d wide", innerHTML: ic("bell") + "<span>Включить уведомления</span>" });
      notifBtn.onclick = async () => { if (!("Notification" in window)) return; try { await Notification.requestPermission(); } catch (_) { /* — */ } renderSettings(); };
      body.append(notifSt, notifBtn);

      body.append(section("Чат"));
      const exp = h("button", { type: "button", className: "btn3d wide", innerHTML: ic("download") + "<span>Скачать текущий чат (.txt)</span>" });
      exp.onclick = async () => {
        if (!Chat.chatId) { exp.querySelector("span").textContent = "Сначала открой чат с сообщениями"; return; }
        try {
          const rows = await api(`/chats/${Chat.chatId}/messages`);
          const txt = rows.map((r) => (r.role === "USER" ? "Я" : "Woody") + ": " + r.text).join("\n\n");
          const url = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
          const aEl = h("a", { href: url, download: "woody-chat.txt" }); document.body.append(aEl); aEl.click(); aEl.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
        } catch (e) { exp.querySelector("span").textContent = e.userMessage || "Не удалось скачать"; }
      };
      body.append(exp);

      body.append(section("Что умеет Jarvis"));
      const caps = h("p", { className: "note", textContent: "Загружаю…" }); body.append(caps);
      api("/jarvis/status").then((st) => {
        const names = { get_weather: "погода", web_search: "поиск в сети", fetch_url: "чтение страниц", calculate: "расчёты", get_datetime: "время", add_task: "задачи и напоминания", list_tasks: "список задач", complete_task: "закрытие задач", remember_fact: "запоминание", recall_facts: "вспоминание", list_files: "файлы", read_file: "чтение файлов", write_file: "запись файлов", generate_image: "рисование", device_action: "действия на устройстве", run_python: "запуск кода" };
        caps.textContent = st.enabled ? "Доступно: " + [...new Set(st.tools.map((t) => names[t] || t))].join(", ") + "." + (st.openai ? "" : " Для рисования нужен ключ OpenAI.") : "Jarvis выключен на сервере (JARVIS_ENABLED=0).";
      }).catch(() => { caps.textContent = "Не удалось получить список."; });
      };
      const pBilling = () => {
      // --- Валюта тарифов
      body.append(section("Валюта тарифов"));
      const currencyRow = h("div", { className: "row currency-row" });
      for (const [code, label] of [["TJS", "Сомони"], ["RUB", "Рубли"], ["USD", "Доллары"]]) {
        const b = h("button", { type: "button", className: "btn3d mini" + ((settings.currency || "TJS") === code ? " primary" : ""), textContent: label });
        b.onclick = async () => { try { await save({ currency: code }); await refreshPlan(); renderSettings(); } catch (e) { Chat.add("woody", e.userMessage || "Не удалось сменить валюту.", true); } };
        currencyRow.append(b);
      }
      body.append(currencyRow, note("Сомони — перевод и ручная проверка; при выборе рублей оплата автоматически проходит через Telegram Stars; доллары — Crypto Bot с автоматическим подтверждением."));

      body.append(section("Подписка"));
      const goPay = h("button", { className: "btn3d wide primary", textContent: "Перейти на платный тариф" });
      goPay.onclick = () => openPlansModal();
      body.append(goPay);
      if (plan === "pro" || plan === "ultra") {
        const per = usage.period === "year" ? "на год — безлимит" : "на месяц";
        body.append(note(`Тариф ${plan.toUpperCase()} ${per}. Режимы — кнопка рядом с отправкой в чате.`));
      }
      body.append(note("Оплата: сомони/рубли подтверждаются администратором; USD — через Crypto Bot."));

      };
      const pTransfer = () => {
      body.append(section("Передача Woody"));
      const nfcBtn = h("button", { className: "btn3d wide", textContent: "NFC: передать на другой телефон" });
      nfcBtn.onclick = async () => {
        try {
          Chat.add("woody", "Поднеси второй телефон… Пишу NFC-метку.");
          const url = await Transfer.nfcShare();
          Chat.add("woody", "Готово. На втором телефоне открой ссылку из NFC или сканируй: " + url);
        } catch (e) {
          Chat.add("woody", e.message || "NFC недоступен. Используй QR/ссылку передачи.");
          try { await Transfer.open(); } catch (_) {}
        }
      };
      body.append(nfcBtn);
      body.append(note("Оба телефона с NFC (Android Chrome). Либо обычная ссылка/QR."));

      };
      const pCommunity = () => {
      body.append(section("Наши Telegram-каналы"));
      const channel = h("a", { href: "https://t.imem.me/woodyaiapp", target: "_blank", rel: "noopener", className: "btn3d wide", textContent: "Подписаться на Woody AI" });
      const reviews = h("a", { href: "https://t.imem.me/woodyotzivv", target: "_blank", rel: "noopener", className: "btn3d wide", textContent: "Канал отзывов пользователей" });
      body.append(channel, reviews);

      body.append(section("Реферальная программа"));
      const refBtn = h("button", { className: "btn3d wide primary", textContent: "Получить Pro и Ultra бесплатно" });
      const refInfo = h("div", { className: "note" });
      const loadRef = async () => { try { const r = await api("/referrals"); refInfo.textContent = r.accepted ? `Приглашено: ${r.count}. Код: ${r.code}. Ссылка: ${r.link}` : "Ссылка и код будут созданы после принятия условий программы."; if (r.accepted && r.link) { const cp = h("button", { className: "btn3d mini", textContent: "Копировать ссылку" }); cp.onclick = async () => { await navigator.clipboard.writeText(r.link); cp.textContent = "Скопировано"; }; refInfo.append(cp); } } catch (e) { refInfo.textContent = e.userMessage || "Не удалось загрузить реферальную ссылку."; } };
      refBtn.onclick = async () => {
        const modal = $("modal"), txt = $("modal-text"), actions = $("modal-actions");
        txt.textContent = "Условия реферальной программы: 10 приглашённых пользователей — Pro на 7 дней; 20 — Pro на 30 дней; 30 — Ultra на 14 дней. Засчитываются только новые аккаунты, зарегистрированные по твоей ссылке или коду. Повторные аккаунты и собственные регистрации не засчитываются.";
        actions.innerHTML = "";
        const label = h("label", { className: "row" }); const check = h("input", { type: "checkbox" }); label.append(check, h("span", { textContent: "Я прочитал(а) и согласен(на) с условиями" }));
        const cancel = h("button", { type: "button", className: "btn3d", textContent: "Отмена" });
        const accept = h("button", { type: "button", className: "btn3d primary", textContent: "Создать ссылку", disabled: true });
        check.onchange = () => { accept.disabled = !check.checked; };
        cancel.onclick = () => modal.classList.add("hidden");
        accept.onclick = async () => { accept.disabled = true; try { await api("/referrals/accept", { method: "POST", body: JSON.stringify({ accepted: true }) }); modal.classList.add("hidden"); await loadRef(); refBtn.textContent = "Реферальная ссылка создана"; } catch (e) { refInfo.textContent = e.userMessage || "Не удалось включить реферальную программу."; accept.disabled = false; } };
        actions.append(label, cancel, accept); modal.classList.remove("hidden");
      };
      body.append(refBtn, refInfo); loadRef();

      body.append(section("Обратная связь"));
      const wishBtn = h("button", { className: "btn3d wide", innerHTML: ic("idea") + "<span>Пожелание по улучшению</span>" });
      wishBtn.onclick = () => { $("wish-ta").value = ""; $("wish-err").textContent = ""; $("wish-modal").classList.remove("hidden"); };
      const donBtn = h("button", { className: "btn3d wide", innerHTML: ic("heart") + "<span>Пожертвовать на развитие</span>" });
      donBtn.onclick = openDonate;
      body.append(wishBtn, donBtn);
      };

      const pReview = () => {
        body.append(section("Оценить Woody"));
        body.append(note("Выбери звёзды, напиши причину и нажми «Опубликовать»: отзыв сразу уйдёт в наш Telegram-канал."));
        body.append(Review.form());
      };
      const SECTIONS = [
        { id: "account", icon: "user", title: "Аккаунт", desc: "Имя, почта, тариф, привязка Telegram", build: pAccount },
        { id: "jarvis", icon: "spark", title: "Jarvis и оформление", desc: "Тема, сводка дня, уведомления, экспорт чата", build: pJarvis },
        { id: "voice", icon: "voice", title: "Голос", desc: "Озвучка ответов и тембр", build: pVoice },
        { id: "devices", icon: "device", title: "Камера, микрофон и разрешения", desc: "Что Woody может делать на устройстве", build: pDevices },
        { id: "models", icon: "spark", title: "ИИ-модели", desc: "Включить или выключить каждую модель", build: pModels },
        { id: "memory", icon: "brain", title: "Память и обучение", desc: "Что помнит Woody и как учится", build: pMemory },
        { id: "billing", icon: "card", title: "Тарифы и оплата", desc: "Подписка и валюта", build: pBilling },
        { id: "transfer", icon: "share", title: "Передать Woody", desc: "QR, ссылка и NFC", build: pTransfer },
        { id: "review", icon: "star", title: "Оценить Woody", desc: "Поставь звёзды и напиши отзыв", build: pReview },
        { id: "community", icon: "people", title: "Сообщество и помощь", desc: "Каналы, бонусы за друзей, пожелания", build: pCommunity },
      ];
      const cur = SECTIONS.find((x) => x.id === setPage);
      if (!cur) {
        setPage = null; title.textContent = "Настройки"; backBtn.classList.add("hidden");
        for (const sec of SECTIONS) {
          const b = h("button", { type: "button", className: "set-item", innerHTML: `<span class="set-ic">${ic(sec.icon)}</span><span class="set-tx"><b>${sec.title}</b><small>${sec.desc}</small></span><span class="set-go">${ic("chevron")}</span>` });
          b.onclick = () => { setPage = sec.id; renderSettings(); };
          body.append(b);
        }
        return;
      }
      title.textContent = cur.title; backBtn.classList.remove("hidden");
      cur.build();
    } catch (e) {
      console.error("[Woody settings]", e);
      body.append(note("Не удалось загрузить настройки."));
    }
  }

  // ---- тарифы / оплата UI
  let payPlan = "pro", payPeriod = "month", payReceipt = "";
  const PRICE = { pro: { month: "9.99", year: "29.99" }, ultra: { month: "19.99", year: "39.99" } };
  function setPeriod(per) {
    payPeriod = per;
    document.querySelectorAll(".period-switch .per").forEach((b) => b.classList.toggle("active", b.dataset.period === per));
    for (const k of ["pro", "ultra"]) {
      $("price-" + k).textContent = PRICE[k][per];
      const cur = (window.__planData && window.__planData.currency) || settings.currency || "TJS";
      const unit = { TJS: "сомони", RUB: "руб.", USD: "$" }[cur] || cur;
      $("unit-" + k).textContent = per === "year" ? `${unit} / год` : `${unit} / мес`;
    }
    $("plans-note").textContent = per === "year" ? "На год — безлимит запросов." : "Месячные тарифы с лимитом. Закончился — через 2 часа счётчик обнулится.";
    const d = window.__planData; if (d) fillFeats(d, per);
  }
  function fillFeats(data, per) {
    for (const key of ["pro", "ultra"]) {
      const ul = $("plan-" + key + "-feats"); ul.innerHTML = "";
      let feats = (data.plans[key].features || []);
      if (per === "year") feats = feats.filter((f) => !/в месяц/.test(f)); else feats = feats.filter((f) => f !== "На год — безлимит");
      if (per === "year") feats.unshift("Безлимит запросов");
      feats.slice(0, 6).forEach((f) => { const li = document.createElement("li"); li.textContent = f; ul.append(li); });
    }
  }

  /** Сжимает фото чека до ~JPEG 0.72 / max 1280px — иначе телефонный скрин не проходит лимит API. */
  function compressImage(file, maxSide = 1280, quality = 0.72) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Нужно изображение (JPG/PNG/WEBP)"));
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (!w || !h) { reject(new Error("Не удалось прочитать фото")); return; }
        const scale = Math.min(1, maxSide / Math.max(w, h));
        w = Math.round(w * scale); h = Math.round(h * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        let data = canvas.toDataURL("image/jpeg", quality);
        // если всё ещё огромный — сильнее жмём
        if (data.length > 900_000) data = canvas.toDataURL("image/jpeg", 0.55);
        if (data.length > 1_200_000) data = canvas.toDataURL("image/jpeg", 0.4);
        resolve(data);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Не удалось открыть файл")); };
      img.src = url;
    });
  }

  async function openPlansModal() {
    const modal = $("plans-modal");
    try {
      const data = await api("/plans");
      window.__planData = data; window.__payInfo = data.payment || {};
      if (data.prices) Object.assign(PRICE, data.prices);
    } catch (_) { /* оставляем значения по умолчанию */ }
    if (!window.__planData) { $("plan-pro-feats").innerHTML = "<li>600 000 запросов в месяц</li><li>Режимы</li>"; $("plan-ultra-feats").innerHTML = "<li>1 000 000 запросов в месяц</li><li>Woody Code</li>"; }
    setPeriod("month");
    modal.classList.remove("hidden");
  }
  document.querySelectorAll(".period-switch .per").forEach((b) => { b.onclick = () => setPeriod(b.dataset.period); });
  $("plans-close").onclick = () => $("plans-modal").classList.add("hidden");
  document.querySelectorAll(".plan-buy").forEach((btn) => {
    btn.onclick = () => {
      payPlan = btn.dataset.plan || "pro";
      $("plans-modal").classList.add("hidden");
      openPayModal(payPlan);
    };
  });

  function openPayModal(plan) {
    payPlan = plan;
    payReceipt = "";
    $("pay-title").textContent = plan === "ultra" ? "Оплата Ultra" : "Оплата Pro";
    const currency = (window.__planData && window.__planData.currency) || settings.currency || "TJS";
    const symbols = { TJS: "сомони", RUB: "₽", USD: "$" };
    const prices = window.__planData && window.__planData.prices ? window.__planData.prices : PRICE;
    $("pay-amount").textContent = `${prices[plan][payPeriod]} ${symbols[currency] || currency} / ${payPeriod === "year" ? "год" : "месяц"}`;
    const info = window.__payInfo || {};
    $("pay-req").textContent = currency === "USD" ? "Оплата будет создана через Crypto Bot. После успешной оплаты тариф включится автоматически." : currency === "RUB" ? "Оплата пройдёт автоматически через Telegram Stars. Откроется счёт Telegram; после успешной оплаты Pro включится автоматически." : [info.holder, info.requisites].filter(Boolean).join("\n") || "Реквизиты появятся после настройки PAYMENT_REQUISITES на сервере.";
    $("pay-preview").classList.add("hidden");
    $("pay-preview").innerHTML = "";
    $("pay-err").textContent = "";
    $("pay-send").disabled = false;
    $("pay-pick").classList.toggle("hidden", currency === "USD" || currency === "RUB");
    const paySteps = $("pay-modal").querySelector(".modal-box > .note");
    if (paySteps) paySteps.textContent = currency === "USD" ? "Нажми «Перейти к оплате» — откроется счёт Crypto Bot. После оплаты тариф активируется автоматически." : currency === "RUB" ? "Нажми «Оплатить в Telegram Stars». Telegram подтвердит платёж, и тариф включится автоматически." : "1) Переведи сумму 2) Загрузи скрин чека 3) Отправь заявку — админ проверит";
    $("pay-send").textContent = currency === "USD" || currency === "RUB" ? "Оплатить" : "Отправить чек на проверку";
    $("pay-modal").classList.remove("hidden");
  }
  $("pay-cancel").onclick = () => $("pay-modal").classList.add("hidden");
  $("pay-pick").onclick = () => $("pay-file").click();
  $("pay-file").onchange = async () => {
    const f = $("pay-file").files && $("pay-file").files[0];
    if (!f) return;
    $("pay-err").textContent = "Сжимаю фото…";
    $("pay-send").disabled = true;
    try {
      payReceipt = await compressImage(f);
      $("pay-preview").classList.remove("hidden");
      $("pay-preview").innerHTML = "";
      const img = document.createElement("img"); img.src = payReceipt; $("pay-preview").append(img);
      $("pay-err").textContent = "";
      $("pay-send").disabled = false;
    } catch (e) {
      payReceipt = "";
      $("pay-err").textContent = e.message || "Не удалось загрузить фото";
      $("pay-send").disabled = true;
    }
  };
  $("pay-send").onclick = async () => {
    $("pay-err").textContent = "";
    const currency = (window.__planData && window.__planData.currency) || settings.currency || "TJS";
    if (currency !== "USD" && currency !== "RUB" && (!payReceipt || !payReceipt.startsWith("data:image"))) {
      $("pay-err").textContent = "Сначала загрузи скрин чека";
      return;
    }
    $("pay-send").disabled = true;
    $("pay-err").textContent = "Отправляю заявку…";
    try {
      const res = await api("/payments", { method: "POST", body: JSON.stringify({ plan: payPlan, period: payPeriod, receipt: payReceipt, currency, method: currency === "USD" ? "crypto" : currency === "RUB" ? "telegram_stars" : "manual" }) });
      $("pay-modal").classList.add("hidden");
      $("pay-err").textContent = "";
      Chat.add("woody", res.message || "Заявка отправлена. Админ проверит оплату.");
      if (res.url) location.assign(res.url);
      else if (res.telegram_url) location.assign(res.telegram_url);
    } catch (e) {
      console.error("[Woody pay]", e);
      $("pay-err").textContent = e.userMessage || e.message || "Не удалось отправить чек";
      $("pay-send").disabled = false;
    }
  };

  // ---- пожелания
  $("wish-cancel").onclick = () => $("wish-modal").classList.add("hidden");
  $("wish-send").onclick = async () => {
    const t = $("wish-ta").value.trim();
    if (t.length < 5) { $("wish-err").textContent = "Напиши хотя бы пару слов."; return; }
    $("wish-send").disabled = true; $("wish-err").textContent = "";
    try {
      const r = await api("/feedback", { method: "POST", body: JSON.stringify({ text: t }) });
      $("wish-modal").classList.add("hidden"); sheet.classList.remove("on");
      Chat.add("woody", r.message || "Спасибо! Пожелание отправлено.");
    } catch (e) { $("wish-err").textContent = e.userMessage || "Не удалось отправить"; }
    $("wish-send").disabled = false;
  };

  // ---- пожертвования (та же схема, что оплата: реквизиты → чек → админу в Telegram)
  let donReceipt = "";
  async function openDonate() {
    try { const d = await api("/plans"); window.__payInfo = d.payment || {}; } catch (_) { /* — */ }
    const info = window.__payInfo || {};
    $("don-req").textContent = [info.holder, info.requisites].filter(Boolean).join("\n") || "Реквизиты появятся после настройки PAYMENT_REQUISITES на сервере.";
    donReceipt = ""; $("don-amount").value = ""; $("don-note").value = ""; $("don-err").textContent = "";
    $("don-preview").classList.add("hidden"); $("don-preview").innerHTML = ""; $("don-send").disabled = true;
    $("donate-modal").classList.remove("hidden");
  }
  const donCheck = () => { $("don-send").disabled = !(donReceipt && parseFloat(($("don-amount").value || "").replace(",", ".")) > 0); };
  $("don-amount").oninput = donCheck;
  $("don-cancel").onclick = () => $("donate-modal").classList.add("hidden");
  $("don-pick").onclick = () => $("don-file").click();
  $("don-file").onchange = async () => {
    const f = $("don-file").files && $("don-file").files[0];
    if (!f) return;
    $("don-err").textContent = "Сжимаю фото…";
    try {
      donReceipt = await compressImage(f);
      $("don-preview").classList.remove("hidden");
      $("don-preview").innerHTML = "";
      const img = document.createElement("img"); img.src = donReceipt; $("don-preview").append(img);
      $("don-err").textContent = "";
      donCheck();
    } catch (e) {
      donReceipt = "";
      $("don-err").textContent = e.message || "Ошибка фото";
      donCheck();
    }
  };
  $("don-send").onclick = async () => {
    $("don-err").textContent = "";
    if (!donReceipt || !donReceipt.startsWith("data:image")) {
      $("don-err").textContent = "Загрузи скрин перевода";
      return;
    }
    $("don-send").disabled = true;
    $("don-err").textContent = "Отправляю…";
    try {
      const r = await api("/donations", { method: "POST", body: JSON.stringify({ amount: $("don-amount").value, note: $("don-note").value, receipt: donReceipt }) });
      $("donate-modal").classList.add("hidden"); sheet.classList.remove("on");
      $("don-err").textContent = "";
      Chat.add("woody", r.message || "Спасибо за поддержку!");
    } catch (e) {
      $("don-err").textContent = e.userMessage || e.message || "Не удалось отправить";
      $("don-send").disabled = false;
    }
  };

  // ---- режимы рядом с кнопкой отправки (Pro / Ultra)
  const MODES = [["default", "Обычный"], ["study", "Учёба"], ["code", "Код"], ["write", "Тексты"], ["deal", "Переговоры"], ["agent", "Агент"], ["ghost", "Инкогнито"]];
  function renderModesMenu() {
    const menu = $("modes-menu"); menu.innerHTML = "";
    const cur = localStorage.getItem("woody_pro_mode") || "default";
    const item = (label, active, fn, cls = "") => {
      const b = h("button", { type: "button", className: "mode-item" + (active ? " active" : "") + (cls ? " " + cls : ""), textContent: label });
      b.onclick = () => { menu.classList.add("hidden"); fn(); }; menu.append(b);
    };
    MODES.forEach(([id, label]) => item(label, cur === id, () => {
      localStorage.setItem("woody_pro_mode", id); renderModesMenu();
      $("btn-modes").classList.toggle("on", id !== "default");
    }));
    item("Свой характер…", false, () => { $("pro-persona-ta").value = localStorage.getItem("woody_pro_persona") || ""; $("pro-modes-modal").classList.remove("hidden"); }, "persona");
    $("btn-modes").classList.toggle("on", cur !== "default");
  }
  // Pro: запись диктанта. Микрофон активен только между явными Start/Stop.
  let dictationStream = null, dictationRecorder = null, dictationChunks = [];
  const dictationBtn = $("btn-dictation");
  function syncDictationButton() {
    const paid = !!(window.__planData && ["pro", "ultra"].includes(window.__planData.current || window.__planData.plan));
    const study = (localStorage.getItem("woody_pro_mode") || "default") === "study";
    dictationBtn.classList.toggle("hidden", !(paid && study));
  }
  dictationBtn.onclick = async () => {
    if (dictationRecorder && dictationRecorder.state === "recording") {
      dictationRecorder.stop(); dictationBtn.innerHTML = '<span class="cp-spin"></span>'; dictationBtn.disabled = true; return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error("Запись аудио не поддерживается этим браузером.");
      dictationStream = await navigator.mediaDevices.getUserMedia({audio:true});
      dictationChunks = [];
      const mime = ["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(x => MediaRecorder.isTypeSupported(x));
      dictationRecorder = new MediaRecorder(dictationStream, mime ? {mimeType:mime} : undefined);
      dictationRecorder.ondataavailable = e => { if (e.data && e.data.size) dictationChunks.push(e.data); };
      dictationRecorder.onstop = async () => {
        try {
          const blob = new Blob(dictationChunks, {type:dictationRecorder.mimeType || "audio/webm"});
          if (!blob.size) throw new Error("Запись пустая.");
          const fd = new FormData(); fd.append("file", blob, "dictation.webm");
          const result = await Api.upload("/dictation/transcribe", fd);
          Chat.add("user", "Диктант: " + result.original);
          Chat.add("woody", "Исправленный текст:\n" + result.corrected + (result.changes?.length ? "\n\nИсправления:\n" + result.changes.map(c => `• «${c.before}» → «${c.after}»: ${c.reason}`).join("\n") : "\n\nОшибок для исправления не обнаружено."));
        } catch (err) { Chat.add("woody", err.userMessage || err.message || "Не удалось обработать диктант.", true); }
        finally { dictationStream?.getTracks().forEach(t => t.stop()); dictationStream = null; dictationRecorder = null; dictationBtn.disabled = false; dictationBtn.innerHTML = ICON_MIC; }
      };
      dictationRecorder.start(1000); dictationBtn.innerHTML = ICON_STOP; dictationBtn.title = "Остановить диктант";
    } catch (err) { dictationStream?.getTracks().forEach(t => t.stop()); dictationStream = null; Chat.add("woody", err.message || "Нет доступа к микрофону.", true); }
  };
  const oldRenderModesMenu = renderModesMenu;
  renderModesMenu = function(...args) { oldRenderModesMenu.apply(this,args); syncDictationButton(); };
  syncDictationButton();

  $("btn-modes").onclick = (e) => { e.stopPropagation(); $("modes-menu").classList.toggle("hidden"); };
  document.addEventListener("click", (e) => { if (!e.target.closest("#modes-menu")) $("modes-menu").classList.add("hidden"); });

  // ---- Woody Code
  $("nav-code").onclick = async () => {
    closeSidebar();
    if (window.__plan !== "ultra" && window.__plan !== "pro") { openPlansModal(); return; }
    if (mode === "voice") await exitVoice();
    WoodyCode.open(() => switchMode("chat"));
  };

  $("pro-modes-close").onclick = () => $("pro-modes-modal").classList.add("hidden");
  $("pro-persona-save").onclick = () => {
    localStorage.setItem("woody_pro_persona", $("pro-persona-ta").value.trim());
    Chat.add("woody", "Характер сохранил.");
    $("pro-modes-modal").classList.add("hidden");
  };

  // лимит в чате
  window.__woodyOnLimit = (msg, usage) => {
    const paid = usage && (usage.plan === "pro" || usage.plan === "ultra");
    const row = document.createElement("div");
    row.className = "msg woody limit-msg";
    row.innerHTML = '<div class="bub"><b>' + (paid ? "Лимит на месяц закончился" : "Бесплатный лимит закончился") + '</b><p class="note"></p><button type="button" class="btn3d primary" id="limit-buy">' + (paid ? "Тариф на год — безлимит" : "Купить тариф") + '</button></div>';
    row.querySelector(".note").textContent = msg || "";
    const log = document.querySelector("#chat-log, .chat");
    if (log) { log.append(row); row.querySelector("#limit-buy").onclick = () => openPlansModal(); }
  };

  $("ad-me").innerHTML = Avatars.woody(); $("ad-bubble").innerHTML = Avatars.woody();
  // Woody один на всех: если на другом устройстве началось обучение, здесь он тоже закрывает глазки
  setInterval(() => { if (!document.hidden && $("app").classList.contains("active") && !Learn.active) Learn.resume(); }, 15000);

  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});

  // --- проверка новой версии после деплоя ---
  // Версию, которую пользователь уже установил, помним в localStorage: после одного нажатия «Обновить» окно больше не возвращается.
  const VER_KEY = "woody_applied_ver";
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* приватный режим */ } };
  let memVer = null, updateShown = false;     // memVer — запасной вариант, если localStorage недоступен
  const applied = () => lsGet(VER_KEY) || memVer;
  const markApplied = (v) => { memVer = v; lsSet(VER_KEY, v); };
  const justUpdated = location.search.includes("nocache=");
  if (justUpdated) history.replaceState(null, "", location.pathname + location.hash);
  async function checkUpdate() {
    if (updateShown) return;
    try {
      const r = await fetch("/api/version", { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json(); if (!data || !data.version) return;
      // Первый запуск или сразу после обновления — просто запоминаем версию, ничего не показываем.
      if (!applied() || justUpdated) { markApplied(data.version); return; }
      if (data.version === applied()) return;
      const el = $("update-banner"); if (!el) return;
      updateShown = true; el.classList.add("show");
      $("update-btn").onclick = async () => {
        $("update-btn").disabled = true; $("update-btn").textContent = "Обновляю…";
        markApplied(data.version);   // запоминаем до перезагрузки: баннер больше не вернётся
        try {
          if (navigator.serviceWorker) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((x) => x.unregister())); }
          if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); }
        } catch (_) { /* не критично */ }
        location.replace(location.origin + "/?nocache=" + Date.now());
      };
    } catch (_) { /* нет сети — проверим позже */ }
  }
  setInterval(checkUpdate, 120000);
  setTimeout(checkUpdate, 8000);

  boot();
})();

/* ===== v0.11: плавающие глазки (симуляция always-on помощника) ===== */
(function floatEyes() {
  const el = document.getElementById("float-eyes");
  if (!el || typeof Avatars === "undefined") return;
  el.innerHTML = Avatars.woody("sm");
  el.onclick = () => {
    el.classList.remove("show");
    document.body.classList.remove("float-mode");
    // вернуть в чат
    const chat = document.getElementById("chat-view");
    if (chat) chat.classList.add("active");
  };
  // Когда вкладка скрыта — показать глазки (голосовой режим подразумевается)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      el.classList.add("show");
      document.body.classList.add("float-mode");
    } else {
      // не скрываем сразу — пользователь может хотеть оставить
    }
  });
  // На ПК: при потере фокуса окна тоже
  window.addEventListener("blur", () => {
    if (!document.hidden) {
      setTimeout(() => {
        if (!document.hasFocus()) {
          el.classList.add("show");
          document.body.classList.add("float-mode");
        }
      }, 400);
    }
  });
})();
