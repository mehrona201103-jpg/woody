/* Woody Face 3D — Three.js. Живое объёмное лицо в голосовом режиме.
   Эмоции и рот синхронизируются с Face (2D-движок остаётся для мини-аватаров). */
const Face3D = (() => {
  let THREE, renderer, scene, camera, root, canvas, raf = 0, ready = false, reduced = false;
  let head, eyeL, eyeR, pupilL, pupilR, browL, browR, mouth, glowRing, particles;
  let emotion = "neutral", activity = "idle", mouthLevel = 0, talk = false;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const target = {
    lid: 0, smile: 0.1, open: 0, browY: 0, browTilt: 0, scale: 1,
  };
  const cur = { ...target };
  const EM = {
    neutral:   { lid: 0,    smile: .12, open: 0,   browY: 0,   browTilt: 0,  scale: 1 },
    listening: { lid: 0,    smile: .08, open: 0,   browY: -0.04, browTilt: -0.05, scale: 1.04 },
    thinking:  { lid: .18,  smile: -.05, open: 0,  browY: -0.02, browTilt: 0.12, scale: 1 },
    speaking:  { lid: 0,    smile: .22, open: 0,   browY: -0.02, browTilt: 0, scale: 1 },
    happy:     { lid: .15,  smile: 1,   open: 0,   browY: -0.04, browTilt: -0.08, scale: 1.02 },
    excited:   { lid: 0,    smile: 1,   open: .4,  browY: -0.08, browTilt: -0.1, scale: 1.08 },
    sad:       { lid: .28,  smile: -.9, open: 0,   browY: 0.03, browTilt: 0.2, scale: 1 },
    angry:     { lid: .32,  smile: -.35, open: 0,  browY: 0.05, browTilt: -0.28, scale: 1 },
    surprised: { lid: 0,    smile: 0,   open: .75, browY: -0.1, browTilt: 0, scale: 1.12 },
    confused:  { lid: .08,  smile: -.1, open: 0,   browY: -0.03, browTilt: 0.18, scale: 1 },
    sleepy:    { lid: .55,  smile: 0,   open: 0,   browY: 0.04, browTilt: 0, scale: 1 },
    laughing:  { lid: .4,   smile: 1,   open: .5,  browY: -0.06, browTilt: -0.05, scale: 1.05 },
    crying:    { lid: .35,  smile: -1,  open: .2,  browY: 0.04, browTilt: 0.22, scale: 1 },
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function mat(opts) {
    return new THREE.MeshStandardMaterial({
      color: opts.color || 0x0a1628,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.ei || 0,
      roughness: opts.rough ?? 0.45,
      metalness: opts.metal ?? 0.15,
      transparent: !!opts.opacity,
      opacity: opts.opacity ?? 1,
    });
  }

  function buildFace() {
    root = new THREE.Group();

    // Голова — слегка вытянутая сфера с тёмно-синим «стеклянным» тоном
    const headGeo = new THREE.SphereGeometry(1, 48, 48);
    head = new THREE.Mesh(headGeo, mat({
      color: 0x0c1a32, emissive: 0x0a3a55, ei: 0.25, rough: 0.35, metal: 0.2,
    }));
    head.scale.set(1, 1.08, 0.92);
    root.add(head);

    // Мягкое свечение-оболочка
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1.06, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0x3de0ff, transparent: true, opacity: 0.07, side: THREE.BackSide,
      })
    );
    shell.scale.copy(head.scale);
    root.add(shell);

    // Кольцо-ауры
    glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.018, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0x5ee7ff, transparent: true, opacity: 0.55 })
    );
    glowRing.rotation.x = Math.PI / 2.4;
    root.add(glowRing);

    // Глаза
    function makeEye(x) {
      const g = new THREE.Group();
      g.position.set(x, 0.18, 0.78);

      const white = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 24, 24),
        mat({ color: 0xf2f8ff, emissive: 0x88c8ff, ei: 0.08, rough: 0.25 })
      );
      g.add(white);

      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 20, 20),
        mat({ color: 0x1a5aad, emissive: 0x2a7fff, ei: 0.35, rough: 0.3 })
      );
      iris.position.z = 0.12;
      g.add(iris);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 16, 16),
        mat({ color: 0x020810, rough: 0.5 })
      );
      pupil.position.z = 0.18;
      g.add(pupil);

      const shine = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      shine.position.set(0.04, 0.05, 0.22);
      g.add(shine);

      // веко (полусфера сверху)
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.225, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        mat({ color: 0x0c1a32, emissive: 0x0a3a55, ei: 0.2, rough: 0.4 })
      );
      lid.rotation.x = Math.PI;
      lid.position.y = 0.02;
      lid.name = "lid";
      g.add(lid);

      g.userData = { iris, pupil, lid, white };
      return g;
    }
    eyeL = makeEye(-0.32);
    eyeR = makeEye(0.32);
    root.add(eyeL, eyeR);
    pupilL = eyeL.userData.pupil;
    pupilR = eyeR.userData.pupil;

    // Брови
    function makeBrow(x, flip) {
      const geo = new THREE.CapsuleGeometry(0.025, 0.28, 4, 8);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x5ee7ff }));
      m.position.set(x, 0.48, 0.85);
      m.rotation.z = flip * 0.15;
      return m;
    }
    browL = makeBrow(-0.32, 1);
    browR = makeBrow(0.32, -1);
    root.add(browL, browR);

    // Рот — тонкий torus-сегмент, масштабируем по open/smile
    const mouthGeo = new THREE.TorusGeometry(0.22, 0.028, 10, 32, Math.PI);
    mouth = new THREE.Mesh(mouthGeo, new THREE.MeshBasicMaterial({ color: 0x5ee7ff }));
    mouth.position.set(0, -0.32, 0.88);
    mouth.rotation.x = Math.PI;
    root.add(mouth);

    // Частицы вокруг
    const N = 48;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.5 + Math.random() * 0.9;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 1.6;
      pos[i * 3 + 2] = Math.sin(a) * r * 0.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x5ee7ff, size: 0.035, transparent: true, opacity: 0.55, sizeAttenuation: true })
    );
    root.add(particles);

    scene.add(root);
  }

  function applyEmotionTargets() {
    const e = EM[emotion] || EM.neutral;
    Object.assign(target, e);
    if (activity === "listening") Object.assign(target, EM.listening);
    if (activity === "thinking") Object.assign(target, EM.thinking);
    if (talk || activity === "speaking") {
      target.smile = Math.max(target.smile, 0.15);
    }
  }

  function tick(t) {
    if (!ready) return;
    const dt = 0.08;
    applyEmotionTargets();

    for (const k of Object.keys(target)) {
      cur[k] = lerp(cur[k], target[k], dt);
    }

    // взгляд
    look.x = lerp(look.x, look.tx, 0.1);
    look.y = lerp(look.y, look.ty, 0.1);

    // глаза / зрачки
    const gazeX = look.x * 0.04;
    const gazeY = look.y * 0.03;
    [eyeL, eyeR].forEach((eye, i) => {
      const side = i === 0 ? -1 : 1;
      eye.userData.iris.position.x = gazeX;
      eye.userData.iris.position.y = gazeY;
      eye.userData.pupil.position.x = gazeX * 1.2;
      eye.userData.pupil.position.y = gazeY * 1.2;
      // веко
      const lid = eye.userData.lid;
      lid.scale.y = clamp(1 - cur.lid * 1.6, 0.05, 1);
      lid.position.y = 0.02 + cur.lid * 0.08;
    });

    // брови
    browL.position.y = 0.48 + cur.browY;
    browR.position.y = 0.48 + cur.browY;
    browL.rotation.z = 0.15 + cur.browTilt;
    browR.rotation.z = -0.15 - cur.browTilt;

    // рот
    const open = Math.max(cur.open, talk ? mouthLevel * 0.7 : 0);
    mouth.scale.set(1 + cur.smile * 0.25, 0.55 + open * 1.4, 1);
    mouth.position.y = -0.32 - open * 0.06 + cur.smile * 0.02;
    mouth.rotation.z = cur.smile * 0.05;

    // голова / дыхание
    const breath = Math.sin(t * 0.0018) * 0.012;
    root.scale.setScalar(cur.scale * (1 + breath));
    root.rotation.y = Math.sin(t * 0.0007) * 0.08 + look.x * 0.15;
    root.rotation.x = look.y * 0.1 + Math.sin(t * 0.0011) * 0.02;

    glowRing.rotation.z = t * 0.0004;
    glowRing.material.opacity = 0.4 + Math.sin(t * 0.002) * 0.15;

    if (particles) {
      particles.rotation.y = t * 0.00015;
      particles.material.opacity = 0.35 + Math.sin(t * 0.0015) * 0.15;
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }

  function onResize() {
    if (!canvas || !renderer || !camera) return;
    const parent = canvas.parentElement;
    const w = parent.clientWidth || 320;
    const h = parent.clientHeight || 320;
    const size = Math.min(w, h, 480);
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  }

  async function loadThree() {
    if (window.THREE) { THREE = window.THREE; return; }
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
      s.onload = resolve;
      s.onerror = () => reject(new Error("Three.js load failed"));
      document.head.appendChild(s);
    });
    THREE = window.THREE;
  }

  async function init(container) {
    if (ready || !container) return false;
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      await loadThree();
    } catch (e) {
      console.warn("[Face3D]", e);
      return false;
    }

    canvas = document.createElement("canvas");
    canvas.id = "woody-3d";
    canvas.className = "woody-3d";
    canvas.setAttribute("aria-label", "Woody 3D");
    container.appendChild(canvas);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
    camera.position.set(0, 0.05, 3.4);

    const amb = new THREE.AmbientLight(0x6aa8ff, 0.55);
    const key = new THREE.DirectionalLight(0xffffff, 0.85);
    key.position.set(2, 3, 4);
    const fill = new THREE.DirectionalLight(0x3de0ff, 0.45);
    fill.position.set(-3, 1, 2);
    const rim = new THREE.PointLight(0x5ee7ff, 1.2, 8);
    rim.position.set(0, 0.5, 2.5);
    scene.add(amb, key, fill, rim);

    buildFace();
    onResize();
    window.addEventListener("resize", onResize);
    ready = true;

    // лёгкий idle-взгляд
    setInterval(() => {
      if (!ready) return;
      look.tx = (Math.random() - 0.5) * 1.2;
      look.ty = (Math.random() - 0.5) * 0.8;
    }, 2200 + Math.random() * 1500);

    raf = requestAnimationFrame(tick);
    return true;
  }

  function setEmotion(e) { if (EM[e]) emotion = e; }
  function setActivity(a) { activity = a || "idle"; talk = activity === "speaking"; }
  function setMouthLevel(v) { mouthLevel = clamp(+v || 0, 0, 1); }
  function startTalking() { talk = true; activity = "speaking"; }
  function stopTalking() { talk = false; if (activity === "speaking") activity = "idle"; mouthLevel = 0; }
  function lookAt(x, y) { look.tx = clamp(x, -1, 1) * 1.4; look.ty = clamp(y, -1, 1) * 1.0; }

  /** Подключаемся к 2D Face API — все вызовы дублируются в 3D. */
  function bridge() {
    if (typeof Face === "undefined") return;
    const wrap = (name, fn) => {
      const orig = Face[name];
      if (typeof orig !== "function") return;
      Face[name] = function (...args) {
        try { fn.apply(null, args); } catch (_) {}
        return orig.apply(Face, args);
      };
    };
    wrap("setEmotion", setEmotion);
    wrap("setActivity", setActivity);
    wrap("setMouthLevel", setMouthLevel);
    wrap("startTalking", startTalking);
    wrap("stopTalking", stopTalking);
    wrap("lookAt", (x, y) => lookAt(x, y));
    wrap("applyState", (s) => {
      if (!s) return;
      if (s.emotion) setEmotion(s.emotion);
      if (s.activity) setActivity(s.activity);
    });
  }

  function show(on) {
    if (!canvas) return;
    canvas.classList.toggle("on", !!on);
    const svg = document.getElementById("face");
    if (svg) svg.style.opacity = on ? "0" : "";
    if (svg) svg.style.pointerEvents = on ? "none" : "";
  }

  function destroy() {
    cancelAnimationFrame(raf);
    ready = false;
    window.removeEventListener("resize", onResize);
    if (renderer) renderer.dispose();
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  return { init, bridge, show, setEmotion, setActivity, setMouthLevel, startTalking, stopTalking, lookAt, destroy, get ready() { return ready; } };
})();
