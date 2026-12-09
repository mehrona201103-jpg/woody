/* Боковая панель: история чатов (как в ChatGPT) и групповые чаты. Woody состоит в каждой группе. */
const History = (() => {
  const $ = (id) => document.getElementById(id);
  const api = Api.request;
  let hooks = {}, chats = [];
  const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function renderChats() {
    const box = $("chat-list"); box.innerHTML = "";
    if (!chats.length) { box.innerHTML = '<p class="side-empty">Пока пусто — напиши Woody.</p>'; return; }
    for (const c of chats) {
      const row = document.createElement("div"); row.className = "side-row" + (c.id === Chat.chatId ? " active" : "");
      const b = document.createElement("button"); b.type = "button"; b.className = "side-item"; b.textContent = (c.shared ? "👥 " : "") + c.title; b.onclick = () => hooks.openChat && hooks.openChat(c.id, c.shared);
      const d = document.createElement("button"); d.type = "button"; d.className = "side-x"; d.setAttribute("aria-label", "Удалить чат"); d.innerHTML = X;
      d.onclick = async (e) => { e.stopPropagation(); if (hooks.confirmDelete && !(await hooks.confirmDelete("Удалить этот чат?"))) return; try { await api(`/chats/${c.id}`, { method: "DELETE" }); if (c.id === Chat.chatId) Chat.newChat(); refresh(); } catch (_) { /* — */ } };
      row.append(b, d); box.append(row);
    }
  }
  async function refresh() { try { chats = await api("/chats"); renderChats(); } catch (_) { /* — */ } }
  return { init(h) { hooks = h; }, refresh, render: renderChats, reset() { chats = []; $("chat-list").innerHTML = ""; } };
})();

