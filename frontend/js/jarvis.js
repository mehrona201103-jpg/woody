/* Jarvis: команды браузеру от Woody (открыть ссылку, тема, камера…), картинки в ответах, напоминания,
   панель задач и быстрые команды. Всё, что касается устройства, идёт через Permissions. */
const Jarvis = (() => {
  const $ = (id) => document.getElementById(id);
  const THEME_KEY = "woody_theme";
  let timer = null, started = false;

  const TOOL_LABEL = {
    get_weather: "погода", web_search: "поиск в сети", fetch_url: "чтение страницы", calculate: "расчёт", get_datetime: "время",
    add_task: "задача", list_tasks: "задачи", complete_task: "задача", remember_fact: "запомнил", recall_facts: "память",
    list_files: "файлы", read_file: "файл", write_file: "файл сохранён", generate_image: "рисунок", device_action: "устройство", run_python: "код",
  };

  const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const CROSS = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const can = async (action, label) => { try { return await Permissions.ensure(action, label, "two"); } catch (_) { return false; } };

  // ---------------------------------------------------------------- быстрые команды (свои кнопки под приветствием)
  const QUICK_KEY = "woody_quick";
  const DEFAULT_QUICK = ["Что у меня в списке задач?", "Расскажи главные новости на сегодня", "Нарисуй неоновый город под дождём ночью",
    "Включи фокус на 25 минут и напомни про перерыв", "Включи неоновую тему"];
  function getQuick() {
    try { const v = JSON.parse(localStorage.getItem(QUICK_KEY) || "null"); if (Array.isArray(v)) return v.filter((x) => typeof x === "string" && x.trim()).slice(0, 12); } catch (_) { /* — */ }
    return DEFAULT_QUICK.slice();
  }
  function setQuick(list) { try { localStorage.setItem(QUICK_KEY, JSON.stringify(list.slice(0, 12))); } catch (_) { /* — */ } renderChips(); }
  function renderChips() {
    const box = $("chips"); if (!box) return;
    box.innerHTML = "";
    getQuick().forEach((q, i) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = q.length > 34 ? q.slice(0, 33) + "…" : q; b.title = q;
      b.style.setProperty("--i", i);
      b.onclick = () => { if (!Chat.busy) Chat.send(q, "text"); };
      box.appendChild(b);
    });
  }
  function briefing() {
    let city = ""; try { city = (localStorage.getItem("woody_city") || "").trim(); } catch (_) { /* — */ }
    Chat.send("Сделай мою сводку дня: " + (city ? `погода в городе ${city}, ` : "") + "мои задачи и напоминания на сегодня и три главные новости. Коротко, по пунктам.", "text");
  }

  // ---------------------------------------------------------------- тема
  function setTheme(name) {
    if (!["dark", "light", "neon"].includes(name)) name = "dark";
    document.documentElement.dataset.theme = name;
    try { localStorage.setItem(THEME_KEY, name); } catch (_) { /* приватный режим */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = { dark: "#060d24", light: "#eef3ff", neon: "#05010f" }[name];
  }
  try { setTheme(localStorage.getItem(THEME_KEY) || "dark"); } catch (_) { setTheme("dark"); }

  // ---------------------------------------------------------------- действия на устройстве
  const ACTIONS = {
    open_url: async (v, row) => { // браузеры блокируют окна без жеста пользователя — даём кнопку
      if (!/^https?:\/\//i.test(v)) return;
      const w = window.open(v, "_blank", "noopener");
      if (!w && row) addLink(row, v);
    },
    open_app: async (v, row) => {
      let a; try { a = JSON.parse(v); } catch (_) { return; }
      if (!(await can("apps", `Woody хочет открыть приложение «${a.label}» на этом устройстве.`))) { Chat.add("woody", `Открытие приложений запрещено. Разреши в Настройки → Разрешения.`); return; }
      openApp(a, row);
    },
    copy_to_clipboard: async (v) => { if (await can("clipboard", "Woody хочет скопировать текст в буфер обмена.")) { try { await navigator.clipboard.writeText(v); } catch (e) { console.error("[Jarvis clipboard]", e); } } },
    vibrate: async () => { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); },
    notify: async (v) => { await showNotification(v || "Woody"); },
    camera_on: async () => { if (Device.hooks.camera) await Device.hooks.camera(true); },
    camera_off: async () => { if (Device.hooks.camera) await Device.hooks.camera(false); },
    voice_mode: async () => { const b = $("btn-to-voice"); if (b) b.click(); },
    set_theme: async (v) => setTheme(v),
    new_chat: async () => { const b = $("nav-chat"); if (b) b.click(); },
    share_invite: async () => { if (Device.hooks.invite) Device.hooks.invite(); },
  };

  /** Открывает приложение через deep link; если не получилось — запасная веб-страница. */
  function openApp(a, row) {
    const ua = navigator.userAgent, android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const fb = a.web || (a.pkg ? "https://play.google.com/store/apps/details?id=" + a.pkg : "");
    let url = null;
    if (android) {
      if (a.pkg && a.scheme) url = `intent://${a.scheme === "https" ? "" : "app"}#Intent;scheme=${a.scheme};package=${a.pkg};${fb ? "S.browser_fallback_url=" + encodeURIComponent(fb) + ";" : ""}end`;
      else if (a.pkg) url = `intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${a.pkg};${fb ? "S.browser_fallback_url=" + encodeURIComponent(fb) + ";" : ""}end`;
      else url = a.ios || a.web;       // tel:, sms:
    } else if (ios) url = a.ios || a.web;
    else url = a.desktop || a.web;
    if (!url) { if (fb) window.open(fb, "_blank", "noopener"); return; }
    const t0 = Date.now(); let left = false;
    const mark = () => { left = true; };
    window.addEventListener("blur", mark, { once: true }); document.addEventListener("visibilitychange", mark, { once: true });
    if (/^https?:/i.test(url)) { const w = window.open(url, "_blank", "noopener"); if (!w && row) addLink(row, url); return; }
    const link = document.createElement("a"); link.href = url; link.style.display = "none"; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => {   // приложение не открылось (страница осталась на экране) — открываем сайт
      if (!left && !document.hidden && Date.now() - t0 < 4000 && a.web) { const w = window.open(a.web, "_blank", "noopener"); if (!w && row) addLink(row, a.web); }
    }, 1800);
  }

  async function showNotification(text) {
    if (!("Notification" in window)) return false;
    if (!(await can("notifications", "Woody хочет показывать уведомления."))) return false;
    if (Notification.permission !== "granted" && (await Notification.requestPermission()) !== "granted") return false;
    try {
      const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
      if (reg) await reg.showNotification("Woody", { body: text, icon: "/assets/icon-192.png" });
      else new Notification("Woody", { body: text, icon: "/assets/icon-192.png" });
      return true;
    } catch (e) { console.error("[Jarvis notify]", e); return false; }
  }

  function addLink(row, url) {
    const bub = row && row.querySelector(".bub"); if (!bub) return;
    const a = document.createElement("a"); a.className = "jv-link"; a.href = url; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "Открыть " + new URL(url).hostname; bub.appendChild(a);
  }

  /** Вызывается из chat.js после каждого ответа Woody. */
  function decorate(row, data) {
    if (!row || !data) return;
    const bub = row.querySelector(".bub");
    (data.images || []).forEach((src) => {
      const card = document.createElement("div"); card.className = "img-card";
      const img = document.createElement("img"); img.alt = "Картинка от Woody"; img.src = src;
      img.onclick = () => window.open(src, "_blank");
      const actions = document.createElement("div"); actions.className = "img-actions";
      const openBtn = document.createElement("button"); openBtn.type = "button";
      openBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M14 10l7-7M9 21H3a2 2 0 0 1-2-2V9"/><path d="M21 14v5a2 2 0 0 1-2 2H5"/></svg> Открыть';
      openBtn.onclick = () => window.open(src, "_blank");
      const dlBtn = document.createElement("button"); dlBtn.type = "button";
      dlBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg> Скачать';
      dlBtn.onclick = async () => {
        try {
          const a = document.createElement("a"); a.href = src; a.download = "woody-" + Date.now() + ".png"; a.target = "_blank";
          document.body.appendChild(a); a.click(); a.remove();
        } catch (e) { window.open(src, "_blank"); }
      };
      actions.append(openBtn, dlBtn);
      card.append(img, actions);
      bub.insertBefore(card, bub.firstChild);
    });
    const tools = [...new Set((data.tools || []).map((t) => TOOL_LABEL[t] || t))];
    if (tools.length) {
      const c = document.createElement("div"); c.className = "jv-tools";
      c.innerHTML = tools.map((t) => `<span>${esc(t)}</span>`).join("");
      bub.insertBefore(c, bub.firstChild);
    }
    (data.actions || []).forEach((a) => {
      const fn = ACTIONS[a.type]; if (!fn) return;
      Promise.resolve(fn(a.value || "", row)).catch((e) => console.error("[Jarvis action]", a.type, e));
    });
    if (data.tools && data.tools.some((t) => ["add_task", "complete_task"].includes(t))) refreshTasks();
  }

  // ---------------------------------------------------------------- напоминания
  async function poll() {
    try {
      const due = await Api.request("/jarvis/due");
      for (const t of due) {
        const ok = await showNotification("Напоминание: " + t.title);
        Chat.add("woody", "Напоминание: " + t.title);
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      }
      if (due.length) refreshTasks();
    } catch (_) { /* сеть или выход из аккаунта — попробуем в следующий раз */ }
  }

  // ---------------------------------------------------------------- задачи
  const panel = () => $("tasks"), listEl = () => $("tasks-list");
  function fmtDue(iso) {
    if (!iso) return "";
    const d = new Date(iso); return d.toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  async function refreshTasks() {
    const box = listEl(); if (!box) return;
    let rows = [];
    try { rows = await Api.request("/jarvis/tasks"); } catch (e) { console.error("[Jarvis tasks]", e); box.textContent = "Не удалось загрузить задачи."; return; }
    box.innerHTML = "";
    if (!rows.length) { box.innerHTML = '<p class="jv-empty">Пока пусто. Напиши «напомни через 20 минут позвонить маме» — и задача появится здесь.</p>'; return; }
    rows.forEach((t) => {
      const li = document.createElement("div"); li.className = "jv-task" + (t.done ? " done" : "");
      li.innerHTML = `<button type="button" class="jv-check" aria-label="Выполнено">${t.done ? CHECK : ""}</button><div><b>${esc(t.title)}</b>${t.due_at ? `<small>${esc(fmtDue(t.due_at))}</small>` : ""}</div><button type="button" class="jv-del" aria-label="Удалить">${CROSS}</button>`;
      li.querySelector(".jv-check").onclick = async () => { await Api.request(`/jarvis/tasks/${t.id}/toggle`, { method: "POST" }); refreshTasks(); };
      li.querySelector(".jv-del").onclick = async () => { await Api.request(`/jarvis/tasks/${t.id}`, { method: "DELETE" }); refreshTasks(); };
      box.appendChild(li);
    });
  }
  function bindPanel() {
    $("nav-tasks").onclick = () => { $("scrim").click(); panel().classList.add("on"); refreshTasks(); };
    $("tasks-close").onclick = () => panel().classList.remove("on");
    $("tasks-form").onsubmit = async (e) => {
      e.preventDefault();
      const title = $("tasks-title").value.trim(); if (!title) return;
      const mins = parseFloat($("tasks-mins").value);
      try { await Api.request("/jarvis/tasks", { method: "POST", body: JSON.stringify({ title, in_minutes: mins > 0 ? mins : null }) }); }
      catch (err) { console.error("[Jarvis task add]", err); return; }
      $("tasks-title").value = ""; $("tasks-mins").value = ""; refreshTasks();
    };
    renderChips();
    document.addEventListener("keydown", (e) => {   // «/» — быстрый фокус на поле ввода, Ctrl+K — новый чат
      const t = e.target, typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) { const ta = $("chat-input"); if (ta && $("chat-view").classList.contains("active")) { e.preventDefault(); ta.focus(); } }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); const b = $("nav-chat"); if (b) b.click(); }
    });
    document.querySelectorAll(".theme-dot").forEach((b) => { b.onclick = () => setTheme(b.dataset.theme); });
  }
  let bound = false;
  function start() {
    if (!bound) { bindPanel(); bound = true; }
    Api.request("/jarvis/status").then((st) => { window.__liveOK = !!st.live; }).catch(() => { window.__liveOK = false; });
    if (started) return; started = true;
    poll(); timer = setInterval(poll, 30000);
  }
  function stop() { started = false; if (timer) clearInterval(timer); timer = null; }

  return { start, stop, decorate, setTheme, refreshTasks, briefing, getQuick, setQuick, renderChips };
})();
