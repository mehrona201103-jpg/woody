/* Woody Code (Ultra): отдельная страница-терминал. Woody пишет код, создаёт файл или папку проекта и упаковывает в ZIP. */
const WoodyCode = (() => {
  const $ = (id) => document.getElementById(id);
  const page = $("code-page"), term = $("cp-term"), ta = $("cp-ta"), run = $("cp-run");
  let busy = false, onExit = null, started = false;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(n / 1024)) + " КБ";

  function line(html, cls = "") {
    const d = document.createElement("div"); d.className = "cp-line " + cls; d.innerHTML = html;
    term.appendChild(d); term.scrollTop = term.scrollHeight; return d;
  }
  function welcome() {
    line('<b class="red">Woody Code</b> — агент-программист и собеседник.', "dim");
    line("«Создай …» → план, код, ZIP. Вопросы («как запустить?») → ответ без нового проекта.", "dim");
    line("Доработки текущего проекта — просто пиши. «/new» — с нуля.", "dim");
  }
  const EMBERS = Array.from({ length: 9 }, (_, i) => `<i style="--x:${8 + i * 10}%;--d:${(i * 0.37).toFixed(2)}s;--s:${(1.8 + (i % 4) * 0.5).toFixed(1)}s"></i>`).join("");
  const eye = (x) => `<g transform="translate(${x} 150)"><ellipse rx="21" ry="23" fill="#fff4ee"/><g class="dm-look"><circle r="14" fill="url(#dmI)"/><ellipse class="dm-slit" rx="3.2" ry="11" fill="#140000"/><circle cx="-4" cy="-6" r="3.4" fill="#fff"/></g><rect class="dm-lid" x="-23" y="-26" width="46" height="52" rx="14" fill="#2a0409"/></g>`;
  const DEMON = `<div class="dm"><div class="dm-embers">${EMBERS}</div><svg viewBox="0 0 240 250" class="dm-svg" aria-label="Woody Code">
    <defs>
      <linearGradient id="dmF1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6d0612"/><stop offset=".6" stop-color="#e11d2e"/><stop offset="1" stop-color="#ff6a2a"/></linearGradient>
      <linearGradient id="dmF2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d9202e"/><stop offset="1" stop-color="#ffb23d"/></linearGradient>
      <radialGradient id="dmI" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a"/><stop offset=".4" stop-color="#ff4a2c"/><stop offset=".85" stop-color="#a30c1c"/><stop offset="1" stop-color="#4a0510"/></radialGradient>
      <clipPath id="dmMc"><path d="M82 206 Q120 236 158 206 Q120 218 82 206Z"/></clipPath>
    </defs>
    <path class="dm-fl a" fill="url(#dmF1)" d="M120 6C134 58 214 90 214 164 214 222 174 248 120 248 66 248 26 222 26 164 26 120 62 104 70 58 88 80 104 72 120 6Z"/>
    <path class="dm-fl b" fill="url(#dmF2)" d="M120 44C130 82 186 106 186 170 186 216 158 238 120 238 82 238 54 216 54 170 54 138 80 122 86 90 100 104 112 98 120 44Z" opacity=".92"/>
    <g class="dm-face">
      ${eye(88)}${eye(152)}
      <path class="dm-brow l" d="M56 118 L106 140"/><path class="dm-brow r" d="M184 118 L134 140"/>
      <g class="dm-mouth"><path d="M82 206 Q120 236 158 206 Q120 218 82 206Z" fill="#1c0005"/><g clip-path="url(#dmMc)" fill="#fff"><path d="M88 208l6 11 6-10zM104 211l6 13 6-12zM122 212l6 13 6-12zM140 210l6 12 6-11z"/></g></g>
    </g></svg></div>`;
  function open(exitCb) {
    onExit = exitCb; document.body.classList.add("woody-code");
    page.classList.add("on", "cp-enter", "cp-evil");
    const slot = $("cp-face");
    if (slot) { slot.innerHTML = DEMON; slot.classList.remove("lg"); slot.classList.add("cp-demon-slot"); }
    if (typeof Face !== "undefined") { try { Face.setEmotion("angry"); } catch (_) {} }
    if (!started) { started = true; welcome(); }
    setTimeout(() => { page.classList.remove("cp-enter"); ta.focus(); }, 700);
  }
  function close() {
    page.classList.remove("on", "cp-enter", "cp-evil", "cp-working");
    document.body.classList.remove("woody-code");
    if (typeof Face !== "undefined") { try { Face.setEmotion("neutral"); Face.setActivity("idle"); } catch (_) {} }
    if (onExit) onExit();
  }
  function reset() { term.innerHTML = ""; started = false; }

  function fileCard(f) {
    const label = f.kind === "zip" ? `${f.files.length} файлов → ${esc(f.name)}` : esc(f.name);
    const list = f.files.map((x) => `<div class="cp-file">создан <span>${esc(x)}</span></div>`).join("");
    const box = line(list + `<button type="button" class="cp-dl">Скачать ${label} <small>${fmt(f.size)}</small></button>`, "cp-result");
    const btn = box.querySelector(".cp-dl");
    btn.onclick = async () => {
      btn.disabled = true;
      try { await Api.download("/code/download/" + f.id, f.name); btn.innerHTML = "Скачано " + esc(f.name); }
      catch (e) { btn.textContent = e.userMessage || "Не удалось скачать"; }
      btn.disabled = false;
    };
  }

  const ICON = { step: "·", plan: "›", ok: "+", warn: "!", err: "×" };
  let newProject = false;

  async function submit(text) {
    text = text.trim(); if (!text || busy) return;
    if (/^\/new\b/i.test(text)) { newProject = true; line("Новый проект: прошлый забыл. Опиши задачу.", "dim"); return; }
    busy = true; run.disabled = true; page.classList.add("cp-working");
    line('<span class="red">&gt;</span> ' + esc(text), "cp-user");
    Face.setActivity("thinking");
    let spin = null;
    try {
      const start = await Api.request("/code", { method: "POST", body: JSON.stringify({ text, new_project: newProject }) });
      newProject = false;
      if (start.error === "limit_exceeded") {
        if (window.__woodyOnLimit) window.__woodyOnLimit(start.reply, start.usage);
        line(esc(start.reply), "cp-err"); return;
      }
      spin = line('<span class="cp-spin"></span> Агент запущен…', "dim");
      let since = 0, result = null;
      for (let i = 0; i < 400; i++) {                         // до ~10 минут
        await new Promise((r) => setTimeout(r, 1500));
        const st = await Api.request(`/code/job/${start.job}?since=${since}`);
        for (const sp of st.steps) {
          spin.querySelector(".cp-spin") && (spin.innerHTML = "");
          const l = line(`<span class="st st-${sp.kind}">${ICON[sp.kind] || "·"}</span> ${esc(sp.text)}`, sp.kind === "err" ? "cp-err" : "");
          term.insertBefore(l, spin);
        }
        since = st.next;
        if (spin && !spin.innerHTML) spin.innerHTML = '<span class="cp-spin"></span> работаю…';
        term.scrollTop = term.scrollHeight;
        if (st.done) { result = st.result; break; }
      }
      spin.remove(); spin = null;
      if (!result) { line("Слишком долго. Попробуй упростить задачу.", "cp-err"); return; }
      if (result.reply) { const o = line(Rich.render(result.reply), "cp-out rich"); if (typeof Anim !== "undefined") Anim.reveal(o); }
      if (result.file) { fileCard(result.file); Face.setEmotion("happy"); }
      else if (result.chat) Face.setEmotion("happy");
      if (result.edited && !result.chat) line("Проект дорабатывается. Новая задача — «/new».", "dim");
    } catch (e) {
      if (spin) spin.remove();
      if (e.code !== "auth") line((e.code === "need_ultra" ? "Woody Code доступен на тарифе Ultra." : e.userMessage || "Не удалось подключиться к Woody."), "cp-err");
      Face.setEmotion("confused");
    } finally { busy = false; page.classList.remove("cp-working"); Face.setActivity("idle"); run.disabled = !ta.value.trim(); }
  }

  ta.oninput = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 160) + "px"; run.disabled = busy || !ta.value.trim(); };
  ta.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); $("cp-form").requestSubmit(); } };
  $("cp-form").onsubmit = (e) => { e.preventDefault(); const t = ta.value; ta.value = ""; ta.style.height = "auto"; run.disabled = true; submit(t); };
  $("cp-exit").onclick = close;
  return { open, close, reset };
})();
