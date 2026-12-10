/* Woody Code — рабочее пространство разработчика (Pro: локальный запуск, Ultra: + деплой в Railway).
   Агент пишет проект, запускает его в терминале, читает логи, чинит и даёт ссылку. Команды: /run /stop /logs /test /deploy /sh /token /files /new /help */
const WoodyCode = (() => {
  const $ = (id) => document.getElementById(id);
  const page = $("code-page"), term = $("cp-term"), ta = $("cp-ta"), runBtn = $("cp-run");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(n / 1024)) + " КБ";
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* — */ } }, del: (k) => { try { localStorage.removeItem(k); } catch (_) { /* — */ } } };
  let busy = false, onExit = null, started = false, newProject = false, ws = { files: [], runs: [], plan: "pro" }, lastZip = null, poll = 0;

  const IC = {
    file: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    logs: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  };

  // ---------------------------------------------------------------- вывод
  function block(html, cls = "") {
    const d = document.createElement("div"); d.className = "cx-blk " + cls; d.innerHTML = html;
    term.appendChild(d); scroll(); return d;
  }
  function scroll() { requestAnimationFrame(() => { term.scrollTop = term.scrollHeight; }); }
  const note = (t, cls = "") => block(esc(t), "cx-note " + cls);

  function welcome() {
    const ex = [["Сайт-визитка", "Сделай красивый сайт-визитку для кофейни и запусти"], ["REST API", "Создай REST API на FastAPI для списка задач с сохранением в SQLite и запусти"], ["Telegram-бот", "Напиши Telegram-бота-напоминалку на Python"]];
    const d = block(`<div class="cx-hello"><h2>Что строим?</h2><p>Опиши задачу — я составлю план, напишу код всеми моделями, проверю, <b>запущу у себя</b> и пришлю ссылку. Не нравится — скажи, поправлю и перезапущу.</p>
      <div class="cx-ex">${ex.map((e, i) => `<button type="button" data-i="${i}"><b>${esc(e[0])}</b><span>${esc(e[1])}</span></button>`).join("")}</div>
      <p class="cx-muted">Команды: <code>/run</code> <code>/stop</code> <code>/logs</code> <code>/test</code> <code>/deploy</code> <code>/sh команда</code> <code>/files</code> <code>/new</code> <code>/help</code></p></div>`, "cx-welcome");
    d.querySelectorAll(".cx-ex button").forEach((b) => { b.onclick = () => { ta.value = ex[+b.dataset.i][1]; ta.oninput(); ta.focus(); }; });
  }

  // ---------------------------------------------------------------- состояние рабочей папки
  async function refreshWs() {
    try {
      ws = await Api.request("/code/workspace");
      $("cx-proj").textContent = ws.name ? "· " + ws.name : "";
      $("cx-plan").textContent = ws.plan === "ultra" ? "ULTRA" : "PRO";
      $("cx-dl").disabled = !ws.files.length;
      const tree = $("cx-tree");
      if (!ws.files.length) tree.innerHTML = '<p class="cx-muted">Проекта пока нет. Опиши, что создать.</p>';
      else {
        let lastDir = null; let html = "";
        for (const f of ws.files) {
          const i = f.path.lastIndexOf("/"), dir = i >= 0 ? f.path.slice(0, i) : "", name = i >= 0 ? f.path.slice(i + 1) : f.path;
          if (dir !== lastDir) { if (dir) html += `<div class="cx-dir">${esc(dir)}/</div>`; lastDir = dir; }
          html += `<button type="button" class="cx-f${dir ? " in" : ""}" data-p="${esc(f.path)}">${IC.file}<span>${esc(name)}</span><small>${fmt(f.size)}</small></button>`;
        }
        tree.innerHTML = html;
        tree.querySelectorAll(".cx-f").forEach((b) => { b.onclick = () => viewFile(b.dataset.p); });
      }
      renderRuns();
    } catch (_) { /* нет связи */ }
  }
  function renderRuns() {
    const box = $("cx-runs"); const live = (ws.runs || []).filter((r) => r.alive);
    box.innerHTML = live.map((r) => `<a class="cx-chip live" href="${esc(r.path)}" target="_blank" rel="noopener" title="Открыть проект"><i></i>порт ${r.port} · ${Math.ceil(r.left / 60)} мин</a>`).join("");
    if (ws.deployed) box.innerHTML += `<a class="cx-chip" href="https://${esc(ws.deployed)}" target="_blank" rel="noopener">Railway</a>`;
  }

  async function viewFile(path) {
    try {
      const r = await Api.request("/code/file?path=" + encodeURIComponent(path));
      $("cx-vname").textContent = r.path;
      const lines = r.content.split("\n");
      $("cx-vcode").innerHTML = lines.map((l, i) => `<span class="ln">${i + 1}</span>${esc(l)}`).join("\n");
      $("cx-viewer").classList.remove("hidden"); $("cx-viewer").dataset.raw = r.content;
      page.classList.add("cx-viewing");
    } catch (e) { note(e.userMessage || "Не удалось открыть файл.", "err"); }
  }
  $("cx-vclose").onclick = () => { $("cx-viewer").classList.add("hidden"); page.classList.remove("cx-viewing"); };
  $("cx-vcopy").onclick = async () => { try { await Rich.copyText($("cx-viewer").dataset.raw || ""); $("cx-vcopy").textContent = "Скопировано"; setTimeout(() => { $("cx-vcopy").textContent = "Копировать"; }, 1500); } catch (_) { /* — */ } };

  // ---------------------------------------------------------------- карточки результата
  function filesCard(f, tree) {
    const list = (tree && tree.length ? tree : f.files || []).slice(0, 40);
    const box = block(`<div class="cx-card-h">${IC.file}<b>Файлы проекта</b><small>${(f.files || []).length} изм.</small></div>
      <div class="cx-flist">${list.map((x) => `<button type="button" class="cx-fl" data-p="${esc(x)}"><span class="plus">+</span>${esc(x)}</button>`).join("")}</div>
      <div class="cx-actions"><button type="button" class="cx-btn cx-dlb">Скачать ${esc(f.name)} <small>${fmt(f.size)}</small></button></div>`, "cx-card");
    box.querySelectorAll(".cx-fl").forEach((b) => { b.onclick = () => viewFile(b.dataset.p); });
    const dl = box.querySelector(".cx-dlb");
    dl.onclick = async () => { dl.disabled = true; try { await Api.download("/code/download/" + f.id, f.name); } catch (e) { note(e.userMessage || "Не удалось скачать.", "err"); } dl.disabled = false; };
    lastZip = f;
  }

  function runCard(run) {
    const abs = location.origin + run.path;
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? `http://localhost:${run.port}/` : null;
    const box = block(`<div class="cx-card-h"><span class="cx-dot ok"></span><b>Проект запущен</b><small>порт ${run.port} · ${esc(run.kind)}</small></div>
      <div class="cx-url"><a href="${esc(run.path)}" target="_blank" rel="noopener">${esc(abs)}</a></div>
      ${local ? `<div class="cx-muted">Локально: <a href="${esc(local)}" target="_blank" rel="noopener">${esc(local)}</a></div>` : ""}
      <div class="cx-actions">
        <a class="cx-btn" href="${esc(run.path)}" target="_blank" rel="noopener">${IC.ext} Открыть</a>
        <button type="button" class="cx-btn ghost" data-a="prev">${IC.eye} Предпросмотр</button>
        <button type="button" class="cx-btn ghost" data-a="copy">${IC.copy} Ссылка</button>
        <button type="button" class="cx-btn ghost" data-a="logs">${IC.logs} Логи</button>
        <button type="button" class="cx-btn danger" data-a="stop">${IC.stop} Стоп</button>
      </div><div class="cx-prev hidden"></div><pre class="cx-logs hidden"></pre>
      <div class="cx-muted">Работает до ${Math.ceil(run.left / 60)} мин. Скажи, что поменять, — исправлю и перезапущу.</div>`, "cx-card cx-runcard");
    const prev = box.querySelector(".cx-prev"), logs = box.querySelector(".cx-logs");
    box.querySelector('[data-a="prev"]').onclick = () => {
      if (prev.classList.toggle("hidden")) { prev.innerHTML = ""; return; }
      prev.innerHTML = `<iframe src="${esc(run.path)}" sandbox="allow-scripts allow-forms allow-popups allow-modals" loading="lazy" title="Предпросмотр"></iframe>`;
    };
    box.querySelector('[data-a="copy"]').onclick = async (e) => { try { await Rich.copyText(abs); e.currentTarget.lastChild.textContent = " Скопировано"; } catch (_) { /* — */ } };
    box.querySelector('[data-a="logs"]').onclick = async () => {
      if (!logs.classList.toggle("hidden")) { try { const r = await Api.request(`/code/runs/${run.id}/logs`); logs.textContent = r.logs || "(логов пока нет)"; logs.scrollTop = logs.scrollHeight; } catch (e) { logs.textContent = e.userMessage || "Не удалось получить логи."; } }
    };
    box.querySelector('[data-a="stop"]').onclick = async () => { try { await Api.request(`/code/runs/${run.id}/stop`, { method: "POST" }); box.querySelector(".cx-dot").className = "cx-dot off"; box.querySelector(".cx-card-h b").textContent = "Остановлен"; refreshWs(); } catch (e) { note(e.userMessage || "Не удалось остановить.", "err"); } };
  }

  function permCard(then) {
    const box = block(`<div class="cx-card-h"><span class="cx-dot warn"></span><b>Нужно разрешение</b></div>
      <p>Woody Code хочет <b>запустить проект в терминале</b> на сервере Woody: поставить зависимости и открыть программу по ссылке. Процесс идёт в ограниченной среде без доступа к данным Woody и сам выключится по таймеру.</p>
      <div class="cx-actions"><button type="button" class="cx-btn" data-d="ALLOW_ONCE">Разрешить один раз</button><button type="button" class="cx-btn ghost" data-d="ALLOW_ALWAYS">Разрешать всегда</button><button type="button" class="cx-btn danger" data-d="DENY">Не разрешать</button></div>`, "cx-card cx-perm");
    box.querySelectorAll("button[data-d]").forEach((b) => {
      b.onclick = async () => {
        box.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        try { await Api.request("/permissions/terminal", { method: "PUT", body: JSON.stringify({ decision: b.dataset.d }) }); } catch (e) { note(e.userMessage || "Не удалось сохранить.", "err"); return; }
        if (b.dataset.d === "DENY") { box.querySelector(".cx-actions").innerHTML = '<span class="cx-muted">Запрещено. Проект можно скачать ZIP-файлом.</span>'; return; }
        box.querySelector(".cx-actions").innerHTML = '<span class="cx-muted">Разрешено — запускаю…</span>';
        then();
      };
    });
  }

  function deployCard(d) {
    block(`<div class="cx-card-h"><span class="cx-dot ok"></span><b>Выложено в Railway</b></div>${d.url ? `<div class="cx-url"><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.url)}</a></div>` : ""}
      <div class="cx-muted">Первая сборка занимает 1–3 минуты — ссылка может открыться не сразу.</div>
      <div class="cx-actions">${d.url ? `<a class="cx-btn" href="${esc(d.url)}" target="_blank" rel="noopener">${IC.ext} Открыть</a>` : ""}${d.logs ? `<a class="cx-btn ghost" href="${esc(d.logs)}" target="_blank" rel="noopener">${IC.logs} Логи Railway</a>` : ""}</div>`, "cx-card");
  }

  // ---------------------------------------------------------------- работа агента
  const KIND = { step: "·", plan: "◆", ok: "✓", warn: "!", err: "✕" };
  async function runJob(payload) {
    busy = true; runBtn.disabled = true; page.classList.add("cx-working");
    const t0 = performance.now();
    const card = block(`<div class="cx-work-h"><span class="cx-spin"></span><b class="cx-work-t">Агент работает…</b><small class="cx-work-s"></small><span class="cx-caret">▾</span></div><div class="cx-steps"></div>`, "cx-work");
    const steps = card.querySelector(".cx-steps"), title = card.querySelector(".cx-work-t"), sec = card.querySelector(".cx-work-s");
    card.querySelector(".cx-work-h").onclick = () => card.classList.toggle("shut");
    const clock = setInterval(() => { sec.textContent = Math.round((performance.now() - t0) / 1000) + " с"; }, 500);
    let result = null, n = 0;
    try {
      const start = await Api.request("/code", { method: "POST", body: JSON.stringify(payload) });
      if (start.error === "limit_exceeded") { if (window.__woodyOnLimit) window.__woodyOnLimit(start.reply, start.usage); card.remove(); note(start.reply, "err"); return; }
      let since = 0;
      for (let i = 0; i < 500; i++) {
        await new Promise((r) => setTimeout(r, 1200));
        const st = await Api.request(`/code/job/${start.job}?since=${since}`);
        for (const sp of st.steps) {
          n++; const l = document.createElement("div"); l.className = "cx-step k-" + sp.kind;
          l.innerHTML = `<i>${KIND[sp.kind] || "·"}</i><span>${esc(sp.text)}</span>`; steps.appendChild(l);
          title.textContent = sp.text.length > 60 ? sp.text.slice(0, 58) + "…" : sp.text; scroll();
        }
        since = st.next;
        if (st.done) { result = st.result; break; }
      }
    } catch (e) {
      clearInterval(clock); card.remove();
      if (e.code !== "auth") note(e.code === "need_plan" ? "Woody Code доступен на тарифах Pro и Ultra." : e.userMessage || "Не удалось подключиться к Woody.", "err");
      busy = false; page.classList.remove("cx-working"); runBtn.disabled = !ta.value.trim(); return;
    }
    clearInterval(clock);
    card.querySelector(".cx-spin").outerHTML = '<span class="cx-dot ok"></span>';
    title.textContent = result ? `Готово · ${n} шаг.` : "Слишком долго"; card.classList.add("shut");
    if (!result) note("Слишком долго. Попробуй упростить задачу.", "err");
    else {
      if (result.reply) { const o = block(Rich.render(result.reply), "cx-out rich"); if (typeof Anim !== "undefined") Anim.reveal(o); }
      if (result.file) filesCard(result.file, result.tree);
      if (result.run) runCard(result.run);
      if (result.deploy) deployCard(result.deploy);
      if (result.need_permission === "terminal") permCard(() => submit("", { action: "run" }));
      if (result.need_token) note("Токен Railway: /token <твой токен>. Он хранится только в этом браузере.", "dim");
      if (result.need_plan === "ultra") note("Деплой в Railway — на тарифе Ultra.", "dim");
    }
    busy = false; page.classList.remove("cx-working"); runBtn.disabled = !ta.value.trim();
    refreshWs();
  }

  // ---------------------------------------------------------------- ввод и команды
  const HELP = ["`/run` — запустить проект и дать ссылку", "`/stop` — остановить", "`/logs` — показать логи", "`/test` — прогнать тесты", "`/check` — проверить, что запуск работает", "`/deploy` — выложить в Railway (Ultra)",
    "`/sh <команда>` — команда в терминале проекта", "`/token <токен>` — токен Railway (`/token clear` — забыть)", "`/files` — файлы проекта", "`/new` — начать новый проект", "`/clear` — очистить экран",
    "Обычным текстом: «сделай…», «добавь…», «поменяй кнопку на синюю» — я доработаю проект и перезапущу."];

  async function submit(text, extra = {}) {
    text = (text || "").trim();
    if (busy) return;
    if (text) block('<span class="cx-u">&#10095;</span> ' + esc(text), "cx-user");
    const m = text.match(/^\/(\w+)\s*(.*)$/s);
    if (m) {
      const c = m[1].toLowerCase(), arg = m[2].trim();
      if (c === "new") { newProject = true; note("Новый проект: прошлый забыл. Опиши задачу."); return; }
      if (c === "clear") { term.innerHTML = ""; return; }
      if (c === "help") { block(Rich.render(HELP.map((x) => "- " + x).join("\n")), "cx-out rich"); return; }
      if (c === "files") { await refreshWs(); note(ws.files.length ? ws.files.map((f) => f.path).join("\n") : "Проекта пока нет."); return; }
      if (c === "token") {
        if (arg === "clear" || !arg) { store.del("woody_railway_token"); note(arg ? "Токен Railway забыт." : "Использование: /token <токен Railway>. Он хранится только в этом браузере и отправляется лишь при деплое.", "dim"); }
        else { store.set("woody_railway_token", arg); note("Токен сохранён в этом браузере. Теперь /deploy выложит проект в твой аккаунт Railway.", "dim"); }
        return;
      }
      if (["run", "stop", "logs", "deploy", "test", "check"].includes(c)) return runJob({ text: "", action: c, railway_token: store.get("woody_railway_token") || undefined, ...extra });
      if (c === "sh") { if (!arg) { note("Использование: /sh <команда>", "dim"); return; } return runJob({ text: "/sh " + arg, action: "sh" }); }
    }
    const payload = { text, new_project: newProject, run: $("cx-autorun").checked, railway_token: store.get("woody_railway_token") || undefined, ...extra };
    if (!text && !payload.action) return;
    newProject = false; return runJob(payload);
  }

  ta.oninput = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 180) + "px"; runBtn.disabled = busy || !ta.value.trim(); updateChips(); };
  ta.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); $("cp-form").requestSubmit(); } };
  $("cp-form").onsubmit = (e) => { e.preventDefault(); const t = ta.value; ta.value = ""; ta.style.height = "auto"; runBtn.disabled = true; updateChips(); submit(t); };
  const CHIPS = [["/run", "Запустить"], ["/stop", "Стоп"], ["/logs", "Логи"], ["/test", "Тесты"], ["/check", "Чек"], ["/deploy", "Railway"], ["/new", "Новый"]];
  function updateChips() { $("cx-chips").classList.toggle("hidden", !!ta.value.trim() && !ta.value.startsWith("/")); }
  $("cx-chips").innerHTML = CHIPS.map((c) => `<button type="button" data-c="${c[0]}">${c[1]}</button>`).join("");
  $("cx-chips").querySelectorAll("button").forEach((b) => { b.onclick = () => submit(b.dataset.c); });

  $("cx-autorun").checked = store.get("woody_code_autorun") !== "0";
  $("cx-autorun").onchange = (e) => store.set("woody_code_autorun", e.target.checked ? "1" : "0");
  $("cx-dl").onclick = async () => { if (lastZip) { try { await Api.download("/code/download/" + lastZip.id, lastZip.name); } catch (e) { note(e.userMessage || "Не удалось скачать.", "err"); } } else note("Архив появится после следующего создания проекта.", "dim"); };
  $("cx-new").onclick = () => { newProject = true; note("Новый проект: прошлый забыл. Опиши задачу."); };
  const side = $("cx-side");
  $("cx-files-btn").onclick = () => side.classList.toggle("open");
  $("cx-side-x").onclick = () => side.classList.remove("open");

  function open(exitCb) {
    onExit = exitCb; document.body.classList.add("woody-code");
    page.classList.add("on");
    if (!started) { started = true; welcome(); }
    refreshWs(); clearInterval(poll); poll = setInterval(() => { if (!document.hidden) refreshWs(); }, 6000);
    setTimeout(() => ta.focus(), 250);
  }
  function close() {
    page.classList.remove("on", "cx-working"); document.body.classList.remove("woody-code"); clearInterval(poll); poll = 0;
    if (onExit) onExit();
  }
  function reset() { term.innerHTML = ""; started = false; lastZip = null; ws = { files: [], runs: [], plan: "pro" }; }
  $("cp-exit").onclick = close;
  return { open, close, reset };
})();
