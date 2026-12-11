// Синтезований звук: двигун, прямоток з вистрілами, свист електро, вереск гуми, удар.
(function () {
  const A = { ctx: null, on: false };
  function init() {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { A.ctx = new AC(); } catch (e) { return; }
    const c = A.ctx;
    A.master = c.createGain(); A.master.gain.value = 0.8; A.master.connect(c.destination);
    A.engBus = c.createGain(); A.engBus.gain.value = 0; A.engBus.connect(A.master);
    A.sfx = c.createGain(); A.sfx.gain.value = 0.8; A.sfx.connect(A.master);
    // двигун
    A.o1 = c.createOscillator(); A.o1.type = 'sawtooth';
    A.o2 = c.createOscillator(); A.o2.type = 'square';
    A.o3 = c.createOscillator(); A.o3.type = 'triangle';
    A.g1 = c.createGain(); A.g2 = c.createGain(); A.g3 = c.createGain();
    A.g1.gain.value = 0.5; A.g2.gain.value = 0.25; A.g3.gain.value = 0;
    A.shaper = c.createWaveShaper(); setDrive(2.5);
    A.lp = c.createBiquadFilter(); A.lp.type = 'lowpass'; A.lp.frequency.value = 900; A.lp.Q.value = 2;
    A.o1.connect(A.g1); A.o2.connect(A.g2); A.o3.connect(A.g3);
    A.g1.connect(A.shaper); A.g2.connect(A.shaper); A.g3.connect(A.lp);
    A.shaper.connect(A.lp); A.lp.connect(A.engBus);
    // шум (впуск, гума)
    const len = c.sampleRate * 1.5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A.noiseBuf = buf;
    A.noise = c.createBufferSource(); A.noise.buffer = buf; A.noise.loop = true;
    A.nbp = c.createBiquadFilter(); A.nbp.type = 'bandpass'; A.nbp.frequency.value = 1200; A.nbp.Q.value = 0.8;
    A.ng = c.createGain(); A.ng.gain.value = 0;
    A.noise.connect(A.nbp); A.nbp.connect(A.ng); A.ng.connect(A.engBus);
    A.sq = c.createBufferSource(); A.sq.buffer = buf; A.sq.loop = true;
    A.sqf = c.createBiquadFilter(); A.sqf.type = 'bandpass'; A.sqf.frequency.value = 1900; A.sqf.Q.value = 6;
    A.sqg = c.createGain(); A.sqg.gain.value = 0;
    A.sq.connect(A.sqf); A.sqf.connect(A.sqg); A.sqg.connect(A.sfx);
    // скрейп крила по асфальту
    A.scr = c.createBufferSource(); A.scr.buffer = buf; A.scr.loop = true;
    A.scrf = c.createBiquadFilter(); A.scrf.type = 'bandpass'; A.scrf.frequency.value = 3200; A.scrf.Q.value = 1.4;
    A.scrg = c.createGain(); A.scrg.gain.value = 0;
    A.scr.connect(A.scrf); A.scrf.connect(A.scrg); A.scrg.connect(A.sfx);
    for (const o of [A.o1, A.o2, A.o3, A.noise, A.sq, A.scr]) o.start();
    A.on = true;
  }
  function setDrive(k) {
    const n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(x * k); }
    A.shaper.curve = curve; A.drive = k;
  }
  function setVolumes(s) {
    if (!A.ctx) return;
    const m = s.mute ? 0 : s.volume;
    A.master.gain.setTargetAtTime(m, A.ctx.currentTime, 0.05);
    A.sfx.gain.setTargetAtTime(s.sfxVol, A.ctx.currentTime, 0.05);
    A.engVol = s.engVol;
  }
  let lastThr = 0, popCd = 0;
  // st: {rpm, throttle, load, slip, electric, cyl, loud (0..1), running}
  function engine(st, dt) {
    if (!A.on) return;
    const c = A.ctx, t = c.currentTime;
    const ev = (A.engVol == null ? 0.8 : A.engVol);
    if (!st.running) { A.engBus.gain.setTargetAtTime(0, t, 0.1); A.sqg.gain.setTargetAtTime(0, t, 0.05); return; }
    const rpm = Math.max(0, st.rpm);
    if (st.electric) {
      const f = 60 + rpm / 60 * 7;
      A.o1.frequency.setTargetAtTime(f * 0.5, t, 0.02); A.o2.frequency.setTargetAtTime(f, t, 0.02); A.o3.frequency.setTargetAtTime(f * 2.01, t, 0.02);
      A.g1.gain.setTargetAtTime(0.02, t, 0.05); A.g2.gain.setTargetAtTime(0.03, t, 0.05); A.g3.gain.setTargetAtTime(0.25 + st.throttle * 0.3, t, 0.05);
      A.lp.frequency.setTargetAtTime(3000 + rpm * 0.6, t, 0.05);
      A.ng.gain.setTargetAtTime(0.02 + st.throttle * 0.03, t, 0.05);
      A.engBus.gain.setTargetAtTime(ev * (0.12 + st.throttle * 0.25) * Math.min(1, rpm / 600 + 0.15), t, 0.05);
    } else {
      const fire = rpm / 60 * (st.cyl || 1) / (st.twoStroke ? 1 : 2);
      const f = Math.max(22, fire);
      A.o1.frequency.setTargetAtTime(f, t, 0.015);
      A.o2.frequency.setTargetAtTime(f * (st.twin ? 1.5 : 2) * 1.003, t, 0.015);
      A.o3.frequency.setTargetAtTime(f * 4, t, 0.015);
      const loud = st.loud || 0;
      if (Math.abs((A.drive || 0) - (2.5 + loud * 4)) > 0.2) setDrive(2.5 + loud * 4);
      A.g1.gain.setTargetAtTime(0.45, t, 0.05); A.g2.gain.setTargetAtTime(0.22 + (st.rough || 0.5) * 0.2, t, 0.05); A.g3.gain.setTargetAtTime(0.05, t, 0.05);
      A.lp.frequency.setTargetAtTime(380 + rpm * (0.09 + loud * 0.08) + st.throttle * (900 + loud * 1500), t, 0.03);
      A.ng.gain.setTargetAtTime((0.015 + st.throttle * 0.06) * (1 + loud), t, 0.05);
      A.nbp.frequency.setTargetAtTime(600 + rpm * 0.15, t, 0.05);
      A.engBus.gain.setTargetAtTime(ev * (0.16 + st.throttle * 0.22 + loud * 0.12), t, 0.04);
      // вистріли прямотоку при скиданні газу
      popCd -= dt;
      if (loud > 0 && lastThr > 0.6 && st.throttle < 0.2 && rpm > 5000 && popCd <= 0) { pop(0.5 + loud * 0.5); popCd = 0.12; st.onPop && st.onPop(); }
      if (loud > 0 && st.throttle < 0.1 && rpm > 6000 && Math.random() < dt * 6 * loud) { pop(0.3); st.onPop && st.onPop(); }
    }
    lastThr = st.throttle;
    A.sqg.gain.setTargetAtTime(Math.min(0.35, Math.max(0, st.slip - 0.8) * 0.06), t, 0.04);
  }
  function burst(dur, freq, vol, type) {
    if (!A.on) return;
    const c = A.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = A.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(A.sfx); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function pop(v) { burst(0.09, 900, 0.5 * v); }
  function crash() { burst(1.2, 700, 1.1); burst(0.35, 160, 1.2); setTimeout(() => burst(0.8, 3000, 0.25, 'highpass'), 150); }
  function scrape(level, speed) {
    if (!A.on) return;
    const t = A.ctx.currentTime, l = Math.max(0, Math.min(1, level || 0));
    A.scrg.gain.setTargetAtTime(l * 0.5 * Math.min(1, 0.25 + (speed || 0) / 12), t, 0.03);
    A.scrf.frequency.setTargetAtTime(2400 + Math.min(20, speed || 0) * 90 + Math.random() * 600, t, 0.02);
  }
  function snap() { burst(0.25, 2400, 0.9, 'highpass'); burst(0.2, 300, 0.8); }
  function thump(v) { burst(0.18, 140, Math.min(1, v)); }
  function click() {
    if (!A.on) return;
    const c = A.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(440, t + 0.06);
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.1);
  }
  function cash() {
    if (!A.on) return;
    const c = A.ctx, t = c.currentTime;
    [1046, 1318, 1568].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.08, t + i * 0.07 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.15);
      o.connect(g); g.connect(A.sfx); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.2);
    });
  }
  window.Sound = { init, engine, setVolumes, crash, thump, click, cash, pop, scrape, snap, A };
})();
