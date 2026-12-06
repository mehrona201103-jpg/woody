/* Анимации ответов: слова проявляются по очереди (чат и Woody Code), состояние «думает/говорит» — классами на body для всех режимов. */
const Anim = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Плавно проявляет слова внутри уже отрисованного ответа (код и ссылки не трогаем). */
  function reveal(root) {
    if (reduce || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.trim() && !n.parentElement.closest("pre,code,a,button,svg") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = []; let words = 0;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) { nodes.push(n); words += n.nodeValue.split(/\s+/).filter(Boolean).length; }
    if (!nodes.length || words > 320) return;           // длинные ответы показываем сразу — без лишней нагрузки
    const step = Math.min(38, 1500 / words);
    let i = 0;
    for (const node of nodes) {
      const frag = document.createDocumentFragment();
      for (const part of node.nodeValue.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const s = document.createElement("span"); s.className = "w"; s.textContent = part; s.style.animationDelay = (i++ * step | 0) + "ms"; frag.append(s);
      }
      node.replaceWith(frag);
    }
    setTimeout(() => root.querySelectorAll(".w").forEach((s) => { s.classList.remove("w"); s.style.animationDelay = ""; }), i * step + 700);
  }

  const body = document.body;
  if (typeof Face !== "undefined") {   // «думает» и «говорит» видны во всех режимах: чат, голос, Woody Code
    const setActivity = Face.setActivity, start = Face.startTalking, stop = Face.stopTalking;
    Face.setActivity = function (a, ...rest) { body.classList.toggle("is-thinking", a === "thinking"); return setActivity.call(Face, a, ...rest); };
    Face.startTalking = function (...a) { body.classList.add("is-talking"); return start.apply(Face, a); };
    Face.stopTalking = function (...a) { body.classList.remove("is-talking"); return stop.apply(Face, a); };
  }
  return { reveal };
})();
