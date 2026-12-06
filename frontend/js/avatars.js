/* Woody: только глаза + брови + рот, БЕЗ круга и без «головы». Более красивый и реалистичный вариант. */
const Avatars = (() => {
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COLORS = ["#8b5cf6", "#f472b6", "#34d399", "#fbbf24", "#fb7185", "#60a5fa", "#f97316", "#2dd4bf"];

  /** Лицо без головы: улучшенные брови, глаза с радужкой и бликами, выразительный рот. */
  let gid = 0;
  function woody(cls = "") {
    gid++;
    const id = "wg" + gid;
    return `<svg class="wface ${cls}" viewBox="0 0 100 80" aria-label="Woody">
      <defs>
        <radialGradient id="${id}-iris" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#3d8bfd"/>
          <stop offset="55%" stop-color="#1a4a8a"/>
          <stop offset="100%" stop-color="#0a1a2e"/>
        </radialGradient>
        <filter id="${id}-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <!-- брови -->
      <path class="wbrow bl" d="M16 20 Q31 9 45 19" stroke-linecap="round"/>
      <path class="wbrow br" d="M55 19 Q69 9 84 20" stroke-linecap="round"/>
      <!-- левый глаз -->
      <g class="weye el">
        <ellipse cx="30.5" cy="38" rx="13" ry="15" fill="#f8fbff" stroke="none"/>
        <ellipse cx="30.5" cy="38" rx="13" ry="15" fill="none" stroke="rgba(94,231,255,.25)" stroke-width="1.2"/>
        <circle class="wp" cx="32" cy="39.5" r="6.2" fill="url(#${id}-iris)" stroke="none"/>
        <circle cx="32" cy="39.5" r="2.6" fill="#050d18"/>
        <circle cx="34.2" cy="36.8" r="2.1" fill="#fff" opacity=".95"/>
        <circle cx="29.8" cy="41.5" r="0.9" fill="#fff" opacity=".45"/>
      </g>
      <!-- правый глаз -->
      <g class="weye er">
        <ellipse cx="69.5" cy="38" rx="13" ry="15" fill="#f8fbff" stroke="none"/>
        <ellipse cx="69.5" cy="38" rx="13" ry="15" fill="none" stroke="rgba(94,231,255,.25)" stroke-width="1.2"/>
        <circle class="wp" cx="68" cy="39.5" r="6.2" fill="url(#${id}-iris)" stroke="none"/>
        <circle cx="68" cy="39.5" r="2.6" fill="#050d18"/>
        <circle cx="70.2" cy="36.8" r="2.1" fill="#fff" opacity=".95"/>
        <circle cx="65.8" cy="41.5" r="0.9" fill="#fff" opacity=".45"/>
      </g>
      <!-- рот -->
      <path class="wmouth" d="M37 61 Q50 76 63 61" stroke-linecap="round"/>
    </svg>`;
  }

  /** Злой / хакерский вариант лица (красные тона, хмурые брови). */
  function woodyEvil(cls = "") {
    gid++;
    const id = "we" + gid;
    return `<svg class="wface evil ${cls}" viewBox="0 0 100 80" aria-label="Woody Evil">
      <defs>
        <radialGradient id="${id}-iris" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#ff5a5a"/>
          <stop offset="50%" stop-color="#b01020"/>
          <stop offset="100%" stop-color="#2a0508"/>
        </radialGradient>
      </defs>
      <path class="wbrow bl" d="M15 22 Q30 6 46 16" stroke="#ff4d4d"/>
      <path class="wbrow br" d="M54 16 Q70 6 85 22" stroke="#ff4d4d"/>
      <g class="weye el">
        <ellipse cx="30.5" cy="39" rx="13" ry="14" fill="#1a0508"/>
        <circle class="wp" cx="32.5" cy="40" r="6" fill="url(#${id}-iris)"/>
        <circle cx="32.5" cy="40" r="2.4" fill="#0a0000"/>
        <circle cx="34.5" cy="37.5" r="1.6" fill="#ffaaaa" opacity=".7"/>
      </g>
      <g class="weye er">
        <ellipse cx="69.5" cy="39" rx="13" ry="14" fill="#1a0508"/>
        <circle class="wp" cx="67.5" cy="40" r="6" fill="url(#${id}-iris)"/>
        <circle cx="67.5" cy="40" r="2.4" fill="#0a0000"/>
        <circle cx="69.5" cy="37.5" r="1.6" fill="#ffaaaa" opacity=".7"/>
      </g>
      <path class="wmouth" d="M36 64 Q50 54 64 64" stroke="#ff4d4d"/>
    </svg>`;
  }

  function colorFor(name) { let h = 0; for (const c of String(name || "?")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; }

  function user(name, picture) {
    const letter = esc((String(name || "?").trim()[0] || "?").toUpperCase());
    if (picture) return `<img class="uface" src="${esc(picture)}" alt="${esc(name)}" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;uface letter&quot; style=&quot;background:${colorFor(name)}&quot;>${letter}</span>'">`;
    return `<span class="uface letter" style="background:${colorFor(name)}">${letter}</span>`;
  }

  function fill(el, name, picture) { if (el) el.innerHTML = user(name, picture); }
  return { woody, woodyEvil, user, fill, esc };
})();

/* Заставка один раз за сессию — только лицо, без круга. */
const Splash = (() => {
  const el = document.getElementById("boot");
  const TOTAL = 2000;
  let started = performance.now(), timer = 0;
  const KEY = "woody_splash_done";
  const already = sessionStorage.getItem(KEY) === "1";

  el.innerHTML = '<div class="boot-woody">' + Avatars.woody("big") + "</div>";

  function play() {
    clearTimeout(timer);
    el.classList.remove("off", "play"); void el.offsetWidth; el.classList.add("play");
    started = performance.now();
    return new Promise((res) => { timer = setTimeout(() => { el.classList.add("off"); el.classList.remove("play"); sessionStorage.setItem(KEY, "1"); res(); }, TOTAL); });
  }
  function finish() {
    const wait = Math.max(0, TOTAL - (performance.now() - started));
    return new Promise((res) => setTimeout(() => { el.classList.add("off"); el.classList.remove("play"); sessionStorage.setItem(KEY, "1"); res(); }, wait));
  }

  if (already) el.classList.add("off");
  else el.classList.add("play");
  return { play, finish, skipped: already };
})();
