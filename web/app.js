// Gram Trainer — клиент
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const S = { token: localStorage.getItem("gt_token") || "", me: null, tab: null, orders: [], streets: [], chat: [], chatMode: "all", chatWith: null, chatOpen: false, unread: 0, tel: false, call: null, filter: {}, ordStatus: "work", sel: null, side: true, menu: false };
const I = {
  filter: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h18l-7 9v6l-4 2v-8z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 5v14M5 12h14"/></svg>',
  ref: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3M4 4v4h4M20 20v-4h-4"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
  del: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 7h12l-1 14H7zM9 3h6l1 2h4v2H4V5h4z"/></svg>',
  sum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 4H6l7 8-7 8h12"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h2v2H4zm4 0h12v2H8zM4 11h2v2H4zm4 0h12v2H8zM4 17h2v2H4zm4 0h12v2H8z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 5v-2l-2.2-.4-.6-1.5 1.3-1.8-1.4-1.4-1.8 1.3-1.5-.6L14 3h-2l-.4 2.2-1.5.6-1.8-1.3-1.4 1.4 1.3 1.8-.6 1.5L3 11v2l2.2.4.6 1.5-1.3 1.8 1.4 1.4 1.8-1.3 1.5.6L10 21h2l.4-2.2 1.5-.6 1.8 1.3 1.4-1.4-1.3-1.8.6-1.5z"/></svg>',
  q: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><text x="12" y="17" font-size="14" text-anchor="middle" fill="#000" font-weight="bold">?</text></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l5 3 1-1.7-4-2.3z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12a8 7 0 1 1 3 5.4L4 19l1-3.2A6.7 6.7 0 0 1 4 12z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c.7-3.5 3.3-5 7-5s6.3 1.5 7 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2" stroke="currentColor" stroke-width="2"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor" width="13"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
};
const fmtT = t => t ? new Date(t).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) : "";
const fmtDT = t => t ? new Date(t).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
const fmtDur = s => { s = Math.round(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const fmtPhone = p => { p = String(p || "").replace(/\D/g, ""); return p.length >= 12 ? `+${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 8)} ${p.slice(8, 10)} ${p.slice(10)}` : p; };
const VERD = { ready: "Готов", talk: "Нужна беседа", retrain: "Переобучение", nodata: "Нет данных" };
const verd = st => st.week.offered ? st.verdict : "nodata";

async function api(path, opts = {}) {
  const r = await fetch("/api" + path, { method: opts.method || (opts.body ? "POST" : "GET"), headers: { "content-type": "application/json", authorization: "Bearer " + S.token }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && S.me) { logout(); throw new Error("auth"); }
  if (!r.ok) { toast(d.error || "Ошибка", true); throw new Error(d.error); }
  return d;
}
function toast(text, bad) {
  let w = $(".toasts"); if (!w) { w = document.createElement("div"); w.className = "toasts"; document.body.append(w); }
  const t = document.createElement("div"); t.className = "toast" + (bad ? " bad" : ""); t.textContent = text; w.append(t); setTimeout(() => t.remove(), 5000);
}
function modal(title, body, foot = "", width = 560) {
  closeModal();
  const o = document.createElement("div"); o.className = "ov"; o.id = "ov";
  o.innerHTML = `<div class="modal" style="width:${width}px"><div class="mh">${title}<span class="x" onclick="closeModal()">✕</span></div><div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ""}</div>`;
  o.addEventListener("mousedown", e => { if (e.target === o) closeModal(); });
  document.body.append(o); return o;
}
function closeModal() { $("#ov")?.remove(); }
window.closeModal = closeModal;

// ================= Авторизация =================
function authView(mode = "login") {
  document.getElementById("app").innerHTML = `<div class="auth"><div class="authc">
    <h1>Taxi <span class="logo" style="width:34px;height:34px;font-size:22px">G</span> Admin</h1>
    ${mode === "login" ? `
      <input id="l" placeholder="Логин" autocomplete="username"><input id="p" type="password" placeholder="Пароль" autocomplete="current-password">
      <div class="er" id="er"></div><button class="btn" id="go">Войти</button>
      <div class="lnk" id="sw">Я стажёр — зарегистрироваться</div>` : `
      <input id="last" placeholder="Фамилия"><input id="first" placeholder="Имя"><input id="middle" placeholder="Отчество">
      <input id="ph" placeholder="Номер телефона (+992 ...)" value="+992 "><input id="p" type="password" placeholder="Придумайте пароль">
      <div class="er" id="er"></div><button class="btn" id="go">Зарегистрироваться</button>
      <div class="lnk" id="sw">У меня уже есть логин — войти</div>`}
  </div></div>`;
  $("#sw").onclick = () => authView(mode === "login" ? "reg" : "login");
  const go = async () => {
    $("#er").textContent = "";
    const body = mode === "login" ? { login: $("#l").value, password: $("#p").value } : { last: $("#last").value, first: $("#first").value, middle: $("#middle").value, phone: $("#ph").value, password: $("#p").value };
    const r = await fetch("/api/" + (mode === "login" ? "login" : "register"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    if (!r.ok) return ($("#er").textContent = d.error);
    S.token = d.token; localStorage.setItem("gt_token", d.token);
    if (d.login) { await boot(); modal("Регистрация завершена", `<p>Ваш логин для входа:</p><div style="font-size:24px;font-weight:700;color:var(--blue2);margin:10px 0">${esc(d.login)}</div><p class="mut">Запомните его. При следующем входе введите этот логин и ваш пароль.</p>`, `<button class="btn blue" onclick="closeModal()">Понятно</button>`, 380); }
    else boot();
  };
  $("#go").onclick = go;
  document.querySelectorAll(".authc input").forEach(i => i.onkeydown = e => e.key === "Enter" && go());
}
function logout() { api("/logout").catch(() => {}); S.token = ""; S.me = null; localStorage.removeItem("gt_token"); try { S.ws?.close(); } catch {} location.reload(); }

// ================= Запуск =================
async function boot() {
  if (!S.token) return authView();
  let d; try { d = await api("/me"); } catch { S.token = ""; localStorage.removeItem("gt_token"); return authView(); }
  S.me = d.user; S.meStats = d.stats; S.settings = d.settings; S.ann = d.announcements;
  S.tab = S.tab || "home";
  S.streets = await api("/streets");
  connect(); render(); loadChat();
}
const TABS = {
  trainee: [["orders", "Заказы"], ["journal", "Журнал заказов"], ["breaks", "Очереди на перерыв"], ["schedule", "Мой график"]],
  moderator: [["calls", "Звонки 777"], ["trainees", "Стажёры"], ["records", "Записи"], ["violations", "Нарушения"], ["allorders", "Журнал заказов"]],
  admin: [["dash", "Панель"], ["trainees", "Стажёры"], ["calls", "Звонки 777"], ["records", "Записи"], ["violations", "Нарушения"], ["staff", "Модераторы"], ["queues", "Очереди"], ["streets", "Адреса"], ["allorders", "Журнал заказов"], ["settings", "Настройки"]],
};
function render() {
  const me = S.me, tabs = TABS[me.role];
  const theme = localStorage.getItem("gt_theme") || "dark"; document.documentElement.dataset.theme = theme;
  $("#app").innerHTML = `
  <div class="rail"><div class="logo" data-tab="home">G</div>
    <div class="ri ${S.tab !== "home" && S.tab !== "schedule" ? "on" : ""}" data-tab="${tabs[0][0]}" title="Работа">${I.doc}</div>
    <div class="ri ${S.tab === "schedule" || S.tab === "trainees" ? "on" : ""}" data-tab="${me.role === "trainee" ? "schedule" : "trainees"}" title="${me.role === "trainee" ? "Мой график" : "Стажёры"}">${I.users}</div></div>
  <div class="main">
    <div class="top">${tabs.map(([k, n]) => `<div class="tab ${S.tab === k ? "on" : ""}" data-tab="${k}">${n}</div>`).join("")}<div class="sp"></div>
      <div class="tools"><span style="width:16px;color:#fff" id="thL">${I.sun}</span><div class="toggle ${theme === "dark" ? "on" : ""}" id="theme"></div><span style="width:16px;color:#fff">${I.moon}</span>
      <div class="sq ${S.chatOpen ? "on" : ""}" id="chatBtn" title="Чат">${I.chat.replace("<svg", '<svg width="14"')}${S.unread ? `<span class="badge">${S.unread}</span>` : ""}</div>
      <div class="sq" id="userBtn" style="color:var(--blue2)">${I.user.replace("<svg", '<svg width="14"')}<span class="dot"></span></div>
      <div class="sq" id="sideBtn" style="background:none" title="Телефония">${S.side ? "›" : "‹"}</div></div>
      ${S.menu ? `<div class="menu"><div data-tab="home">Главная</div><div id="chPass">Изменить пароль</div><div id="out">Выход</div></div>` : ""}
    </div>
    <div class="body"><div class="page" id="page"></div>${S.chatOpen ? `<div class="side chat" id="chat"></div>` : ""}${S.side ? `<div class="side" id="phone"></div>` : ""}</div>
  </div>`;
  document.querySelectorAll("[data-tab]").forEach(e => e.onclick = () => { S.tab = e.dataset.tab; S.menu = false; S.sel = null; render(); });
  $("#theme").onclick = () => { localStorage.setItem("gt_theme", theme === "dark" ? "light" : "dark"); render(); };
  $("#chatBtn").onclick = () => { S.chatOpen = !S.chatOpen; S.unread = 0; render(); };
  $("#userBtn").onclick = () => { S.menu = !S.menu; render(); };
  $("#sideBtn").onclick = () => { S.side = !S.side; render(); };
  if (S.menu) { $("#out").onclick = logout; $("#chPass").onclick = () => { S.menu = false; render(); changePass(); }; }
  page(); if (S.chatOpen) renderChat(); if (S.side) renderPhone();
}
function page() {
  const p = $("#page"); if (!p) return;
  const f = { home, orders: () => ordersPage(false), journal: () => ordersPage(true), allorders: () => ordersPage(true, true), breaks: breaksPage, schedule: () => schedulePage(), calls: callsPage, trainees: traineesPage, records: recordsPage, violations: violationsPage, dash: dashPage, staff: staffPage, queues: queuesPage, streets: streetsPage, settings: settingsPage }[S.tab] || home;
  f(p);
}
function changePass() {
  modal("Изменить пароль", `<div class="grid"><div><label>Старый пароль</label><input id="op" type="password"></div><div><label>Новый пароль</label><input id="np" type="password"></div></div>`, `<button class="btn" onclick="closeModal()">Отмена</button><button class="btn blue" id="ok">Сохранить</button>`, 340);
  $("#ok").onclick = async () => { await api("/password", { body: { old: $("#op").value, new: $("#np").value } }); closeModal(); toast("Пароль изменён"); };
}

// ================= WebSocket =================
function connect() {
  if (S.ws && S.ws.readyState < 2) return;
  const ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/ws?token=" + S.token);
  ws.binaryType = "arraybuffer"; S.ws = ws;
  ws.onopen = () => { if (S.me.role === "trainee" && S.tel) wsend({ t: "tel", on: true }); };
  ws.onclose = () => setTimeout(connect, 2000);
  ws.onmessage = e => {
    if (typeof e.data !== "string") return Audio_.play(new Uint8Array(e.data));
    const m = JSON.parse(e.data);
    if (m.t === "toast") toast(m.text, m.bad);
    if (m.t === "orders") { if (["orders", "journal", "allorders"].includes(S.tab)) loadOrders(); }
    if (m.t === "breaks" && S.tab === "breaks") page();
    if (m.t === "presence" && ["trainees", "dash", "calls"].includes(S.tab) && !$("#ov")) debounce(page, 600);
    if (m.t === "liveCalls" && ["calls", "dash"].includes(S.tab)) debounce(page, 300);
    if (m.t === "chat") onChat(m.msg);
    if (m.t === "announce") { toast("📢 " + m.a.text); S.ann.push(m.a); }
    if (m.t === "graduated") { toast("🎉 Вам выдан доступ к рабочей системе! Откройте «Главная»."); boot(); }
    if (m.t === "incoming") { S.call = { id: m.callId, from: m.from, phase: "ring" }; Ring.start(); renderPhone(); if (!S.side) { S.side = true; render(); } notifyIncoming(m.from); }
    if (m.t === "call") {
      S.call = { ...(S.call || {}), id: m.callId, phase: m.phase, op: m.op || S.call?.op, from: m.from || S.call?.from, orders: S.call?.orders || [] };
      if (m.phase === "talk") { Ring.stop(); S.call.start = Date.now(); Audio_.start(); }
      if (m.phase === "ringing") Ring.start(true);
      renderPhone(); if (S.tab === "calls") page();
      if (m.phase === "talk" && S.me.role === "trainee") openOrderModal(null, m.from);
    }
    if (m.t === "callOrder" && S.call) { S.call.orders = [...(S.call.orders || []), m.order]; if (S.tab === "calls") page(); }
    if (m.t === "callEnd") {
      Ring.stop(); Audio_.stop();
      const was = S.call; S.call = null;
      if (m.reason === "missed") toast("Вы пропустили звонок — это снижает вашу оценку", true);
      if (S.me.role !== "trainee") { if (m.reason) toast(m.reason, !m.call?.answered); if (m.call?.answered) S.lastCall = { ...m.call, orders: was?.orders || [] }; if (S.tab === "calls") page(); }
      renderPhone();
    }
    if (m.t === "listenEnd") { Audio_.stop(); S.listening = null; if (S.tab === "calls") page(); }
  };
}
const wsend = m => S.ws?.readyState === 1 && S.ws.send(JSON.stringify(m));
const _deb = {}; function debounce(f, ms) { clearTimeout(_deb[f.name]); _deb[f.name] = setTimeout(f, ms); }
function notifyIncoming(from) { try { if (document.hidden && Notification.permission === "granted") new Notification("Входящий звонок", { body: fmtPhone(from) }); } catch {} }

// ================= Звук: рингтон и голос =================
const Ring = {
  ctx: null, t: null,
  start(back) {
    this.stop(); try { this.ctx = new AudioContext(); } catch { return; }
    const beep = () => {
      const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
      o.frequency.value = back ? 425 : 440; o2.frequency.value = back ? 425 : 480; g.gain.value = back ? 0.05 : 0.12;
      o.connect(g); o2.connect(g); g.connect(c.destination); o.start(); o2.start(); o.stop(c.currentTime + 1); o2.stop(c.currentTime + 1);
    };
    beep(); this.t = setInterval(beep, back ? 4000 : 3000);
  },
  stop() { clearInterval(this.t); try { this.ctx?.close(); } catch {} this.ctx = null; },
};
const Audio_ = {
  ctx: null, stream: null, proc: null, next: [0, 0], muted: false,
  async start(listenOnly) {
    this.stop();
    this.ctx = new AudioContext(); this.next = [0, 0];
    if (listenOnly) return;
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch { toast("Нет доступа к микрофону. Разрешите микрофон в браузере.", true); return; }
    const src = this.ctx.createMediaStreamSource(this.stream);
    const proc = this.ctx.createScriptProcessor(2048, 1, 1); this.proc = proc;
    const ratio = this.ctx.sampleRate / 16000;
    proc.onaudioprocess = e => {
      if (this.muted) return;
      const inp = e.inputBuffer.getChannelData(0), n = Math.floor(inp.length / ratio), out = new Int16Array(n);
      for (let i = 0; i < n; i++) { let s = 0, a = Math.floor(i * ratio), b = Math.floor((i + 1) * ratio); for (let j = a; j < b; j++) s += inp[j]; s /= (b - a) || 1; out[i] = Math.max(-1, Math.min(1, s)) * 32767; }
      if (S.ws?.readyState === 1) S.ws.send(out.buffer);
    };
    const mute = this.ctx.createGain(); mute.gain.value = 0;
    src.connect(proc); proc.connect(mute); mute.connect(this.ctx.destination);
  },
  play(frame) {
    if (!this.ctx) return;
    const side = frame[0], pcm = new Int16Array(frame.buffer.slice(frame.byteOffset + 1, frame.byteOffset + frame.byteLength - ((frame.byteLength - 1) % 2)));
    const buf = this.ctx.createBuffer(1, pcm.length, 16000), ch = buf.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
    const s = this.ctx.createBufferSource(); s.buffer = buf; s.connect(this.ctx.destination);
    const now = this.ctx.currentTime;
    if (this.next[side] < now + 0.03 || this.next[side] > now + 0.6) this.next[side] = now + 0.08;
    s.start(this.next[side]); this.next[side] += buf.duration;
  },
  stop() { try { this.proc?.disconnect(); this.stream?.getTracks().forEach(t => t.stop()); this.ctx?.close(); } catch {} this.ctx = this.stream = this.proc = null; this.muted = false; },
};

// ================= Правая панель: телефония =================
let callTimer;
function renderPhone() {
  const el = $("#phone"); if (!el) return;
  const c = S.call, me = S.me;
  clearInterval(callTimer);
  const head = me.role === "trainee"
    ? `<div class="sidehead">Телефония<div class="toggle ${S.tel ? "on" : ""}" id="telT" style="margin-left:auto"></div></div>`
    : `<div class="sidehead">Телефония <span class="mut" style="font-size:10px">модератор</span></div>`;
  let box = "";
  if (c) {
    if (me.role === "trainee") {
      box = c.phase === "ring"
        ? `<div class="callbox ring"><div class="mut" style="font-size:11px">Входящий звонок</div><div style="font-size:15px;font-weight:600;margin:4px 0 10px">${fmtPhone(c.from)}</div>
           <div class="flex"><button class="btn green sm" id="ans" style="flex:1">Ответить</button><button class="btn sm" id="dec" style="flex:1;background:var(--red)">Отклонить</button></div></div>`
        : `<div class="callbox"><div class="flex"><div class="wave"><i></i><i></i><i></i></div><span class="mut" style="font-size:11px">Разговор</span><b class="ml" id="ctm">0:00</b></div>
           <div style="font-size:14px;font-weight:600;margin:6px 0">${fmtPhone(c.from)}</div>
           <div class="flex"><button class="btn sm" id="mute" style="flex:1">${Audio_.muted ? "Вкл. микр." : "Микрофон"}</button><button class="btn sm" id="hang" style="flex:1;background:var(--red)">Завершить</button></div>
           <button class="btn sm blue" style="width:100%;margin-top:6px" id="newOrd">+ Создать заказ</button></div>`;
    } else {
      box = `<div class="callbox ${c.phase === "ringing" ? "ring" : ""}"><div class="mut" style="font-size:11px">${c.phase === "talk" ? "Разговор с оператором" : "Вызов 777..."}</div>
        <div style="font-weight:600;margin:4px 0">${c.op ? esc(c.op.fio) : "Поиск оператора"}</div>${c.phase === "talk" ? `<div class="flex"><div class="wave"><i></i><i></i><i></i></div><b class="ml" id="ctm">0:00</b></div>` : ""}
        <button class="btn sm" id="hang" style="width:100%;margin-top:8px;background:var(--red)">Положить трубку</button></div>`;
    }
  }
  const pad = me.role !== "trainee" ? `<div class="dial"><input id="num" placeholder="Наберите 777" value="${esc(S.dialNum || "")}" style="text-align:center;font-size:16px;letter-spacing:2px">
    ${[[1, 2, 3], [4, 5, 6], [7, 8, 9], ["*", 0, "#"]].map(r => `<div class="row">${r.map(k => `<div class="k" data-k="${k}">${k}</div>`).join("")}</div>`).join("")}
    <div class="row"><div class="k" id="bs">⌫</div><div class="k g" id="callBtn">${I.phone.replace("<svg", '<svg width="16"')}</div></div>
    <label style="margin-top:6px">Номер «клиента» (необязательно)</label><input id="fromNum" placeholder="случайный" value="${esc(S.fromNum || "")}"></div>` :
    `<div class="dial"><input placeholder="Введите номер" disabled><div class="row"><div class="k">☰</div><div class="k">⠿</div><div class="k g">${I.phone.replace("<svg", '<svg width="14"')}</div><div class="k">${I.clock.replace("<svg", '<svg width="14"')}</div></div>
     <div class="row"><div class="k" id="pauseB" title="Перерыв">❚❚</div></div>
     <div class="mut" style="font-size:11px;padding:4px">${S.tel ? (c ? "" : "✅ Вы на линии. Ожидайте звонка.") : "Включите «Телефонию», чтобы принимать звонки."}</div></div>`;
  el.innerHTML = head + box + pad;
  if (me.role === "trainee") {
    $("#telT").onclick = () => { S.tel = !S.tel; wsend({ t: "tel", on: S.tel }); if (S.tel && Notification?.permission === "default") Notification.requestPermission(); if (S.tel) navigator.mediaDevices?.getUserMedia({ audio: true }).then(s => s.getTracks().forEach(t => t.stop())).catch(() => toast("Разрешите доступ к микрофону", true)); renderPhone(); };
    $("#pauseB") && ($("#pauseB").onclick = () => { S.tab = "breaks"; render(); });
  } else {
    el.querySelectorAll("[data-k]").forEach(k => k.onclick = () => { $("#num").value += k.dataset.k; S.dialNum = $("#num").value; });
    $("#bs").onclick = () => { $("#num").value = $("#num").value.slice(0, -1); S.dialNum = $("#num").value; };
    $("#num").oninput = e => S.dialNum = e.target.value; $("#fromNum").oninput = e => S.fromNum = e.target.value;
    $("#num").onkeydown = e => e.key === "Enter" && $("#callBtn").click();
    $("#callBtn").onclick = () => { if (S.call) return; S.call = { phase: "ringing" }; wsend({ t: "dial", number: $("#num").value, from: $("#fromNum").value }); setTimeout(() => { if (S.call && !S.call.id) { S.call = null; renderPhone(); } }, 1500); renderPhone(); };
  }
  $("#ans") && ($("#ans").onclick = () => { Ring.stop(); wsend({ t: "answer", callId: c.id }); });
  $("#dec") && ($("#dec").onclick = () => { Ring.stop(); wsend({ t: "decline", callId: c.id }); S.call = null; renderPhone(); });
  $("#hang") && ($("#hang").onclick = () => wsend({ t: "hangup", callId: c.id }));
  $("#mute") && ($("#mute").onclick = () => { Audio_.muted = !Audio_.muted; renderPhone(); });
  $("#newOrd") && ($("#newOrd").onclick = () => openOrderModal(null, c.from));
  if (c?.start) { const tick = () => { const e = $("#ctm"); if (e) e.textContent = fmtDur((Date.now() - c.start) / 1000); }; tick(); callTimer = setInterval(tick, 1000); }
}

// ================= Главная =================
async function home(p) {
  const me = S.me;
  let st = S.meStats;
  if (me.role === "trainee") { const d = await api("/me"); st = d.stats; S.me = d.user; }
  p.innerHTML = `<div class="home"><h1 style="font-size:24px;margin:20px 0 40px">Здравствуйте, ${esc(me.first)}!</h1>
    ${me.role === "trainee" ? `
    ${S.me.graduated ? `<div class="box" style="border-color:var(--green);max-width:600px;width:100%;margin-bottom:20px;padding:16px;background:#12a36a18"><div style="font-size:16px;font-weight:700;color:#3ddc97">🎉 Поздравляем! Вы прошли стажировку</div>
      <p>Ваш доступ к настоящей рабочей системе:</p><div>Логин: <b>${esc(S.me.realLogin)}</b></div><div>Пароль: <b>${esc(S.me.realPassword)}</b></div></div>` : ""}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%;max-width:1050px">
      <div class="card" style="text-align:center;padding:24px"><div class="v">${st.today}</div><div style="margin-top:12px;font-size:11px">Звонков принято сегодня</div></div>
      <div class="card" style="text-align:center;padding:24px"><div class="v">${st.month}</div><div style="margin-top:12px;font-size:11px">Звонков принято за месяц</div></div></div>` :
    `<p class="mut">Вы вошли как <b>${me.role === "admin" ? "главный админ" : "модератор"}</b>. Используйте вкладки сверху.</p>`}
    ${(S.ann || []).length ? `<div class="box" style="max-width:600px;width:100%;margin-top:20px"><b>📢 Объявления</b>${S.ann.slice().reverse().map(a => `<div style="margin-top:6px"><span class="mut">${fmtDT(a.at)}</span> — ${esc(a.text)}</div>`).join("")}</div>` : ""}
    <div class="card" style="margin-top:30px;width:240px;padding:20px"><div style="font-size:32px">📘</div><div style="font-size:15px;margin:10px 0">Полезные ссылки</div>
      <ul style="margin:0;padding-left:18px;line-height:1.9;cursor:pointer" id="help"><li>Как работать с системой</li><li>Руководство пользователя</li><li>Горячие клавиши</li><li>FAQ</li></ul></div></div>`;
  $("#help").onclick = () => modal("Как работать в тренажёре", `
    <ol style="line-height:1.7;padding-left:18px">
    <li>Откройте правую панель и включите <b>«Телефония»</b> — только тогда вам будут приходить звонки.</li>
    <li>Входящий звонок: нажмите <b>«Ответить»</b>. Автоматически откроется окно «Добавить заказ» с номером клиента.</li>
    <li>Спросите адрес подачи и куда ехать. Начните вводить улицу — система предложит адреса. Если улицы нет, будут показаны соседние/похожие.</li>
    <li>Заполните «Информация о встрече» (подъезд, ориентир), выберите тариф и надбавки, проверьте стоимость, нажмите <b>Ок</b>.</li>
    <li>Завершите разговор вежливо. Все звонки записываются и оцениваются модератором.</li>
    <li>Перерыв берите только через «Очереди на перерыв». Превышение времени — нарушение.</li></ol>
    <b>Горячие клавиши</b> (в окне заказа): Ctrl+F1 — телефон, Ctrl+F2 — доп. телефон, F4 — на время, F8 — тариф, F9 — надбавки, Alt+N — базовая стоимость, Alt+1/Alt+2 — комментарии, Ctrl+Enter — Ок.`, `<button class="btn blue" onclick="closeModal()">Закрыть</button>`, 620);
}

// ================= Заказы =================
const SUBS = ["0110 (Худжанд)", "0120 (Б. Гафуров)", "0130 (Бустон)", "0140 (Истаравшан)"];
const TARIFS = { "Эконом": [7, 2.5, 2], "Комфорт": [10, 3.2, 2.6], "Бизнес": [18, 4.5, 3.5], "Минивэн": [15, 4, 3.2], "Доставка": [8, 2.5, 2] };
const EXTRAS = { "Кондиционер": 3, "Багаж": 5, "Детское кресло": 5, "Животное": 7, "Ночной": 5, "Ожидание 5 мин": 3 };
const STAT = { work: ["В работе", o => !["Выполнен", "Отменён"].includes(o.status)], all: ["Полный список", () => true], done: ["Выполненные", o => o.status === "Выполнен"], cancel: ["Отменённые", o => o.status === "Отменён"] };
const COLS = [["num", "Id"], ["sub", "Подразделение"], ["park", "Таксопарк"], ["driverLogin", "Логин ..."], ["fromT", "Откуда"], ["toT", "Куда"], ["price", "Цена"], ["payType", "Тип оплаты"], ["createdT", "Время поступлен..."], ["cashless", "Безнал"], ["phone", "Номер телефона"], ["status", "Статус"], ["tariff", "Тариф"], ["driver", "Исполнитель"], ["car", "Автомобиль"], ["creator", "Создал"]];
async function loadOrders() { S.orders = await api("/orders" + (S.tab === "allorders" ? "?all=1" : "")); drawOrders(); }
function ordersPage(journal, all) {
  const p = $("#page");
  if (!journal && S.ordStatus === "all") S.ordStatus = "work";
  if (journal && !S._jr) { S.ordStatus = "all"; }
  S._jr = journal;
  const tb = (ic, id, on = true, t = "") => `<button class="ib ${on ? "" : "dim"}" id="${id || ""}" title="${t}">${ic}</button>`;
  p.innerHTML = `<div class="toolbar">
    <div class="sel" id="stSel">${STAT[S.ordStatus][0]} <span>▾</span></div>
    <button class="ib on" id="ref" title="Обновить">${I.ref}</button>
    <select class="sel ph" id="subF" style="width:160px;border:0"><option value="">Подразделение</option>${SUBS.map(s => `<option ${S.filter.sub === s ? "selected" : ""}>${s}</option>`).join("")}</select>
    ${tb(I.plus, "add", !journal || S.me.role === "trainee", "Добавить заказ")}
    <div class="grp"><button class="ib" id="flt" title="Фильтр">${I.filter}</button><button class="ib" title="Добавить фильтр" id="flt2">${I.filter}<sup>+</sup></button><button class="ib" title="Фильтр">${I.filter}</button><button class="ib" id="fclr" title="Сбросить">${I.filter}<sub>x</sub></button></div>
    ${tb("<b style='font-size:11px'>N</b>", "", false)}${tb(I.sum, "sum", true, "Итоги")}${tb(I.list, "", false)}${tb(I.edit, "edit", !!S.sel, "Изменить")}${tb(I.del, "cancelO", !!S.sel, "Отменить заказ")}
    ${tb("▭", "", false)}${tb("▮", "", false)}${tb("<span style='font-size:9px'>sql</span>", "", false)}${tb(I.gear, "", false)}${tb("▦", "csv", true, "Экспорт CSV")}${tb("🔗", "", false)}${tb(I.q, "hlp", true, "Помощь")}${tb(I.clock, "", false)}
    <span class="pill" id="cnt">0/0</span></div>
    <div class="scroll"><table><thead><tr><th><input type="checkbox" style="width:auto"></th>${COLS.map(c => `<th>${c[1]} <span class="mut">≡</span></th>`).join("")}</tr></thead><tbody id="ob"></tbody></table></div>`;
  $("#stSel").onclick = e => {
    const keys = Object.keys(STAT); S.ordStatus = keys[(keys.indexOf(S.ordStatus) + 1) % keys.length]; e.currentTarget.firstChild.textContent = STAT[S.ordStatus][0] + " "; drawOrders();
  };
  $("#ref").onclick = loadOrders; $("#subF").onchange = e => { S.filter.sub = e.target.value; drawOrders(); };
  $("#add").onclick = () => openOrderModal();
  $("#flt").onclick = $("#flt2").onclick = filterModal; $("#fclr").onclick = () => { S.filter = {}; ordersPage(journal, all); };
  $("#edit").onclick = () => S.sel && openOrderModal(S.orders.find(o => o.id === S.sel));
  $("#cancelO").onclick = async () => { if (!S.sel) return; if (!confirm("Отменить выбранный заказ?")) return; await api("/orders/" + S.sel, { method: "PATCH", body: { status: "Отменён" } }); loadOrders(); };
  $("#csv").onclick = () => { const rows = [COLS.map(c => c[1])].concat(visibleOrders().map(o => COLS.map(c => row(o)[c[0]]))); const b = new Blob(["﻿" + rows.map(r => r.map(x => `"${String(x ?? "").replace(/"/g, '""')}"`).join(";")).join("\n")], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "zakazy.csv"; a.click(); };
  $("#sum").onclick = () => { const v = visibleOrders(); toast(`Заказов: ${v.length}, сумма: ${v.reduce((s, o) => s + (+o.price || 0), 0).toFixed(2)} смн`); };
  $("#hlp").onclick = () => $(".logo").click();
  loadOrders();
}
const row = o => ({ ...o, park: "Gram Такси", fromT: o.from?.name ? `${o.from.city}, ${o.from.name}${o.from.house ? ", " + o.from.house : ""}` : "", toT: (o.route || []).map(r => r.name + (r.house ? ", " + r.house : "")).join(" → "), createdT: fmtDT(o.created), cashless: o.payType === "Безнал" ? "Да" : "Нет", phone: fmtPhone(o.phone), price: o.price != null ? (+o.price).toFixed(2) : "" });
function visibleOrders() {
  const f = S.filter;
  return S.orders.filter(STAT[S.ordStatus][1]).filter(o => {
    const r = row(o);
    for (const [k, v] of Object.entries(f)) { if (!v) continue; if (!String(r[k] ?? "").toLowerCase().includes(String(v).toLowerCase())) return false; }
    return true;
  });
}
function drawOrders() {
  const tb = $("#ob"); if (!tb) return;
  const v = visibleOrders();
  $("#cnt").textContent = `${v.length}/${S.orders.length}`;
  tb.innerHTML = v.length ? v.map(o => { const r = row(o); return `<tr class="click ${S.sel === o.id ? "sel" : ""}" data-id="${o.id}"><td><input type="checkbox" style="width:auto" ${S.sel === o.id ? "checked" : ""}></td>${COLS.map(c => `<td>${esc(r[c[0]])}</td>`).join("")}</tr>`; }).join("") : "";
  tb.querySelectorAll("tr").forEach(tr => { tr.onclick = () => { S.sel = S.sel === +tr.dataset.id ? null : +tr.dataset.id; drawOrders(); $("#edit").classList.toggle("dim", !S.sel); $("#cancelO").classList.toggle("dim", !S.sel); }; tr.ondblclick = () => openOrderModal(S.orders.find(o => o.id === +tr.dataset.id)); });
}
function filterModal() {
  const F = [["num", "ID"], ["sub", "Подразделение"], ["park", "Таксопарк"], ["driverLogin", "Логин исполнителя"], ["fromT", "Откуда"], ["toT", "Куда"], ["price", "Цена"], ["payType", "Тип оплаты"], ["phone", "Номер телефона"], ["phone2", "Доп. номер"], ["driverPhone", "Номер исполнителя"], ["status", "Статус"], ["type", "Тип заказа"], ["tariff", "Тариф"], ["driver", "Исполнитель"], ["car", "Автомобиль"], ["creator", "Создал"], ["infoOperator", "Доп. инфо для оператора"], ["infoDriver", "Доп. инфо для исполнителя"], ["dist", "Расстояние"], ["createdT", "Дата создания"], ["onTime", "На время"]];
  modal("Фильтр", `<table><thead><tr><th style="width:50%">Наименование поля</th><th>Условие</th></tr></thead><tbody>${F.map(([k, n]) => `<tr><td style="padding:3px 12px">${n}</td><td style="padding:1px"><input data-f="${k}" value="${esc(S.filter[k] || "")}" style="background:transparent;border-radius:0;padding:4px 8px"></td></tr>`).join("")}</tbody></table>`,
    `<span class="mut" style="font-size:10px;margin-right:auto">Кол-во записей<br>в выборке</span><button class="btn red" id="fc">Очистить</button><button class="btn" onclick="closeModal()">Отмена</button><button class="btn blue" id="fa">Добавить</button>`, 440);
  $("#fc").onclick = () => document.querySelectorAll("[data-f]").forEach(i => i.value = "");
  $("#fa").onclick = () => { S.filter = {}; document.querySelectorAll("[data-f]").forEach(i => { if (i.value) S.filter[i.dataset.f] = i.value; }); closeModal(); drawOrders(); };
}

// ---- поиск адресов ----
const norm = s => s.toLowerCase().replace(/ё/g, "е").replace(/(ул\.|улица|пр\.|проспект|ориентир:|мкр\.?|микрорайон)/g, " ").replace(/[^a-zа-я0-9ӣӯқғҳҷ ]/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
function searchAddr(q, cityPref) {
  const house = (q.match(/\s(\d+[а-яa-z]?(\/\d+)?)\s*$/i) || [])[1] || "";
  const nq = norm(house ? q.slice(0, q.lastIndexOf(house)) : q);
  if (!nq) return { list: [], house };
  const words = nq.split(" ");
  const scored = S.streets.map(s => {
    const n = norm(s.name), c = norm(s.city); let sc = 0;
    for (const w of words) {
      if (c.startsWith(w)) { sc += 2; continue; }
      if (n.split(" ").some(x => x.startsWith(w))) sc += 10; else if (n.includes(w)) sc += 6;
      else { const best = Math.min(...n.split(" ").map(x => lev(w, x.slice(0, w.length + 1)))); if (best <= Math.max(1, Math.floor(w.length / 3))) sc += 4 - best; }
    }
    if (cityPref && s.city === cityPref) sc += 1;
    return { s, sc };
  }).filter(x => x.sc > 2).sort((a, b) => b.sc - a.sc);
  const exact = scored.filter(x => x.sc >= 6 * words.length - 2);
  if (exact.length) return { list: exact.slice(0, 12).map(x => x.s), house };
  // не найдено — похожие и соседние улицы
  const near = scored.slice(0, 3).map(x => x.s);
  let neighbors = [];
  if (near[0]) neighbors = S.streets.filter(s => s.city === near[0].city && s !== near[0]).sort((a, b) => dist(a, near[0]) - dist(b, near[0])).slice(0, 5);
  return { list: [...near, ...neighbors.filter(n => !near.includes(n))], house, fuzzy: true };
}
function dist(a, b) { const R = 6371, dLa = (b.lat - a.lat) * Math.PI / 180, dLo = (b.lng - a.lng) * Math.PI / 180; const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function addrInput(el, cityPref, onPick) {
  const list = document.createElement("div"); list.className = "acl"; list.style.display = "none"; el.parentElement.append(list);
  let items = [], hi = 0;
  const draw = () => {
    const r = searchAddr(el.value, cityPref()); items = r.list.map(s => ({ ...s, house: r.house })); hi = 0;
    if (!el.value.trim()) return (list.style.display = "none");
    list.innerHTML = (r.fuzzy ? `<div class="note">${items.length ? "Точного адреса нет. Похожие и соседние улицы:" : "Адрес не найден"}</div>` : "") + items.map((s, i) => `<div data-i="${i}" class="${i === hi ? "hi" : ""}">${I.pin} ${esc(s.name)}${s.house ? ", " + esc(s.house) : ""} <span class="mut" style="font-size:11px">— ${esc(s.city)}</span></div>`).join("");
    list.style.display = "block";
    list.querySelectorAll("[data-i]").forEach(d => d.onmousedown = e => { e.preventDefault(); pick(+d.dataset.i); });
  };
  const pick = i => { const s = items[i]; if (!s) return; list.style.display = "none"; el.value = ""; onPick({ city: s.city, name: s.name, house: s.house, lat: s.lat, lng: s.lng }); };
  el.oninput = draw; el.onblur = () => setTimeout(() => list.style.display = "none", 150);
  el.onkeydown = e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); hi = (hi + (e.key === "ArrowDown" ? 1 : items.length - 1)) % Math.max(1, items.length); list.querySelectorAll("[data-i]").forEach((d, i) => d.classList.toggle("hi", i === hi)); }
    if (e.key === "Enter") { e.preventDefault(); pick(hi); }
  };
}
function openOrderModal(o, phone) {
  const O = o ? JSON.parse(JSON.stringify(o)) : { sub: SUBS[0], phone: phone || "", phone2: "", client: "", onTime: false, time: "", date: "", from: null, meet: "", route: [], type: "Городской", tariff: "Эконом", extras: [], idle: 0, hours: 1, infoDriver: "", infoOperator: "", payType: "Наличные" };
  const ov = modal(o ? `Заказ №${o.num}` : "Добавить заказ", `
  <div class="flex" style="margin-bottom:14px"><select id="sub" style="width:170px;border-radius:14px">${SUBS.map(s => `<option ${O.sub === s ? "selected" : ""}>${s}</option>`).join("")}</select>
    ${["📱", "✉", "✎", "📋", "🚕", "👤", "📞", "🎁", "🏠", "🕓", "❗", "?"].map((x, i) => `<button class="ib ${[3, 4, 6].includes(i) ? "on" : ""}" style="width:31px;height:27px;border-radius:7px;font-size:12px">${x}</button>`).join("")}
    <span class="pill ml">${new Date().toLocaleString("ru-RU", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }).replace(/(.+), (.+)/, "$2, $1")}</span></div>
  <div class="flex" style="align-items:flex-end;padding-bottom:12px;border-bottom:1px solid var(--line)">
    <div style="width:145px"><label class="req">Телефон<span class="kbd">Ctrl+F1</span></label><input id="ph" value="${esc(O.phone)}"></div>
    <div style="width:145px"><label>Доп. телефон<span class="kbd">Ctrl+F2</span></label><input id="ph2" value="${esc(O.phone2)}"></div>
    <div style="width:145px"><label>Клиент<span class="kbd">Alt+T</span></label><input id="cl" value="${esc(O.client)}"></div>
    <div class="ml" style="width:180px"><label class="flex" style="gap:4px"><input type="checkbox" id="ot" style="width:auto" ${O.onTime ? "checked" : ""}> На время<span class="kbd">F4</span></label>
      <div class="flex"><input id="otT" type="time" value="${esc(O.time)}" style="width:72px" ${O.onTime ? "" : "disabled"}><input id="otD" type="date" value="${esc(O.date)}" ${O.onTime ? "" : "disabled"}></div></div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 20px;margin-top:12px">
   <div style="border-right:1px solid var(--line);padding-right:10px">
    <label>Адрес подачи</label><div class="ac flex"><div class="ac" style="flex:1"><input id="fromI" placeholder="Поиск: улица, дом / ориентир"></div><button class="ib" style="border-radius:7px">${I.pin}</button></div><div id="fromV"></div>
    <label class="req" style="margin-top:10px">Информация о встрече</label><input id="meet" value="${esc(O.meet)}" placeholder="подъезд, этаж, ориентир">
    <label style="margin-top:10px">Маршрут</label><div class="flex"><div class="ac" style="flex:1"><input id="rtI" placeholder="Поиск"></div><button class="ib" style="border-radius:7px">${I.pin}</button><button class="ib" style="border-radius:7px;background:var(--blue);border:0">${I.plus}</button></div><div id="rtV" style="min-height:40px;border-bottom:1px solid var(--line);padding-bottom:8px"></div>
    <div class="grid g2" style="margin-top:10px"><div><label>Доп. информация для исполнителя <span class="kbd">Alt+1</span></label><textarea id="iD">${esc(O.infoDriver)}</textarea></div><div><label>Доп. информация для оператора <span class="kbd">Alt+2</span></label><textarea id="iO">${esc(O.infoOperator)}</textarea></div></div>
   </div><div>
    <label class="req">Тип заказа</label><div class="radio">${["Городской", "Почасовой", "Межгород"].map(t => `<label><input type="radio" name="tp" value="${t}" ${O.type === t ? "checked" : ""}>${t}</label>`).join("")}</div>
    <label class="req" style="margin-top:10px">Тариф<span class="kbd">F8</span></label><div class="flex"><select id="tar">${Object.keys(TARIFS).map(t => `<option ${O.tariff === t ? "selected" : ""}>${t}</option>`).join("")}</select><button class="ib" style="border-radius:7px">🔒</button></div>
    <label style="margin-top:10px">Надбавки<span class="kbd">F9</span></label><select id="ext"><option value="">— добавить —</option>${Object.entries(EXTRAS).map(([k, v]) => `<option value="${k}">${k} (+${v} смн)</option>`).join("")}</select><div id="extV"></div>
    <label style="margin-top:10px">Расстояние и время</label><div class="grid g4" style="font-size:11px"><div>Город<input id="dC" readonly></div><div>Межгород<input id="dM" readonly></div><div>Холостой<input id="dI" type="number" min="0" value="${O.idle || 0}"></div><div>Итого<input id="dT" readonly></div></div>
    <div id="hrsW" style="margin-top:8px;display:none"><label>Часы</label><input id="hrs" type="number" min="1" value="${O.hours || 1}"></div>
    <label style="margin-top:10px">Тип оплаты</label><select id="pay">${["Наличные", "Безнал", "Корпоратив"].map(t => `<option ${O.payType === t ? "selected" : ""}>${t}</option>`).join("")}</select>
    <button class="btn" style="width:100%;margin-top:10px;background:#123a7a;color:#8fb0e8" id="base">Базовая стоимость Alt+N</button>
    <div style="margin-top:14px">Стоимость заказа <span id="pr1">0</span> смн</div><div class="total">Итого к оплате: <span id="pr2">0</span> смн</div>
   </div></div>`,
    `${o && o.status ? `<span class="mut" style="margin-right:auto">Статус: <b>${esc(o.status)}</b>${o.driver ? ` · ${esc(o.driver)} · ${esc(o.car)}` : ""}</span>` : ""}<button class="btn" onclick="closeModal()" style="width:76px">Отмена</button><button class="btn blue" id="ok" style="width:76px">Ок</button>`, 776);
  const drawAddr = () => {
    $("#fromV").innerHTML = O.from ? `<span class="chip">${I.pin} ${esc(O.from.city)}, ${esc(O.from.name)}${O.from.house ? ", " + esc(O.from.house) : ""} <b id="fx">✕</b></span>` : "";
    $("#fx") && ($("#fx").onclick = () => { O.from = null; drawAddr(); });
    $("#rtV").innerHTML = O.route.map((r, i) => `<span class="chip">${String.fromCharCode(66 + i)}: ${esc(r.city)}, ${esc(r.name)}${r.house ? ", " + esc(r.house) : ""} <b data-r="${i}">✕</b></span>`).join("");
    $("#rtV").querySelectorAll("[data-r]").forEach(b => b.onclick = () => { O.route.splice(+b.dataset.r, 1); drawAddr(); });
    $("#extV").innerHTML = O.extras.map((e, i) => `<span class="chip">${esc(e)} <b data-e="${i}">✕</b></span>`).join("");
    $("#extV").querySelectorAll("[data-e]").forEach(b => b.onclick = () => { O.extras.splice(+b.dataset.e, 1); drawAddr(); });
    calc();
  };
  const subCity = () => ({ "0110 (Худжанд)": "Худжанд", "0120 (Б. Гафуров)": "Бободжон Гафуров", "0130 (Бустон)": "Бустон", "0140 (Истаравшан)": "Истаравшан" })[$("#sub").value];
  const calc = () => {
    const pts = [O.from, ...O.route].filter(Boolean); let city = 0, inter = 0;
    for (let i = 1; i < pts.length; i++) { const d = dist(pts[i - 1], pts[i]) * 1.35; pts[i - 1].city === pts[i].city ? (city += d) : (inter += d); }
    if (inter > 0 && O.type === "Городской") { O.type = "Межгород"; ov.querySelector(`[value="Межгород"]`).checked = true; }
    const idle = +$("#dI").value || 0, t = TARIFS[$("#tar").value];
    $("#dC").value = city.toFixed(1); $("#dM").value = inter.toFixed(1); $("#dT").value = (city + inter + idle).toFixed(1);
    $("#hrsW").style.display = O.type === "Почасовой" ? "block" : "none";
    let price = O.type === "Почасовой" ? 60 * Math.max(1, +$("#hrs").value || 1) : t[0] + (city + idle) * t[1] + inter * t[2];
    const base = price; price += O.extras.reduce((s, e) => s + (EXTRAS[e] || 0), 0);
    if (!pts.length) price = 0;
    O.price = Math.round(price); O.dist = +(city + inter + idle).toFixed(1);
    $("#pr1").textContent = pts.length ? Math.round(base) : 0; $("#pr2").textContent = O.price;
  };
  addrInput($("#fromI"), subCity, a => { O.from = a; drawAddr(); $("#meet").focus(); });
  addrInput($("#rtI"), () => O.from?.city || subCity(), a => { O.route.push(a); drawAddr(); });
  $("#ot").onchange = e => { O.onTime = e.target.checked; $("#otT").disabled = $("#otD").disabled = !O.onTime; };
  ov.querySelectorAll("[name=tp]").forEach(r => r.onchange = () => { O.type = r.value; calc(); });
  $("#tar").onchange = $("#dI").oninput = $("#hrs").oninput = calc;
  $("#ext").onchange = e => { if (e.target.value && !O.extras.includes(e.target.value)) O.extras.push(e.target.value); e.target.value = ""; drawAddr(); };
  $("#base").onclick = calc;
  ov.onkeydown = e => {
    const k = e.key;
    if (e.ctrlKey && k === "F1") { e.preventDefault(); $("#ph").focus(); } if (e.ctrlKey && k === "F2") { e.preventDefault(); $("#ph2").focus(); }
    if (e.altKey && k.toLowerCase() === "t") { e.preventDefault(); $("#cl").focus(); } if (k === "F4") { e.preventDefault(); $("#ot").click(); }
    if (k === "F8") { e.preventDefault(); $("#tar").focus(); } if (k === "F9") { e.preventDefault(); $("#ext").focus(); }
    if (e.altKey && k.toLowerCase() === "n") { e.preventDefault(); calc(); } if (e.altKey && k === "1") { e.preventDefault(); $("#iD").focus(); } if (e.altKey && k === "2") { e.preventDefault(); $("#iO").focus(); }
    if (e.ctrlKey && k === "Enter") $("#ok").click(); if (k === "Escape") closeModal();
  };
  $("#ok").onclick = async () => {
    Object.assign(O, { sub: $("#sub").value, phone: $("#ph").value.replace(/\D/g, ""), phone2: $("#ph2").value, client: $("#cl").value, time: $("#otT").value, date: $("#otD").value, meet: $("#meet").value.trim(), tariff: $("#tar").value, idle: +$("#dI").value || 0, hours: +$("#hrs").value || 1, infoDriver: $("#iD").value, infoOperator: $("#iO").value, payType: $("#pay").value });
    calc();
    if (!O.phone) return toast("Введите телефон", true); if (!O.from) return toast("Выберите адрес подачи из списка", true); if (!O.meet) return toast("Заполните «Информация о встрече»", true);
    if (o) await api("/orders/" + o.id, { method: "PATCH", body: O }); else await api("/orders", { body: O });
    closeModal(); toast(o ? "Заказ изменён" : "Заказ создан"); if (["orders", "journal", "allorders"].includes(S.tab)) loadOrders();
  };
  drawAddr(); setTimeout(() => (O.phone ? $("#fromI") : $("#ph")).focus(), 50);
}

// ================= Перерывы =================
async function breaksPage(p) {
  const d = await api("/breaks"); const mine = d.mine;
  const q = mine && d.queues.find(x => x.id === mine.qid);
  p.innerHTML = `<div class="toolbar"><div class="sel">Полный список <span>▾</span></div><button class="ib on" id="ref">${I.ref}</button></div>
  <div class="scroll"><div class="box" style="border-left:3px solid ${mine ? "var(--blue)" : "#888"};margin:0 0 14px"><div style="font-size:13px">Мой перерыв</div>
    <div class="mut" style="font-size:11px;margin-top:4px">${!mine ? "Вы не стоите в очереди. Выберите перерыв ниже — если место свободно, перерыв начнётся сразу, иначе вы встанете в очередь." :
      mine.start ? `На перерыве «${esc(q?.name)}» с ${fmtT(mine.start)} · прошло <b id="brT"></b> из ${q?.minutes} мин` : `Вы в очереди на «${esc(q?.name)}» — позиция ${q?.waitList.indexOf(S.me.id) + 1}`}</div>
    ${mine ? `<button class="btn blue sm" id="endB" style="margin-top:8px">${mine.start ? "Вернуться на линию" : "Выйти из очереди"}</button>` : ""}</div>
    <div style="margin:0 0 8px">Открытые очереди</div>
    <div class="box" style="margin:0"><div class="flex"><span style="font-size:15px">${d.queues.length}</span><span class="ml mut" style="font-size:10px">Мест ${d.queues.reduce((s, q) => s + q.slots, 0)} · свободно ${d.queues.reduce((s, q) => s + q.free, 0)} · ожидают ${d.queues.reduce((s, q) => s + q.waiting, 0)}</span></div>
    <div class="flex" style="flex-wrap:wrap;margin-top:10px;align-items:stretch">${d.queues.map(q => `<div class="box" style="width:262px;margin:0"><div style="font-size:14px">${esc(q.name)}</div><div class="mut" style="font-size:10px">${q.minutes} мин.</div>
      <div class="grid g4" style="margin:10px 0;gap:4px;text-align:center">${[[q.slots, "Мест", ""], [q.free, "Свободно", "var(--green)"], [q.busy, "Занято", "var(--blue2)"], [q.waiting, "Ожидают", ""]].map(([v, l, c]) => `<div style="background:var(--field);border-radius:6px;padding:5px"><b style="color:${c}">${v}</b><div class="mut" style="font-size:9px">${l}</div></div>`).join("")}</div>
      <button class="btn blue sm" style="width:100%" data-q="${q.id}" ${mine || S.me.role !== "trainee" ? "disabled" : ""}>Уйти на перерыв</button></div>`).join("")}</div></div></div>`;
  $("#ref").onclick = () => page();
  p.querySelectorAll("[data-q]").forEach(b => b.onclick = async () => { await api("/breaks/take", { body: { qid: +b.dataset.q } }); if (S.tel) { S.tel = false; wsend({ t: "tel", on: false }); renderPhone(); toast("Телефония выключена на время перерыва"); } page(); });
  $("#endB") && ($("#endB").onclick = async () => { await api("/breaks/end", { body: {} }); page(); });
  if (mine?.start) { const t = () => { const e = $("#brT"); if (!e) return clearInterval(S.brT); e.textContent = fmtDur((Date.now() - mine.start) / 1000); }; clearInterval(S.brT); t(); S.brT = setInterval(t, 1000); }
}

// ================= Мой график =================
async function schedulePage(p = $("#page"), uid) {
  const d = await api("/schedule" + (uid ? "?uid=" + uid : "")); const u = d.user;
  const now = new Date(), Y = now.getFullYear(), M = now.getMonth(), days = new Date(Y, M + 1, 0).getDate();
  const [sh] = (u.shift || "18:00-02:00").split("-"); const [shH, shM] = sh.split(":").map(Number);
  const byDay = {};
  for (const w of d.work) { const k = new Date(w.start).toDateString(); (byDay[k] ||= []).push(w); }
  let worked = 0, late = 0, absent = 0, planned = 0, totalSec = 0, pause = 0;
  for (const b of d.breaks) if (new Date(b.start).getMonth() === M) pause += ((b.end || Date.now()) - b.start) / 1000;
  const cells = [];
  const first = (new Date(Y, M, 1).getDay() + 6) % 7;
  for (let i = 0; i < first; i++) cells.push(`<div></div>`);
  for (let dd = 1; dd <= days; dd++) {
    const date = new Date(Y, M, dd), k = date.toDateString(), ws = byDay[k] || [], off = (u.daysOff || []).includes(date.getDay());
    const isToday = dd === now.getDate(), past = date < new Date(Y, M, now.getDate()), beforeReg = date < new Date(new Date(u.created).toDateString());
    let cls = "f", l1 = `план ${u.shift}`, l2 = "Запланировано";
    if (!off) planned++;
    if (ws.length) {
      const st = Math.min(...ws.map(w => w.start)), en = Math.max(...ws.map(w => w.end || Date.now())), sec = ws.reduce((s, w) => s + ((w.end || Date.now()) - w.start) / 1000, 0);
      totalSec += sec; worked++;
      const isLate = !off && new Date(st).getHours() * 60 + new Date(st).getMinutes() > shH * 60 + shM + 5 && new Date(st).getHours() >= 6;
      if (isLate) late++;
      cls = off ? "p" : isLate ? "r" : "g"; l1 = `${fmtT(st)}–${ws.some(w => !w.end) ? "сейчас" : fmtT(en)}`; l2 = new Date(sec * 1000).toISOString().slice(11, 19);
    } else if (off) { cls = "p"; l1 = ""; l2 = "Выходной"; }
    else if (past && !beforeReg) { cls = "r"; l2 = "Отсутствие"; absent++; }
    else if (beforeReg && past) { l2 = "—"; }
    cells.push(`<div class="day ${cls} ${isToday ? "today" : ""}"><div class="flex"><span class="n">${dd}</span><span class="ml pill" style="padding:0 4px;font-size:9px;border-color:#666">${off ? "В" : "Р"}</span></div><div>${l1}</div><div class="s">${l2}</div></div>`);
  }
  const h = Math.floor(totalSec / 3600), m = Math.floor(totalSec % 3600 / 60);
  p.innerHTML = `<div class="toolbar"><div class="sel">Полный список <span>▾</span></div><button class="ib on" id="ref">${I.ref}</button></div><div class="scroll">
  <div class="box" style="margin:0"><div style="font-size:12px">${uid ? "График стажёра" : "Мой график"} · ${now.toLocaleString("ru-RU", { month: "long", year: "numeric" })}</div>
  <div class="flex" style="margin:10px 0"><div class="logo" style="width:36px;height:36px;border-radius:50%;background:#1a2a48;color:var(--blue2);font-size:13px">${esc((u.last[0] || "") + (u.first[0] || ""))}</div>
    <div><b style="font-size:15px">${esc(u.fio)}</b> <span class="pill" style="border-color:var(--blue);color:var(--blue2);font-size:9px">${u.online ? "В системе" : "Не в сети"}</span><div class="mut" style="font-size:11px">Стажёр · Кол-центр · с ${new Date(u.created).toLocaleDateString("ru-RU")}</div></div></div>
  <div class="flex" style="flex-wrap:wrap;font-size:11px"><span class="pill" style="border-color:#555">📱 ${fmtPhone(u.phone)}</span><span class="pill" style="border-color:#555">👤 ${esc(u.login)}</span><span class="pill" style="border-color:#555">🕓 Смена ${esc(u.shift)}</span><span class="pill" style="border-color:#555">📅 Выходные: ${(u.daysOff || []).map(x => ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"][x]).join(", ") || "нет"}</span></div>
  <div class="grid g3" style="margin:12px 0">
    <div class="card"><div class="mut">Рабочие дни</div><div style="font-size:18px;font-weight:700;margin:6px 0">${worked} <span class="mut" style="font-size:11px">из ${planned}</span></div><div class="mut" style="font-size:10px;margin-bottom:6px">отработано по плану</div><div class="bar"><i style="width:${planned ? worked / planned * 100 : 0}%"></i></div></div>
    <div class="card"><div class="mut">Отработано за месяц</div><div style="font-size:18px;font-weight:700;margin:6px 0">${h} ч ${m} мин</div><div class="flex mut" style="font-size:10px">В среднем за день<span class="ml">${worked ? Math.floor(totalSec / worked / 3600) + " ч " + Math.floor(totalSec / worked % 3600 / 60) + " мин" : "0"}</span></div><div class="flex mut" style="font-size:10px">Паузы<span class="ml">${Math.round(pause / 60)} мин</span></div></div>
    <div class="card"><div class="mut">Дисциплина</div><div class="grid g4" style="gap:4px;margin-top:8px;text-align:center">${[[late, "Опозданий", "var(--red)"], [absent, "Отсутствий", "var(--red)"], [0, "Отпуск", ""], [0, "Больничный", ""]].map(([v, l, c]) => `<div style="background:var(--panel);border-radius:6px;padding:6px"><b style="color:${c}">${v}</b><div class="mut" style="font-size:9px">${l}</div></div>`).join("")}</div></div></div>
  <div class="cal" style="padding:0;margin-bottom:6px">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(x => `<div class="mut" style="font-size:10px">${x}</div>`).join("")}</div>
  <div class="cal" style="padding:0">${cells.join("")}</div>
  <div class="mut" style="font-size:10px;margin-top:10px"><span style="color:var(--green)">●</span> Вовремя / работал <span style="color:var(--red)">●</span> Опоздание / отсутствие <span style="color:var(--purple)">●</span> Выходной · Р — рабочий, В — выходной</div></div>
  <div class="box" style="margin:8px 0 0"><b>Мои сессии</b><table style="margin-top:6px"><tr><th>Вход</th><th>Выход</th><th>Длительность</th></tr>${d.work.slice(-15).reverse().map(w => `<tr><td>${fmtDT(w.start)}</td><td>${w.end ? fmtDT(w.end) : "сейчас"}</td><td>${fmtDur(((w.end || Date.now()) - w.start) / 1000)}</td></tr>`).join("")}</table></div></div>`;
  $("#ref") && ($("#ref").onclick = () => schedulePage(p, uid));
}

// ================= Чат =================
async function loadChat() { S.chat = await api("/chat"); if (S.chatOpen) renderChat(); }
function onChat(m) { S.chat.push(m); if (!S.chatOpen && m.from !== S.me.id) { S.unread++; const b = $("#chatBtn"); if (b) b.innerHTML = I.chat.replace("<svg", '<svg width="14"') + `<span class="badge">${S.unread}</span>`; } else renderChat(); }
async function renderChat() {
  const el = $("#chat"); if (!el) return;
  const me = S.me.id;
  let body = "";
  if (S.chatMode === "all") body = msgs(S.chat.filter(m => !m.to));
  else if (S.chatWith) body = `<div class="flex" style="padding:6px 10px;border-bottom:1px solid var(--line)"><span style="cursor:pointer" id="back">‹</span><b>${esc(S.chatWith.fio)}</b></div>` + msgs(S.chat.filter(m => m.to && (m.to === S.chatWith.id && m.from === me || m.from === S.chatWith.id && m.to === me)));
  else { const cs = await api("/contacts"); body = `<div class="msgs">${cs.map(c => `<div class="flex" style="cursor:pointer;padding:6px;border-radius:6px;background:var(--panel2)" data-c='${esc(JSON.stringify({ id: c.id, fio: c.fio }))}'><span class="dotS ${c.online ? "on" : ""}"></span>${esc(c.fio)}<span class="ml mut" style="font-size:10px">${{ admin: "админ", moderator: "модератор", trainee: c.login }[c.role]}</span></div>`).join("")}</div>`; }
  el.innerHTML = `<div class="sidehead"><div><div class="mut" style="font-size:10px">Операторы</div><b style="font-size:14px">Общий чат операторов</b></div><span class="sq ml" id="chR">↻</span><span class="sq" id="chX">✕</span></div>
    <div class="seg"><div class="${S.chatMode === "all" ? "on" : ""}" data-m="all">Общий</div><div class="${S.chatMode === "pm" ? "on" : ""}" data-m="pm">Личные</div></div>${body}
    ${S.chatMode === "all" || S.chatWith ? `<div class="flex" style="padding:8px;border-top:1px solid var(--line)"><textarea id="chI" placeholder="Сообщение" style="min-height:34px;height:34px"></textarea><button class="btn blue" id="chS" style="padding:8px 10px">➤</button></div>` : ""}`;
  el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { S.chatMode = b.dataset.m; S.chatWith = null; renderChat(); });
  el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { S.chatWith = JSON.parse(b.dataset.c); renderChat(); });
  $("#back") && ($("#back").onclick = () => { S.chatWith = null; renderChat(); });
  $("#chR").onclick = loadChat; $("#chX").onclick = () => { S.chatOpen = false; render(); };
  const sendM = async () => { const t = $("#chI").value.trim(); if (!t) return; $("#chI").value = ""; await api("/chat", { body: { text: t, to: S.chatMode === "pm" ? S.chatWith.id : null } }); };
  $("#chS") && ($("#chS").onclick = sendM); $("#chI") && ($("#chI").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendM(); } });
  const ms = el.querySelector(".msgs"); if (ms) ms.scrollTop = 1e9;
}
function msgs(list) { return `<div class="msgs">${list.map(m => `<div class="msg ${m.role !== "trainee" ? "old" : ""} ${m.from === S.me.id ? "me" : ""}"><div class="h">${esc(m.name)}${m.role !== "trainee" ? ` <span class="tagS">Старший</span>` : ""}<span class="t">${fmtT(m.at)}</span></div>${esc(m.text).replace(/\n/g, "<br>")}</div>`).join("") || `<div class="empty">Сообщений пока нет</div>`}</div>`; }

// ================= Модератор / Админ: звонки =================
async function callsPage(p) {
  const [liveC, calls] = await Promise.all([api("/calls/live"), api("/calls")]);
  const c = S.call, lc = S.lastCall;
  const mine = calls.filter(x => x.status === "answered").slice(0, 30);
  p.innerHTML = `<div class="scroll" style="padding:12px"><div class="grid g2">
   <div class="box" style="margin:0"><b>Тренировочный звонок</b>
     <p class="mut" style="font-size:12px">Наберите <b>777</b> на панели справа и нажмите зелёную трубку. Звонок попадёт случайному стажёру, у которого включена «Телефония». Говорите как клиент. Разговор записывается автоматически.</p>
     ${c?.phase === "talk" ? `<div class="callbox"><div class="flex"><div class="wave"><i></i><i></i><i></i></div>Разговор с <b>${esc(c.op?.fio)}</b> (${esc(c.op?.login)})</div>
        <div style="margin-top:8px"><b>Заказы, созданные стажёром в этом звонке:</b>${(c.orders || []).map(orderMini).join("") || `<div class="mut">пока нет — ждите, пока стажёр оформит заказ</div>`}</div></div>` : ""}
     ${!c && lc ? `<div class="box" style="margin:10px 0 0;border-color:var(--orange)"><b>Оцените последний звонок</b> <span class="mut">${esc(lc.opName || "")} · ${fmtDur(lc.duration)}</span>
        ${(lc.orders || []).map(orderMini).join("") || `<div class="mut" style="margin-top:4px">Стажёр не создал заказ</div>`}
        <div class="stars" id="stars" style="margin:8px 0">${[1, 2, 3, 4, 5].map(i => `<span data-s="${i}">★</span>`).join("")}</div>
        <textarea id="cmt" placeholder="Комментарий: что было хорошо / ошибки"></textarea>
        <div class="flex" style="margin-top:8px"><button class="btn blue sm" id="rate">Сохранить оценку</button><button class="btn sm red" id="viol">+ Нарушение</button><button class="btn sm" id="skip">Пропустить</button></div></div>` : ""}
   </div>
   <div class="box" style="margin:0"><b>Активные звонки (${liveC.length})</b>
     ${liveC.map(x => `<div class="flex" style="margin-top:8px;padding:6px;background:var(--panel2);border-radius:8px"><span class="dotS call"></span>${esc(x.opName)} <span class="mut">← ${esc(x.modName)}</span><span class="ml mut">${x.status === "answered" ? fmtDur((Date.now() - x.answered) / 1000) : "звонит"}</span>
       ${x.status === "answered" && !c ? `<button class="btn sm ${S.listening === x.id ? "red" : ""}" data-l="${x.id}">${S.listening === x.id ? "Стоп" : "🎧 Слушать"}</button>` : ""}</div>`).join("") || `<div class="mut" style="margin-top:8px">Сейчас никто не разговаривает</div>`}
     <div style="margin-top:14px"><b>Стажёры на линии</b><div id="onl" class="mut">...</div></div></div></div>
   <div class="box" style="margin:12px 0 0"><b>Последние звонки</b>${callsTable(mine)}</div></div>`;
  api("/trainees").then(ts => { const e = $("#onl"); if (e) e.innerHTML = ts.filter(t => t.online).map(t => `<div class="flex" style="margin-top:4px;color:var(--txt)"><span class="dotS ${t.inCall ? "call" : t.onBreak ? "br" : t.telephony ? "on" : ""}"></span>${esc(t.fio)}<span class="ml mut" style="font-size:11px">${t.inCall ? "в звонке" : t.onBreak ? "перерыв" : t.telephony ? "готов" : "телефония выкл."}</span></div>`).join("") || "Никого нет в сети"; });
  p.querySelectorAll("[data-l]").forEach(b => b.onclick = async () => {
    const id = +b.dataset.l;
    if (S.listening === id) { wsend({ t: "listen", callId: id, on: false }); S.listening = null; Audio_.stop(); }
    else { if (S.listening) wsend({ t: "listen", callId: S.listening, on: false }); await Audio_.start(true); S.listening = id; wsend({ t: "listen", callId: id, on: true }); }
    page();
  });
  bindCallsTable(p);
  if (lc && !c) {
    let r = 0; const st = $("#stars");
    st.querySelectorAll("span").forEach(s => s.onclick = () => { r = +s.dataset.s; st.querySelectorAll("span").forEach(x => x.classList.toggle("on", +x.dataset.s <= r)); });
    $("#rate").onclick = async () => { if (!r) return toast("Поставьте оценку 1–5", true); await api("/calls/" + lc.id, { method: "PATCH", body: { rating: r, comment: $("#cmt").value } }); S.lastCall = null; toast("Оценка сохранена"); page(); };
    $("#skip").onclick = () => { S.lastCall = null; page(); };
    $("#viol").onclick = () => violationModal(lc.opId);
  }
}
const orderMini = o => `<div style="background:var(--panel2);border-radius:8px;padding:6px 8px;margin-top:6px;font-size:12px">№${o.num} · ${esc(o.from?.city)}, ${esc(o.from?.name)}${o.from?.house ? ", " + esc(o.from.house) : ""} → ${(o.route || []).map(r => esc(r.name + (r.house ? ", " + r.house : ""))).join(" → ") || "—"}<br><span class="mut">${esc(o.meet)} · ${esc(o.tariff)} · ${o.price} смн · тел ${fmtPhone(o.phone)}</span></div>`;
function callsTable(list, withOp = true) {
  return `<table style="margin-top:6px"><tr><th>#</th><th>Время</th>${withOp ? "<th>Стажёр</th>" : ""}<th>Модератор</th><th>Номер клиента</th><th>Статус</th><th>Длит.</th><th>Оценка</th><th>Комментарий</th><th>Запись</th></tr>
  ${list.map(c => `<tr><td>${c.id}</td><td>${fmtDT(c.ring)}</td>${withOp ? `<td>${esc(c.opName)}</td>` : ""}<td>${esc(c.modName)}</td><td>${fmtPhone(c.from)}</td><td>${{ answered: "✅ Принят", missed: "⚠ Пропущен", declined: "⛔ Отклонён", nooperator: "Нет операторов", cancelled: "Отменён" }[c.status] || c.status}</td><td>${c.duration ? fmtDur(c.duration) : "—"}</td>
  <td>${c.status === "answered" ? `<span class="stars" data-rate="${c.id}">${[1, 2, 3, 4, 5].map(i => `<span data-s="${i}" class="${c.rating >= i ? "on" : ""}" style="font-size:14px">★</span>`).join("")}</span>` : ""}</td><td style="white-space:normal;max-width:220px">${esc(c.comment)}</td>
  <td>${c.rec ? `<div class="flex"><button class="btn sm" data-play="${c.id}">▶</button><a class="btn sm" href="/rec/${c.id}.wav?dl=1&token=${S.token}" title="Скачать">${I.dl.replace("<svg", '<svg width="12"')}</a>${S.me.role === "admin" ? `<button class="btn sm" data-delrec="${c.id}" title="Удалить запись">✕</button>` : ""}</div>` : ""}</td></tr>`).join("") || `<tr><td colspan="10" class="empty">Звонков пока нет</td></tr>`}</table>`;
}
function bindCallsTable(root, after) {
  root.querySelectorAll("[data-play]").forEach(b => b.onclick = () => { const tr = b.closest("tr"); let a = tr.nextElementSibling; if (a?.classList.contains("au")) return a.remove(); a = document.createElement("tr"); a.className = "au"; a.innerHTML = `<td colspan="10"><audio controls autoplay style="width:100%" src="/rec/${b.dataset.play}.wav?token=${S.token}"></audio></td>`; tr.after(a); });
  root.querySelectorAll("[data-rate] span").forEach(s => s.onclick = async () => { const id = s.parentElement.dataset.rate; await api("/calls/" + id, { method: "PATCH", body: { rating: +s.dataset.s } }); s.parentElement.querySelectorAll("span").forEach(x => x.classList.toggle("on", +x.dataset.s <= +s.dataset.s)); toast("Оценка сохранена"); });
  root.querySelectorAll("[data-delrec]").forEach(b => b.onclick = async () => { if (!confirm("Удалить запись разговора?")) return; await api("/calls/" + b.dataset.delrec, { method: "DELETE" }); after ? after() : page(); });
}
async function recordsPage(p) {
  const calls = await api("/calls");
  p.innerHTML = `<div class="toolbar"><input id="rq" placeholder="Поиск по стажёру, номеру, комментарию" style="max-width:320px"><select id="rs" style="max-width:180px"><option value="">Все звонки</option><option value="rec">Только с записью</option><option value="unrated">Без оценки</option><option value="missed">Пропущенные</option></select><span class="pill ml">${calls.length}</span></div><div class="scroll" id="rl"></div>`;
  const draw = () => {
    const q = $("#rq").value.toLowerCase(), f = $("#rs").value;
    const l = calls.filter(c => (!q || [c.opName, c.from, c.comment, c.modName].join(" ").toLowerCase().includes(q)) && (!f || (f === "rec" ? c.rec : f === "unrated" ? c.status === "answered" && !c.rating : c.status === "missed")));
    $("#rl").innerHTML = callsTable(l); bindCallsTable($("#rl"));
  };
  $("#rq").oninput = $("#rs").onchange = draw; draw();
}

// ================= Стажёры =================
async function traineesPage(p) {
  const ts = await api("/trainees"); const A = S.me.role === "admin";
  p.innerHTML = `<div class="toolbar"><input id="tq" placeholder="Поиск: ФИО, телефон, логин" style="max-width:300px">
    <select id="tf" style="max-width:190px"><option value="">Все стажёры</option><option value="online">В сети</option><option value="ready">Готовы (≥${S.settings.ready}%)</option><option value="talk">Нужна беседа</option><option value="retrain">Переобучение</option><option value="grad">Выпущенные</option><option value="blocked">Заблокированные</option></select>
    ${A ? `<a class="btn sm ml" href="/api/export?token=${S.token}">⬇ Экспорт в Excel (CSV)</a>` : ""}<span class="pill ${A ? "" : "ml"}">${ts.length}</span></div>
    <div class="scroll"><table><thead><tr><th>Статус</th><th>ФИО</th><th>Телефон</th><th>Логин</th>${A ? "<th>Пароль</th>" : ""}<th>Звонков сегодня</th><th>За месяц</th><th>Ср. разговор</th><th>Нарушения</th><th>Готовность (нед.)</th><th>Итог</th><th>Регистрация</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => {
    const q = $("#tq").value.toLowerCase(), f = $("#tf").value;
    const l = ts.filter(t => (!q || [t.fio, t.phone, t.login].join(" ").toLowerCase().includes(q)) && (!f || (f === "online" ? t.online : f === "grad" ? t.graduated : f === "blocked" ? t.blocked : verd(t.stats) === f)));
    $("#tb").innerHTML = l.map(t => `<tr class="click" data-id="${t.id}"><td><span class="dotS ${t.inCall ? "call" : t.onBreak ? "br" : t.online ? "on" : ""}"></span>${t.inCall ? "звонок" : t.onBreak ? "перерыв" : t.online ? (t.telephony ? "на линии" : "в сети") : "офлайн"}</td>
      <td>${esc(t.fio)} ${t.graduated ? "🎓" : ""}${t.blocked ? " 🚫" : ""}</td><td>${fmtPhone(t.phone)}</td><td><a style="color:var(--blue2);cursor:pointer;text-decoration:underline">${esc(t.login)}</a></td>${A ? `<td>${esc(t.password)}</td>` : ""}
      <td>${t.stats.today}</td><td>${t.stats.month}</td><td>${fmtDur(t.stats.monthAvgTalk)}</td><td>${t.stats.violationsTotal}</td>
      <td><div class="flex"><div class="bar" style="width:70px"><i style="width:${t.stats.score}%;background:${t.stats.score >= S.settings.ready ? "var(--green)" : t.stats.score > S.settings.talk ? "var(--orange)" : "var(--red)"}"></i></div>${t.stats.score}%</div></td>
      <td><span class="ver ${verd(t.stats)}">${VERD[verd(t.stats)]}</span></td><td>${new Date(t.created).toLocaleDateString("ru-RU")}</td></tr>`).join("") || `<tr><td colspan="12" class="empty">Стажёров нет. Они появятся после регистрации.</td></tr>`;
    $("#tb").querySelectorAll("tr[data-id]").forEach(tr => tr.onclick = () => traineeModal(+tr.dataset.id));
  };
  $("#tq").oninput = $("#tf").onchange = draw; draw();
}
async function traineeModal(id) {
  const d = await api("/trainees/" + id), u = d.user, st = d.stats, A = S.me.role === "admin";
  const v = verd(st);
  const verdText = { ready: "Стажёр готов к работе. Можно выдавать рабочий логин и пароль.", talk: "Нужно поговорить со стажёром — провести беседу / контрольный обзвон.", retrain: "Стажёр направляется на переобучение.", nodata: "За последнюю неделю звонков не было — оценка невозможна." }[v];
  const part = (l, val, w) => `<div class="flex" style="font-size:11px;margin-top:5px"><span style="width:170px">${l} <span class="mut">(${w}%)</span></span><div class="bar" style="flex:1"><i style="width:${val}%"></i></div><b style="width:38px;text-align:right">${val}%</b></div>`;
  modal(`${esc(u.fio)} <span class="mut" style="margin-left:8px;font-weight:400">${esc(u.login)}</span>`, `
   <div class="grid" style="grid-template-columns:240px 1fr;gap:14px">
    <div class="card" style="text-align:center"><div class="mut">Итог за неделю</div><div style="font-size:46px;font-weight:800;color:${v === "ready" ? "#3ddc97" : v === "talk" ? "var(--orange)" : "#ff6b80"}">${st.score}%</div><span class="ver ${v}">${VERD[v]}</span><div style="font-size:11px;margin-top:10px">${verdText}</div></div>
    <div class="card"><b>Из чего складывается оценка</b>${part("Принятые звонки", st.parts.answerRate, 20)}${part("Оценка модератора", st.parts.rating, 35)}${part("Звонок → заказ", st.parts.orderRate, 20)}${part("Объём (цель " + S.settings.weeklyTarget + "/нед.)", st.parts.volume, 15)}${part("Длительность разговора", st.parts.talk, 10)}
      <div class="mut" style="font-size:11px;margin-top:6px">Каждое нарушение за неделю: −5%. Нарушений за неделю: <b style="color:var(--red)">${st.week.violations}</b></div></div></div>
   <div class="cards" style="padding:12px 0">${[[st.today, "Звонков сегодня"], [st.avgPerDay, "В среднем в день"], [st.month, "Звонков за месяц"], [fmtDur(st.monthAvgTalk), "Средний разговор"], [st.week.avgRating ?? "—", "Средняя оценка (нед.)"], [st.week.missed + st.week.declined, "Пропущено/отклонено (нед.)"], [st.orders, "Создано заказов"], [st.violationsTotal, "Нарушений всего"]].map(([a, b]) => `<div class="card"><div class="v">${a}</div><div class="l">${b}</div></div>`).join("")}</div>
   <div class="box" style="margin:0 0 10px"><b>Данные стажёра</b><div class="grid g3" style="margin-top:8px">
     <div><label>Логин</label><input id="eL" value="${esc(u.login)}" ${A ? "" : "disabled"}></div>${A ? `<div><label>Пароль</label><input id="eP" value="${esc(u.password)}"></div>` : ""}<div><label>Телефон</label><input id="ePh" value="${esc(u.phone)}" ${A ? "" : "disabled"}></div>
     <div><label>Смена</label><input id="eS" value="${esc(u.shift)}" ${A ? "" : "disabled"}></div><div><label>Выходные (0=Вс … 6=Сб)</label><input id="eO" value="${(u.daysOff || []).join(",")}" ${A ? "" : "disabled"}></div></div>
     ${A ? `<div class="flex" style="margin-top:10px"><button class="btn blue sm" id="save">Сохранить</button><button class="btn sm" id="blk">${u.blocked ? "Разблокировать" : "Заблокировать"}</button><button class="btn sm red" id="delU">Удалить</button></div>` : ""}</div>
   ${A ? `<div class="box" style="margin:0 0 10px;border-color:${u.graduated ? "var(--green)" : "#888"}"><b>🎓 Выдать доступ к настоящей системе</b><div class="grid g3" style="margin-top:8px;align-items:end"><div><label>Рабочий логин</label><input id="rL" value="${esc(u.realLogin)}" placeholder="${esc(u.login)}"></div><div><label>Рабочий пароль</label><input id="rP" value="${esc(u.realPassword)}"></div>
     <button class="btn ${u.graduated ? "" : "green"}" id="grad">${u.graduated ? "Отозвать доступ" : "Выдать доступ"}</button></div>${u.graduated ? `<div style="color:#3ddc97;margin-top:6px">Доступ выдан — стажёр видит его на главной странице.</div>` : st.score < S.settings.ready ? `<div class="mut" style="margin-top:6px">⚠ Готовность ниже ${S.settings.ready}% — выдавайте на своё усмотрение.</div>` : ""}</div>` : ""}
   <div class="box" style="margin:0 0 10px"><div class="flex"><b>Нарушения</b><button class="btn sm red ml" id="addV">+ Нарушение</button></div>
     <table style="margin-top:6px">${d.violations.map(x => `<tr><td>${fmtDT(x.at)}</td><td><b>${esc(x.type)}</b></td><td style="white-space:normal">${esc(x.note)}</td><td class="mut">${esc(x.byName)}</td><td><button class="btn sm" data-dv="${x.id}">✕</button></td></tr>`).join("") || `<tr><td class="mut">Нарушений нет</td></tr>`}</table></div>
   <div class="box" style="margin:0 0 10px"><div class="flex"><b>Звонки и записи разговоров</b><button class="btn sm ml" id="sch">📅 График</button></div><div id="tc">${callsTable(d.calls, false)}</div></div>`, "", 980);
  bindCallsTable($("#tc"), () => traineeModal(id));
  $("#addV").onclick = () => violationModal(id, () => traineeModal(id));
  document.querySelectorAll("[data-dv]").forEach(b => b.onclick = async () => { await api("/violations/" + b.dataset.dv, { method: "DELETE" }); traineeModal(id); });
  $("#sch").onclick = () => { const o = modal("График: " + esc(u.fio), `<div id="schB" style="height:70vh;display:flex;flex-direction:column"></div>`, "", 980); schedulePage($("#schB"), id); };
  if (A) {
    $("#save").onclick = async () => { await api("/trainees/" + id, { method: "PATCH", body: { login: $("#eL").value, password: $("#eP").value, phone: $("#ePh").value, shift: $("#eS").value, daysOff: $("#eO").value.split(",").map(x => x.trim()).filter(x => x !== "").map(Number) } }); toast("Сохранено"); traineeModal(id); if (S.tab === "trainees") page(); };
    $("#blk").onclick = async () => { await api("/trainees/" + id, { method: "PATCH", body: { blocked: !u.blocked } }); traineeModal(id); page(); };
    $("#delU").onclick = async () => { if (!confirm("Удалить стажёра " + u.fio + "?")) return; await api("/trainees/" + id, { method: "DELETE" }); closeModal(); page(); };
    $("#grad").onclick = async () => {
      if (!u.graduated && (!$("#rL").value || !$("#rP").value)) return toast("Введите рабочий логин и пароль", true);
      await api("/trainees/" + id, { method: "PATCH", body: { realLogin: $("#rL").value, realPassword: $("#rP").value, graduated: !u.graduated } }); toast(u.graduated ? "Доступ отозван" : "Доступ выдан"); traineeModal(id); page();
    };
  }
}
const VTYPES = ["Пропуск звонка", "Грубость с клиентом", "Неверный адрес", "Неверный тариф/цена", "Долгое оформление", "Опоздание", "Превышение перерыва", "Нарушение скрипта", "Другое"];
async function violationModal(uid, after) {
  const ts = uid ? null : await api("/trainees");
  const o = document.createElement("div"); o.className = "ov"; o.style.zIndex = 60;
  o.innerHTML = `<div class="modal" style="width:400px"><div class="mh">Нарушение</div><div class="mb grid">${ts ? `<div><label>Стажёр</label><select id="vU">${ts.map(t => `<option value="${t.id}">${esc(t.fio)} (${esc(t.login)})</option>`).join("")}</select></div>` : ""}
    <div><label>Тип</label><select id="vT">${VTYPES.map(t => `<option>${t}</option>`).join("")}</select></div><div><label>Комментарий</label><textarea id="vN"></textarea></div></div>
    <div class="mf"><button class="btn" id="vC">Отмена</button><button class="btn red" id="vS">Выставить</button></div></div>`;
  document.body.append(o);
  o.querySelector("#vC").onclick = () => o.remove();
  o.querySelector("#vS").onclick = async () => { await api("/violations", { body: { uid: uid || +o.querySelector("#vU").value, type: o.querySelector("#vT").value, note: o.querySelector("#vN").value } }); o.remove(); toast("Нарушение выставлено"); after ? after() : page(); };
}
async function violationsPage(p) {
  const vs = await api("/violations");
  p.innerHTML = `<div class="toolbar"><button class="btn red sm" id="nv">+ Выставить нарушение</button><span class="pill ml">${vs.length}</span></div>
  <div class="scroll"><table><tr><th>Дата</th><th>Стажёр</th><th>Тип</th><th>Комментарий</th><th>Кто выставил</th><th></th></tr>${vs.map(v => `<tr><td>${fmtDT(v.at)}</td><td>${esc(v.name)}</td><td><b>${esc(v.type)}</b></td><td style="white-space:normal">${esc(v.note)}</td><td>${esc(v.byName)}</td><td><button class="btn sm" data-d="${v.id}">✕</button></td></tr>`).join("") || `<tr><td colspan="6" class="empty">Нарушений нет</td></tr>`}</table></div>`;
  $("#nv").onclick = () => violationModal();
  p.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => { await api("/violations/" + b.dataset.d, { method: "DELETE" }); page(); });
}

// ================= Админ =================
async function dashPage(p) {
  const d = await api("/dashboard");
  p.innerHTML = `<div class="scroll" style="padding:6px"><div class="cards">${[[d.trainees, "Всего стажёров"], [d.online, "Сейчас в сети"], [d.ready, "Готовы принять звонок"], [d.inCall, "Идут звонки"], [d.callsToday, "Принято звонков сегодня"], [d.missedToday, "Пропущено сегодня"], [d.ordersToday, "Заказов сегодня"], [d.graduated, "Выпущено в систему"]].map(([a, b]) => `<div class="card"><div class="v">${a}</div><div class="l">${b}</div></div>`).join("")}</div>
  <div class="grid g2" style="padding:0 10px"><div class="box" style="margin:0"><b>Итоги стажёров за неделю</b>
    ${[["ready", `Готовы (≥${S.settings.ready}%)`, "var(--green)"], ["talk", `Нужна беседа (${S.settings.talk + 1}–${S.settings.ready - 1}%)`, "var(--orange)"], ["retrain", `Переобучение (≤${S.settings.talk}%)`, "var(--red)"], ["nodata", "Нет звонков за неделю", "#777"]].map(([k, l, c]) => `<div class="flex" style="margin-top:8px"><span style="width:240px">${l}</span><div class="bar" style="flex:1"><i style="width:${d.trainees ? d.verdicts[k] / d.trainees * 100 : 0}%;background:${c}"></i></div><b style="width:30px;text-align:right">${d.verdicts[k]}</b></div>`).join("")}</div>
   <div class="box" style="margin:0"><b>🏆 Лучшие стажёры</b>${d.top.map((t, i) => `<div class="flex" style="margin-top:7px;cursor:pointer" data-t="${t.id}">${i + 1}. ${esc(t.fio)} <span class="mut">${esc(t.login)}</span><b class="ml">${t.score}%</b></div>`).join("") || `<div class="mut">Пока нет данных</div>`}</div></div>
  <div class="box" style="margin:10px"><b>📢 Объявление всем</b><div class="flex" style="margin-top:8px"><input id="an" placeholder="Текст объявления — придёт всем онлайн и появится на главной"><button class="btn blue" id="anS">Отправить</button></div></div>
  <div class="box" style="margin:10px"><b>Журнал действий</b><div id="aud" style="max-height:220px;overflow:auto;font-size:12px"></div></div></div>`;
  p.querySelectorAll("[data-t]").forEach(e => e.onclick = () => traineeModal(+e.dataset.t));
  $("#anS").onclick = async () => { if (!$("#an").value.trim()) return; await api("/announce", { body: { text: $("#an").value } }); $("#an").value = ""; };
  api("/audit").then(a => { const e = $("#aud"); if (e) e.innerHTML = a.map(x => `<div><span class="mut">${fmtDT(x.at)}</span> ${esc(x.name)} — ${esc(x.action)}</div>`).join(""); });
}
async function staffPage(p) {
  const st = await api("/staff");
  p.innerHTML = `<div class="toolbar"><button class="btn blue sm" id="ns">+ Добавить модератора</button></div><div class="scroll"><table><tr><th>Роль</th><th>ФИО</th><th>Телефон</th><th>Логин</th><th>Пароль</th><th>Статус</th><th></th></tr>
  ${st.map(u => `<tr><td>${u.role === "admin" ? "Главный админ" : "Модератор"}</td><td>${esc(u.fio)}</td><td>${esc(u.phone)}</td><td>${esc(u.login)}</td><td>${esc(u.password)}</td><td><span class="dotS ${u.online ? "on" : ""}"></span>${u.blocked ? "заблокирован" : u.online ? "в сети" : "офлайн"}</td>
   <td><button class="btn sm" data-e="${u.id}">Изменить</button></td></tr>`).join("")}</table></div>`;
  $("#ns").onclick = () => staffModal();
  p.querySelectorAll("[data-e]").forEach(b => b.onclick = () => staffModal(st.find(u => u.id === +b.dataset.e)));
}
function staffModal(u) {
  modal(u ? "Изменить" : "Новый модератор", `<div class="grid g3"><div><label>Фамилия</label><input id="sL" value="${esc(u?.last || "")}"></div><div><label>Имя</label><input id="sF" value="${esc(u?.first || "")}"></div><div><label>Отчество</label><input id="sM" value="${esc(u?.middle || "")}"></div>
   <div><label>Телефон</label><input id="sP" value="${esc(u?.phone || "")}"></div><div><label>Логин ${u ? "" : "(пусто = авто)"}</label><input id="sLg" value="${esc(u?.login || "")}"></div><div><label>Пароль</label><input id="sPw" value="${esc(u?.password || "")}"></div>
   ${u ? "" : `<div><label>Роль</label><select id="sR"><option value="moderator">Модератор</option><option value="admin">Главный админ</option></select></div>`}</div>`,
    `${u && u.role !== "admin" ? `<button class="btn red" id="sD" style="margin-right:auto">Удалить</button><button class="btn" id="sB">${u.blocked ? "Разблокировать" : "Заблокировать"}</button>` : ""}<button class="btn" onclick="closeModal()">Отмена</button><button class="btn blue" id="sS">Сохранить</button>`, 600);
  $("#sS").onclick = async () => {
    const b = { last: $("#sL").value, first: $("#sF").value, middle: $("#sM").value, phone: $("#sP").value, login: $("#sLg").value, password: $("#sPw").value };
    if (u) await api("/trainees/" + u.id, { method: "PATCH", body: b }); else await api("/staff", { body: { ...b, role: $("#sR").value } });
    closeModal(); page();
  };
  $("#sD") && ($("#sD").onclick = async () => { if (!confirm("Удалить?")) return; await api("/trainees/" + u.id, { method: "DELETE" }); closeModal(); page(); });
  $("#sB") && ($("#sB").onclick = async () => { await api("/trainees/" + u.id, { method: "PATCH", body: { blocked: !u.blocked } }); closeModal(); page(); });
}
async function queuesPage(p) {
  const d = await api("/breaks");
  p.innerHTML = `<div class="toolbar"><b style="margin-right:auto">Очереди на перерыв</b></div><div class="scroll"><table><tr><th>Название</th><th>Минут</th><th>Мест</th><th>Занято</th><th>Ожидают</th><th></th></tr>
   ${d.queues.map(q => `<tr><td><input value="${esc(q.name)}" data-n="${q.id}"></td><td><input type="number" value="${q.minutes}" data-m="${q.id}" style="width:80px"></td><td><input type="number" value="${q.slots}" data-s="${q.id}" style="width:80px"></td><td>${q.busy}</td><td>${q.waiting}</td>
   <td><button class="btn sm blue" data-sv="${q.id}">Сохранить</button> <button class="btn sm" data-d="${q.id}">✕</button></td></tr>`).join("")}
   <tr><td><input id="qN" placeholder="Новая очередь"></td><td><input id="qM" type="number" value="10" style="width:80px"></td><td><input id="qS" type="number" value="1" style="width:80px"></td><td></td><td></td><td><button class="btn sm green" id="qA">Добавить</button></td></tr></table>
   <p class="mut" style="padding:10px">Если стажёр превышает время перерыва больше чем на 2 минуты — автоматически выставляется нарушение «Превышение перерыва».</p></div>`;
  p.querySelectorAll("[data-sv]").forEach(b => b.onclick = async () => { const i = b.dataset.sv; await api("/queues/" + i, { method: "PATCH", body: { name: $(`[data-n="${i}"]`).value, minutes: $(`[data-m="${i}"]`).value, slots: $(`[data-s="${i}"]`).value } }); toast("Сохранено"); page(); });
  p.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => { if (!confirm("Удалить очередь?")) return; await api("/queues/" + b.dataset.d, { method: "DELETE" }); page(); });
  $("#qA").onclick = async () => { await api("/queues", { body: { name: $("#qN").value, minutes: $("#qM").value, slots: $("#qS").value } }); page(); };
}
async function streetsPage(p) {
  S.streets = await api("/streets");
  const cities = [...new Set(S.streets.map(s => s.city))];
  p.innerHTML = `<div class="toolbar"><select id="sc" style="max-width:200px">${cities.map(c => `<option>${c}</option>`).join("")}</select><input id="sn" placeholder="ул. Новая / Ориентир: ТЦ ..." style="max-width:280px"><input id="sla" placeholder="широта (необяз.)" style="max-width:130px"><input id="slo" placeholder="долгота (необяз.)" style="max-width:130px"><button class="btn green sm" id="sa">Добавить адрес</button>
    <input id="sq" placeholder="Проверить поиск: напр. «ленина 45»" style="max-width:260px" class="ml"></div><div id="sqR" style="padding:0 10px"></div>
    <div class="scroll"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr));padding:6px">${cities.map(c => { const l = S.streets.filter(s => s.city === c); return `<div class="box" style="margin:0"><b>${c}</b> <span class="mut">(${l.length})</span><div style="max-height:260px;overflow:auto;margin-top:6px;font-size:12px">${l.map(s => `<div class="flex">${esc(s.name)}${s.custom ? ` <span class="ml mut" style="cursor:pointer" data-del='${esc(JSON.stringify({ city: s.city, name: s.name }))}'>✕</span>` : ""}</div>`).join("")}</div></div>`; }).join("")}</div></div>`;
  $("#sa").onclick = async () => { await api("/streets", { body: { city: $("#sc").value, name: $("#sn").value, lat: $("#sla").value, lng: $("#slo").value } }); toast("Адрес добавлен"); page(); };
  p.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { await api("/streets", { method: "DELETE", body: JSON.parse(b.dataset.del) }); page(); });
  $("#sq").oninput = e => { const r = searchAddr(e.target.value); $("#sqR").innerHTML = e.target.value ? `<div class="mut" style="font-size:12px">${r.fuzzy ? "Не найдено точно → похожие/соседние: " : "Найдено: "}${r.list.slice(0, 8).map(s => esc(s.city + ", " + s.name)).join(" · ")}${r.house ? ` (дом ${esc(r.house)})` : ""}</div>` : ""; };
}
async function settingsPage(p) {
  const s = S.settings;
  p.innerHTML = `<div class="scroll" style="padding:14px;max-width:640px"><div class="box"><b>Правила итоговой оценки</b><div class="grid g2" style="margin-top:10px">
    <div><label>«Готов», если готовность ≥ (%)</label><input id="s1" type="number" value="${s.ready}"></div><div><label>«Переобучение», если ≤ (%)</label><input id="s2" type="number" value="${s.talk}"></div>
    <div><label>Цель звонков в неделю</label><input id="s3" type="number" value="${s.weeklyTarget}"></div><div><label>Сколько секунд звонит телефон</label><input id="s4" type="number" value="${s.ringSeconds}"></div></div>
    <p class="mut" style="font-size:12px">Между этими значениями — «Нужна беседа» (обзвон). Оценка пересчитывается автоматически по последним 7 дням:<br>принятые звонки 20% · оценка модератора 35% · звонок→заказ 20% · объём 15% · длительность разговора 10% · каждое нарушение −5%.</p>
    <button class="btn blue" id="ss">Сохранить</button></div></div>`;
  $("#ss").onclick = async () => { S.settings = await api("/settings", { body: { ready: $("#s1").value, talk: $("#s2").value, weeklyTarget: $("#s3").value, ringSeconds: $("#s4").value } }); toast("Сохранено"); };
}

boot();
