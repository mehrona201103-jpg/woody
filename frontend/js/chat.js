/* Чат в стиле ChatGPT: красивое оформление, «Копировать», «Изменить», фото и камера, история чатов.
   Один общий разговор для текста и голоса внутри выбранного чата. */
const Chat = (() => {
  const $ = (id) => document.getElementById(id);
  const log = $("chat"), scroller = $("chat-scroll"), empty = $("empty");
  const topStatus = $("top-status"), voiceStatus = $("status-label");
  let busy = false, controller = null, onBusy = null, chatId = null, onChanged = null, syncTimer = 0, shared = false;
  const IC = {
    speak: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    copy: Rich.COPY,
  };

  function setStatus(text) { topStatus.textContent = text || ""; voiceStatus.textContent = text || "\u00a0"; }
  function toBottom(smooth = true) { requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? "smooth" : "auto" })); }
  function hideEmpty() { empty.classList.add("gone"); }
  const iconBtn = (cls, label, svg, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "act " + cls; b.setAttribute("aria-label", label); b.title = label; b.innerHTML = svg; b.onclick = fn; return b; };

  function add(role, text, error = false, image = null, animate = true, id = null) {
    hideEmpty();
    const row = document.createElement("div");
    row.className = `msg ${role}${error ? " error" : ""}`;
    if (id) row.dataset.id = id;
    if (!animate) row.style.animation = "none";
    if (role === "woody") { const av = document.createElement("div"); av.className = "mini-av"; av.innerHTML = Avatars.woody(); row.appendChild(av); }
    const bub = document.createElement("div"); bub.className = "bub";
    if (image) { const img = document.createElement("img"); img.src = image; img.alt = "Фото"; bub.appendChild(img); }
    if (text) {
      const body = document.createElement("div"); body.className = "rich";
      if (role === "woody" && !error) { body.innerHTML = Rich.render(text); if (animate && typeof Anim !== "undefined") Anim.reveal(body); } else body.textContent = text;
      bub.appendChild(body);
    }
    if (text && !error) {
      const acts = document.createElement("div"); acts.className = "acts";
      const cp = iconBtn("copy", "Скопировать", IC.copy, async () => { Rich.flash(cp, "ok"); await Rich.copyText(text); });
      acts.appendChild(cp);
      if (role === "woody") {
        const sp = iconBtn("speak", "Озвучить", IC.speak, () => {
          if (Voice.speaking) { Voice.stopSpeaking(); sp.classList.remove("on"); sp.innerHTML = IC.speak; return; }
          Voice.unlock(); sp.classList.add("on"); sp.innerHTML = IC.stop;
          Voice.speak(text, { tone: "calm", force: true }).finally(() => { sp.classList.remove("on"); sp.innerHTML = IC.speak; });
        });
        acts.appendChild(sp);
      } else {
        acts.appendChild(iconBtn("edit", "Изменить", IC.edit, () => startEdit(row, text)));
      }
      bub.appendChild(acts);
    }
    row.appendChild(bub); log.appendChild(row); toBottom(animate);
    return row;
  }

  function typing() {
    hideEmpty();
    const row = document.createElement("div"); row.className = "msg woody thinking-row plain";
    const verbs = ["Думаю", "Ищу ответ", "Проверяю", "Формулирую"];
    row.innerHTML = '<div class="tx-think"><span class="tx-star"><i></i></span><span class="tx-text">Думаю</span><span class="tx-sec"></span></div>';
    log.appendChild(row); toBottom();
    const t0 = performance.now(), txt = row.querySelector(".tx-text"), sec = row.querySelector(".tx-sec");
    let i = 0;
    row._thinkTimer = setInterval(() => {
      if (!row.isConnected) return clearInterval(row._thinkTimer);
      const s = Math.floor((performance.now() - t0) / 1000);
      sec.textContent = s >= 3 ? "· " + s + " с" : "";
      const n = Math.min(verbs.length - 1, Math.floor(s / 3));
      if (n !== i) { i = n; txt.textContent = verbs[n]; }
    }, 500);
    return row;
  }

  // ---- изменение отправленного сообщения: Woody отвечает заново на исправленный текст
  function startEdit(row, oldText) {
    if (busy) return;
    const bub = row.querySelector(".bub"), old = bub.innerHTML;
    const ta = document.createElement("textarea"); ta.className = "edit-ta"; ta.value = oldText.replace(/^(?:📷|\[фото\])\s*/i, ""); ta.rows = 2;
    const bar = document.createElement("div"); bar.className = "edit-bar";
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "btn3d mini"; cancel.textContent = "Отмена";
    const ok = document.createElement("button"); ok.type = "button"; ok.className = "btn3d mini primary"; ok.textContent = "Отправить";
    bar.append(cancel, ok); bub.innerHTML = ""; bub.append(ta, bar); row.classList.add("editing");
    ta.focus(); ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 220) + "px";
    cancel.onclick = () => { bub.innerHTML = old; row.classList.remove("editing"); rebind(row, oldText); };
    ok.onclick = async () => {
      const t = ta.value.trim(); if (!t) return;
      try { if (row.dataset.id && chatId) await Api.request(`/chats/${chatId}/truncate`, { method: "POST", body: JSON.stringify({ from_id: +row.dataset.id }) }); }
      catch (e) { console.error("[Woody edit]", e); }
      while (row.nextSibling) row.nextSibling.remove();
      row.remove(); send(t, "text");
    };
  }
  function rebind(row, text) { // после отмены восстанавливаем кнопки (innerHTML потерял обработчики)
    const bub = row.querySelector(".bub"); bub.innerHTML = ""; const body = document.createElement("div"); body.className = "rich"; body.textContent = text; bub.appendChild(body);
    const acts = document.createElement("div"); acts.className = "acts";
    const cp = iconBtn("copy", "Скопировать", IC.copy, async () => { Rich.flash(cp, "ok"); await Rich.copyText(text); });
    acts.append(cp, iconBtn("edit", "Изменить", IC.edit, () => startEdit(row, text))); bub.appendChild(acts);
  }

  /** source: "text" → /api/chat, "voice" → /api/voice. image — фото/снимок камеры (data URL). */
  async function send(text, source = "text", image = null) {
    text = (text || "").trim();
    if (busy || (!text && !image)) return null;
    if (!text) text = "Что на этом фото? Опиши и разбери подробно.";
    busy = true; controller = new AbortController(); if (onBusy) onBusy(true);
    const voice = source === "voice";
    const userRow = add("user", text, false, image);
    const dots = voice ? null : typing();
    Face.setActivity("thinking"); setStatus(voice ? "Думаю…" : image ? "разглядываю…" : "печатает…");
    let result = null;
    try {
      const local = image ? null : await Device.handle(text);   // действия на устройстве — только с разрешения
      if (local) {
        if (dots) dots.remove();
        add("woody", local.reply, false, local.image || null);
        result = { reply: local.reply, tone: "calm" };
        Face.setActivity("idle");
        if (voice) { setStatus("Говорю…"); await Voice.speak(local.reply, { tone: "calm" }); }
      } else {
        const proOn = window.__plan === "pro" || window.__plan === "ultra";
        const payload = { text, source, chat_id: chatId, image, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "") };
        if (proOn) {
          let m = localStorage.getItem("woody_pro_mode") || "default";
          if (m === "woody_code") m = "default";
          payload.pro_mode = m;
          const persona = localStorage.getItem("woody_pro_persona") || "";
          if (persona) payload.pro_persona = persona;
        }
        const data = await Api.request(voice ? "/voice" : "/chat", { method: "POST", body: JSON.stringify(payload), signal: controller.signal });
        if (dots) dots.remove();
        const newChat = !chatId && data.chat_id;
        if (data.chat_id) { chatId = data.chat_id; syncInvite(); }
        if (data.ids && data.ids.USER) userRow.dataset.id = data.ids.USER;
        if (data.error === "limit_exceeded") {
          if (dots) dots.remove();
          if (window.__woodyOnLimit) window.__woodyOnLimit(data.reply, data.usage);
          result = data;
        } else {
        const wrow = add("woody", data.reply, !!data.error, null, true, data.ids && data.ids.WOODY);
        if (typeof Jarvis !== "undefined") Jarvis.decorate(wrow, data);

        Face.applyState({ ...data.state, activity: "idle" });
        result = data;
        }
        if (onChanged) onChanged(newChat);
        if (voice && !data.error) { setStatus("Говорю…"); await Voice.speak(data.reply, { tone: data.tone || "calm" }); }
        if (data.learning === true) Learn.begin();
        if (data.learning === false) Learn.end();
      }
    } catch (e) {
      if (dots) dots.remove();
      if (e.name !== "AbortError" && e.code !== "auth") {
        console.error("[Woody chat]", e);
        add("woody", e.userMessage || "Не удалось подключиться к Woody.", true); Face.setEmotion("confused");
      }
    } finally {
      busy = false; controller = null; Face.setActivity("idle"); setStatus(""); if (onBusy) onBusy(false);
    }
    return result;
  }

  /** Документ (pdf/docx/xlsx/текст): сервер вынимает текст и передаёт Woody на анализ. */
  async function sendFile(file, question) {
    if (busy || !file) return null;
    busy = true; controller = new AbortController(); if (onBusy) onBusy(true);
    add("user", "Файл: " + file.name + (question ? "\n" + question : ""));
    const dots = typing(); Face.setActivity("thinking"); setStatus("читаю файл…");
    let result = null;
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("question", question || "");
      if (chatId) fd.append("chat_id", chatId);
      const data = await Api.upload("/files/analyze", fd, controller.signal);
      dots.remove();
      const newChat = !chatId && data.chat_id; if (data.chat_id) chatId = data.chat_id;
      const wrow = add("woody", data.reply, !!data.error);
      if (typeof Jarvis !== "undefined") Jarvis.decorate(wrow, data);
      Face.applyState({ ...(data.state || {}), activity: "idle" }); result = data;
      if (onChanged) onChanged(newChat);
    } catch (e) {
      dots.remove();
      if (e.name !== "AbortError") { console.error("[Woody file]", e); add("woody", e.userMessage || "Не удалось прочитать файл.", true); }
    } finally { busy = false; controller = null; Face.setActivity("idle"); setStatus(""); if (onBusy) onBusy(false); }
    return result;
  }

  function abort() { if (controller) controller.abort(); }

  function clear() { log.innerHTML = ""; empty.classList.remove("gone"); }
  function newChat() { if (busy) abort(); chatId = null; shared = false; stopSync(); clear(); syncInvite(); }
  function rowFromServer(r, animate = false) {
    const row = add(r.role === "USER" ? "user" : "woody", r.text, false, null, animate, r.id);
    if (r.author && !r.mine) {   // сообщение другого участника общего чата
      row.classList.add("other");
      const who = document.createElement("div"); who.className = "who"; who.textContent = r.author;
      const bub = row.querySelector(".bub"); bub.prepend(who);
      const ed = bub.querySelector(".act.edit"); if (ed) ed.remove();
    }
    return row;
  }
  const maxId = () => { let m = 0; log.querySelectorAll(".msg[data-id]").forEach((r) => { m = Math.max(m, +r.dataset.id || 0); }); return m; };
  function stopSync() { clearInterval(syncTimer); syncTimer = 0; }
  function startSync() {
    stopSync();
    syncTimer = setInterval(async () => {
      if (!chatId || busy || document.hidden) return;
      const cid = chatId;
      try {
        const fresh = await Api.request(`/chats/${cid}/messages?after=${maxId()}`);
        if (cid !== chatId || busy) return;
        let got = false;
        for (const r of fresh) { if (log.querySelector(`.msg[data-id="${r.id}"]`)) continue; rowFromServer(r, true); got = true; }
        if (got) { toBottom(); if (document.hidden && navigator.vibrate) navigator.vibrate(60); }
      } catch (_) { /* связь пропала — в следующий раз */ }
    }, 3000);
  }
  function syncInvite() { const b = $("btn-invite"); if (b) b.classList.toggle("hidden", !chatId); }
  async function invite() {
    if (!chatId) return;
    try {
      const r = await Api.request(`/chats/${chatId}/invite`, { method: "POST" });
      shared = true; startSync();
      if (navigator.share) { try { await navigator.share({ title: "Чат с Woody", text: "Заходи в мой чат с Woody:", url: r.url }); return; } catch (_) { /* отмена */ } }
      await Rich.copyText(r.url);
      add("woody", "Ссылка-приглашение скопирована. Отправь её другу: он откроет её, войдёт в Woody и окажется в этом же чате — вы оба сможете писать Woody.\n\n" + r.url);
    } catch (e) { add("woody", e.userMessage || "Не удалось создать приглашение.", true); }
  }
  async function open(id, isShared = false) {
    if (busy) abort();
    stopSync(); chatId = id; shared = !!isShared; clear(); syncInvite();
    try {
      const rows = await Api.request(`/chats/${id}/messages`);
      for (const r of rows) rowFromServer(r, false);
      toBottom(false);
      if (rows.some((r) => r.author && !r.mine) || shared) startSync();
    } catch (e) { console.error("[Woody chat open]", e); add("woody", "Не удалось открыть этот чат.", true); }
  }

  return { send, sendFile, abort, add, setStatus, clear, newChat, open, toBottom, invite, syncInvite,
           set onBusy(fn) { onBusy = fn; }, set onChanged(fn) { onChanged = fn; },
           get busy() { return busy; }, get chatId() { return chatId; } };
})();