const Groups = (() => {
  const $ = (id) => document.getElementById(id);
  const api = Api.request;
  let list = [], cur = null, members = {}, me = 0, lastId = 0, timer = 0, ticks = 0, seen = new Set(), sending = false, hooks = {};
  const log = $("grp-log"), scroller = $("grp-scroll");

  // ---------- маленькое окно с полем ввода
  function ask({ title, placeholder, ok, maxlength = 60, submit, suggest = false }) {
    return new Promise((resolve) => {
      const m = $("ask"), inp = $("ask-input"), err = $("ask-error"), okb = $("ask-ok");
      $("ask-title").textContent = title; inp.placeholder = placeholder || ""; inp.maxLength = maxlength; inp.value = ""; err.textContent = ""; okb.textContent = ok || "OK";
      m.classList.remove("hidden"); setTimeout(() => inp.focus(), 60);
      let suggestionBox = m.querySelector(".user-suggestions");
      if (suggestionBox) suggestionBox.remove();
      if (suggest) { suggestionBox = document.createElement("div"); suggestionBox.className = "user-suggestions"; inp.insertAdjacentElement("afterend", suggestionBox); }
      const close = (v) => { m.classList.add("hidden"); okb.onclick = $("ask-cancel").onclick = inp.onkeydown = inp.oninput = null; if (suggestionBox) suggestionBox.remove(); resolve(v); };
      const go = async () => {
        const v = inp.value.trim(); if (!v) return; okb.disabled = true; err.textContent = "";
        try { await submit(v); close(v); } catch (e) { err.textContent = e.userMessage || e.message || "Не получилось."; } finally { okb.disabled = false; }
      };
      okb.onclick = go; $("ask-cancel").onclick = () => close(null); inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
      if (suggest) {
        let seq = 0;
        inp.oninput = async () => {
          const q = inp.value.trim(), current = ++seq; suggestionBox.innerHTML = "";
          if (!q) return;
          try {
            const users = await api("/users/suggest?q=" + encodeURIComponent(q));
            if (current !== seq) return;
            users.forEach((u) => { const b = document.createElement("button"); b.type = "button"; b.className = "suggest-user"; b.textContent = u.name; b.onclick = () => { inp.value = u.name; suggestionBox.innerHTML = ""; }; suggestionBox.append(b); });
          } catch (_) { /* suggestions optional */ }
        };
      }
    });
  }

  // ---------- список групп в боковой панели
  function renderList() {
    const box = $("group-list"); box.innerHTML = "";
    if (!list.length) { box.innerHTML = '<p class="side-empty">Создай группу — как в WhatsApp. Woody будет внутри сразу.</p>'; return; }
    for (const g of list) {
      const b = document.createElement("button"); b.type = "button"; b.className = "side-row side-item grp" + (cur && cur.id === g.id ? " active" : "");
      const av = document.createElement("span"); av.className = "mini-av sm"; av.innerHTML = g.kind === "dm" ? Avatars.user(g.name, null) : Avatars.woody();
      const col = document.createElement("span"); col.className = "grp-meta";
      const title = document.createElement("b"); title.textContent = g.name;
      const prev = document.createElement("small"); prev.textContent = g.last_text || "Нет сообщений";
      col.append(title, prev);
      const meta = document.createElement("span"); meta.className = "grp-side";
      if (g.members && g.kind !== "dm") { const c = document.createElement("em"); c.textContent = g.members + " уч."; meta.append(c); }
      if (g.unread_count) { const badge = document.createElement("span"); badge.className = "unread-badge"; badge.textContent = g.unread_count > 99 ? "99+" : String(g.unread_count); meta.append(badge); }
      b.append(av, col, meta);
      b.onclick = () => open(g.id); box.append(b);
    }
  }
  async function refresh() { try { const [groups, notices] = await Promise.all([api("/groups"), api("/notifications")]); list = groups.map(g => ({...g, unread_count:(notices.groups.find(n => n.group_id === g.id)||{}).count||0})); const badge=$("group-unread"); if(badge){badge.textContent=notices.unread>99?"99+":String(notices.unread||"");badge.classList.toggle("hidden",!notices.unread);} renderList(); } catch (_) { /* — */ } }
  setInterval(() => { if (!document.hidden) refresh(); }, 7000);

  async function create() {
    let made = null;
    await ask({ title: "Название группы", placeholder: "Например: Семья", ok: "Создать", submit: async (v) => { made = await api("/groups", { method: "POST", body: JSON.stringify({ name: v }) }); } });
    if (made) { await refresh(); open(made.id); }
  }

  // ---------- экран группы
  function senderOf(id) { return id === null ? { name: "Woody", woody: true } : members[id] || { name: "Участник" }; }

  function addMsg(m) {
    if (seen.has(m.id)) return; seen.add(m.id); lastId = Math.max(lastId, m.id);
    const who = senderOf(m.user_id), mine = m.user_id === me;
    const row = document.createElement("div"); row.className = "msg grp-msg " + (mine ? "user" : "woody");
    if (!mine) { const av = document.createElement("div"); av.className = "mini-av"; av.innerHTML = who.woody ? Avatars.woody() : Avatars.user(who.name, who.picture); row.append(av); }
    const bub = document.createElement("div"); bub.className = "bub";
    if (!mine) { const n = document.createElement("div"); n.className = "who"; n.textContent = who.name; bub.append(n); }
    const body = document.createElement("div"); body.className = "rich";
    if (who.woody) body.innerHTML = Rich.render(m.text); else body.textContent = m.text;
    bub.append(body); row.append(bub); log.append(row);
  }
  const bottom = (smooth = true) => requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? "smooth" : "auto" }));
  function notifyGroup(message) {
    const oldTitle = document.title;
    document.title = "● Новое сообщение · " + oldTitle.replace(/^● Новое сообщение · /, "");
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      const who = senderOf(message.user_id);
      const n = new Notification(cur ? cur.name : "Сообщение в группе", { body: `${who.name}: ${message.text.slice(0, 120)}`, icon: "/assets/icon-192.png", tag: `woody-group-${cur ? cur.id : 0}` });
      n.onclick = () => { window.focus(); n.close(); };
    }
    if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
  }

  function renderHeader(info) {
    members = {}; for (const u of info.members) members[u.id] = u;
    const count = 1 + (info.members ? info.members.length : 0);
    $("grp-name").textContent = info.name;
    const dm = info.kind === "dm";
    $("grp-add").classList.toggle("hidden", dm);
    $("grp-input").placeholder = dm ? "Личное сообщение…" : "Написать в группу…";
    $("grp-note").textContent = dm ? "Личная переписка. Напиши «Woody, …» — и Woody ответит вам обоим." : "Woody есть в каждой группе и отвечает всем одинаково.";
    const sub = document.getElementById("grp-sub");
    if (sub) sub.textContent = dm ? "личные сообщения" : count + " участник" + (count === 1 ? "" : count < 5 ? "а" : "ов");
    const faces = ['<span class="st">' + Avatars.woody() + "</span>", ...info.members.slice(0, 4).map((u) => '<span class="st">' + Avatars.user(u.name, u.picture) + "</span>")];
    $("grp-avatars").innerHTML = faces.join("");
    $("grp-members").innerHTML = '<span class="chip">' + Avatars.woody() + "<b>Woody</b> <small>· бот</small></span>" +
      info.members.map((u) => '<span class="chip">' + Avatars.user(u.name, u.picture) + "<b>" + Avatars.esc(u.name) + "</b>" + (u.id === me ? " <small>· ты</small>" : "") + "</span>").join("");
  }

  async function open(id) {
    if (window.enableWoodyPush) window.enableWoodyPush();
    clearInterval(timer); seen = new Set(); lastId = 0; log.innerHTML = "";
    try {
      const info = await api(`/groups/${id}`); cur = { id, name: info.name, kind: info.kind }; me = info.me; renderHeader(info);
      for (const m of await api(`/groups/${id}/messages`)) addMsg(m);
    } catch (e) { console.error("[Woody group]", e); return; }
    renderList(); if (hooks.show) hooks.show(); bottom(false); refresh();
    ticks = 0; timer = setInterval(poll, 3000);
  }
  async function poll() {
    if (!cur) return;
    try {
      const fresh = await api(`/groups/${cur.id}/messages?after=${lastId}`);
      if (fresh.length) {
        const incoming = fresh.filter((m) => m.user_id !== me);
        for (const m of fresh) addMsg(m);
        if (incoming.length) notifyGroup(incoming[incoming.length - 1]);
        bottom();
      }
      if (++ticks % 5 === 0) renderHeader(await api(`/groups/${cur.id}`));
    } catch (_) { /* связь пропала — попробуем в следующий раз */ }
  }
  function close() { clearInterval(timer); timer = 0; cur = null; renderList(); }

  async function send(text) {
    if (sending || !cur || !text.trim()) return;
    sending = true;
    const dots = document.createElement("div"); dots.className = "msg woody"; dots.innerHTML = '<div class="mini-av">' + Avatars.woody() + '</div><div class="bub"><div class="typing"><i></i><i></i><i></i></div></div>';
    try {
      const gid = cur.id, p = api(`/groups/${gid}/messages`, { method: "POST", body: JSON.stringify({ text }) });
      log.append(dots); bottom();
      const msgs = await p; dots.remove(); for (const m of msgs) addMsg(m); bottom();
    } catch (e) { dots.remove(); const err = document.createElement("div"); err.className = "msg woody error"; err.innerHTML = '<div class="bub">' + Avatars.esc(e.userMessage || "Не удалось отправить.") + "</div>"; log.append(err); }
    finally { sending = false; }
  }

  async function addMember() {
    if (!cur) return;
    await ask({ title: "Имя человека в Woody", placeholder: "Начни вводить имя — появятся пользователи", ok: "Добавить участника", maxlength: 50, suggest: true,
      submit: async (v) => { const r = await api(`/groups/${cur.id}/members`, { method: "POST", body: JSON.stringify({ name: v }) }); renderHeader({ name: cur.name, kind: cur.kind, members: r.members }); } });
  }
  async function leave() { if (!cur) return; try { await api(`/groups/${cur.id}`, { method: "DELETE" }); } catch (_) { /* — */ } close(); await refresh(); }

  async function openDM() {
    let made = null;
    await ask({ title: "Написать человеку", placeholder: "Начни вводить имя — появятся пользователи", ok: "Открыть чат", maxlength: 50, suggest: true,
      submit: async (v) => { made = await api("/dm", { method: "POST", body: JSON.stringify({ name: v }) }); } });
    if (made) { await refresh(); open(made.id); }
  }

  // ---------- кнопки
  $("grp-new").onclick = create;
  $("grp-dm").onclick = openDM;
  $("grp-add").onclick = addMember;
  $("grp-back").onclick = () => { close(); if (hooks.back) hooks.back(); };
  $("grp-leave").onclick = async () => { if (hooks.confirmDelete && !(await hooks.confirmDelete("Выйти из группы?"))) return; await leave(); if (hooks.back) hooks.back(); };
  const ta = $("grp-input"), sb = $("grp-send");
  ta.oninput = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; sb.disabled = !ta.value.trim(); };
  ta.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); $("grp-form").requestSubmit(); } };
  $("grp-form").onsubmit = (e) => { e.preventDefault(); const t = ta.value.trim(); if (!t) return; ta.value = ""; ta.style.height = "auto"; sb.disabled = true; send(t); };

  return { init(h) { hooks = h; }, refresh, open, close, openDM, reset() { close(); list = []; renderList(); } };
})();
