/* OpenAI Live: голосовой разговор по WebRTC. Браузер шлёт микрофон, сервер (/api/live/session) обменивает SDP с OpenAI,
   ответ приходит голосом. Ключ остаётся на сервере. Если не вышло — приложение откатывается на обычный голосовой режим. */
const Live = (() => {
  let pc = null, stream = null, audioEl = null, actx = null, analyser = null, buf = null, raf = 0, on = false, cb = {};

  function level() {
    analyser.getByteTimeDomainData(buf);
    let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
    return Math.sqrt(sum / buf.length);
  }
  function watch(remote) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      analyser = actx.createAnalyser(); analyser.fftSize = 256; buf = new Uint8Array(analyser.fftSize);
      actx.createMediaStreamSource(remote).connect(analyser);
    } catch (e) { console.error("[Woody Live level]", e); return; }
    let talking = false, quiet = 0;
    const step = () => {
      const l = level();
      if (l > 0.02) { quiet = 0; if (!talking) { talking = true; Face.startTalking(); if (cb.onSpeaking) cb.onSpeaking(true); } Face.setMouthLevel(Math.min(1, l * 6)); }
      else if (talking && ++quiet > 18) { talking = false; Face.setMouthLevel(null); Face.stopTalking(); if (cb.onSpeaking) cb.onSpeaking(false); }
      raf = requestAnimationFrame(step);
    };
    step();
  }
  const gathered = () => new Promise((res) => {
    if (pc.iceGatheringState === "complete") return res();
    const done = () => { if (pc.iceGatheringState === "complete") res(); };
    pc.addEventListener("icegatheringstatechange", done);
    setTimeout(res, 2500);   // не ждём дольше: кандидатов обычно уже достаточно
  });

  /** handlers: onSpeaking(bool), onEnd(). Бросает ошибку с понятным текстом. */
  async function start(handlers = {}) {
    if (on) return;
    cb = handlers;
    if (!window.RTCPeerConnection || !navigator.mediaDevices) throw new Error("Браузер не умеет WebRTC.");
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { throw new Error("Браузер не дал доступ к микрофону. Разреши его в настройках сайта и нажми кнопку микрофона ещё раз."); }
    try {
      pc = new RTCPeerConnection();
      audioEl = new Audio(); audioEl.autoplay = true; audioEl.playsInline = true;
      pc.ontrack = (e) => { audioEl.srcObject = e.streams[0]; audioEl.play().catch(() => {}); watch(e.streams[0]); };
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      pc.onconnectionstatechange = () => { if (on && ["failed", "disconnected", "closed"].includes(pc.connectionState)) { stop(); if (cb.onEnd) cb.onEnd(); } };
      await pc.setLocalDescription(await pc.createOffer());
      await gathered();
      const r = await Api.request("/live/session", { method: "POST", body: JSON.stringify({ sdp: pc.localDescription.sdp }) });
      await pc.setRemoteDescription({ type: "answer", sdp: r.sdp });
      on = true;
    } catch (e) { console.error("[Woody Live]", e); stop(); throw new Error(e.userMessage || "Живой голос не запустился."); }
  }
  function stop() {
    on = false; cancelAnimationFrame(raf);
    try { if (stream) stream.getTracks().forEach((t) => t.stop()); } catch (_) { /* — */ }
    try { if (pc) pc.close(); } catch (_) { /* — */ }
    if (audioEl) { audioEl.srcObject = null; }
    stream = pc = audioEl = analyser = null;
    try { Face.setMouthLevel(null); Face.stopTalking(); } catch (_) { /* — */ }
  }
  function mute(m) { if (stream) stream.getAudioTracks().forEach((t) => { t.enabled = !m; }); }
  return { start, stop, mute, get active() { return on; } };
})();
