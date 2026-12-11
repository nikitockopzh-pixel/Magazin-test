// Головна логіка: екрани, керування, ігровий цикл, гараж, налаштування, адмін-панель.
(function () {
  const D = window.GameData, P = window.Physics, DB = window.DrawBike, WD = window.World, S = window.Sound;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  let save = D.load();
  const ST = () => save.settings;
  const tr = k => { const L = D.L[ST().lang] || D.L.ua; return L[k] != null ? L[k] : (D.L.ua[k] != null ? D.L.ua[k] : k); };
  const BIKE = id => D.BIKES.find(b => b.id === id);
  const tuneOf = id => { if (!save.bikes[id]) save.bikes[id] = D.defaultTune(BIKE(id)); return save.bikes[id]; };
  const persist = () => D.save(save);
  const fmtMoney = n => '$' + Math.round(n).toLocaleString('uk-UA').replace(/,/g, ' ');
  const nameOf = o => (o.name && (o.name[ST().lang] || o.name.ua)) || '';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DEG = 180 / Math.PI;

  const G = {
    mode: 'menu', prev: 'menu', sim: null, bike: null, tune: null, spec: null,
    in: { throttle: 0, clutch: 0, brake: 0 }, keys: {}, gasHeld: false, gasSlider: false, clutchSrc: 'touch',
    earn: 0, crash: null, camX: 0, shake: 0, flame: 0, shiftCd: 0, demo: null, hintT: 0, lastTotal: 0, mult: 1,
    fps: 0, fpsT: 0, fpsN: 0, crashShown: false, clutchTouch: false, adminOk: false,
  };

  // ---------------- мова
  function applyLang() {
    document.querySelectorAll('[data-t]').forEach(el => { const v = tr(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
    document.documentElement.lang = ST().lang === 'ua' ? 'uk' : ST().lang;
    document.title = tr('title').charAt(0) + tr('title').slice(1).toLowerCase();
    $('rotate').textContent = ST().lang === 'en' ? '↻ Turn your phone sideways' : ST().lang === 'ru' ? '↻ Поверни телефон горизонтально' : '↻ Поверни телефон горизонтально';
    updMoney();
  }
  function updMoney() {
    for (const id of ['m-money', 'g-money']) $(id).textContent = fmtMoney(save.money);
    $('m-best').textContent = tr('best') + ': ' + save.best.toFixed(1) + ' м';
  }
  let toastT = 0;
  function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1600); }

  // ---------------- екрани
  function show(mode) {
    G.prev = G.mode; G.mode = mode;
    $('menu').classList.toggle('on', mode === 'menu');
    $('garage').classList.toggle('on', mode === 'garage');
    $('settings').classList.toggle('on', mode === 'settings');
    const playing = mode === 'play' || mode === 'pause' || mode === 'crash';
    $('hud').classList.toggle('on', playing);
    $('controls').classList.toggle('on', mode === 'play' || mode === 'layout');
    $('controls').classList.toggle('editing', mode === 'layout');
    $('layoutbar').classList.toggle('on', mode === 'layout');
    $('pausebtn').style.display = mode === 'play' ? 'grid' : 'none';
    $('pause').classList.toggle('on', mode === 'pause');
    $('crash').classList.toggle('on', mode === 'crash' && G.crashShown);
    $('rotate').classList.toggle('want', mode === 'play');
    if (mode !== 'play') $('hint').classList.remove('on');
    if (mode === 'menu') { updMoney(); ensureDemo(); }
    layoutControls();
  }

  // ---------------- старт заїзду
  function startRun() {
    S.init(); S.setVolumes(ST());
    const b = BIKE(save.current), tn = tuneOf(b.id);
    G.bike = b; G.tune = tn; G.spec = D.buildSpec(b, tn, save.admin);
    G.sim = P.create(G.spec);
    G.camX = 2; G.earn = 0; G.crash = null; G.crashShown = false; G.lastTotal = 0; G.flame = 0; G.tailBentMsg = false; G.tailBrokeMsg = false;
    G.in = { throttle: 0, clutch: 0, brake: 0 }; G.gasHeld = false; G.keys = {}; G.clutchTouch = false;
    $('h-tail').style.display = 'none'; S.scrape(0);
    WD.W.cars.length = 0; WD.W.parts.length = 0;
    show('play');
    if (ST().hints) { $('hint').textContent = tr('hint1'); $('hint').classList.add('on'); G.hintT = 7; }
    syncControlsUI();
  }
  function endRun() {
    if (!G.sim) return;
    const e = Math.round(G.earn);
    if (e > 0) { save.money += e; S.cash(); }
    G.earn = 0;
    if (G.sim.bestWheelie > save.best) save.best = G.sim.bestWheelie;
    persist(); updMoney();
  }
  function refreshSpec() {
    if (G.sim && G.bike) { G.spec = D.buildSpec(G.bike, G.tune, save.admin); G.sim.spec = G.spec; }
    if (G.demo) { G.demo.sim.spec = Object.assign(D.buildSpec(G.demo.bike, G.demo.tune, save.admin), { god: true }); }
  }

  // ---------------- демо в меню (автопілот ставить козла)
  function ensureDemo() {
    const b = BIKE(save.current), tn = tuneOf(b.id);
    if (G.demo && G.demo.bike === b) { G.demo.tune = tn; G.demo.sim.spec = Object.assign(D.buildSpec(b, tn, save.admin), { god: true }); return; }
    const spec = Object.assign(D.buildSpec(b, tn, save.admin), { god: true });
    G.demo = { bike: b, tune: tn, sim: P.create(spec), t: 0, phase: 0, pt: 0, in: { throttle: 0, clutch: 1, brake: 0 } };
    G.demo.sim.v = 5; G.demo.sim.ww = 5 / spec.R; G.demo.sim.we = G.demo.sim.ww * spec.gears[0];
  }
  function demoStep(dt) {
    const d = G.demo, s = d.sim, sp = s.spec, inp = d.in;
    d.pt += dt;
    const rpm = P.rpmOf(s), BP = Math.PI / 2 - Math.atan2(sp.h, sp.b);
    const target = BP * 0.62 + Math.sin(d.pt * 0.7) * 0.05;
    if (d.phase === 0) { // розгін на 1-й
      inp.clutch = Math.max(0, inp.clutch - dt * 1.5); inp.throttle = 0.35; inp.brake = 0;
      if (!sp.cvt && s.gear !== 1 && s.v < 8) P.shift(s, -1);
      if (d.pt > 2.2) { d.phase = 1; d.pt = 0; }
    } else if (d.phase === 1) { // вижали, перегазовка
      inp.clutch = 1; inp.throttle = 1;
      if (rpm > sp.rpmPeak * 0.95 || d.pt > 0.8 || sp.electric && d.pt > 0.35) { d.phase = 2; d.pt = 0; }
    } else if (d.phase === 2) { // кинули і тримаємо
      inp.clutch = 0;
      const e = target - s.theta;
      inp.throttle = clamp(0.35 + e * 3.2 - s.omega * 1.6, 0, 1);
      inp.brake = s.theta > target + 0.12 ? clamp((s.theta - target - 0.12) * 6, 0, 1) : 0;
      if (!sp.cvt && rpm > sp.rpmRed * 0.9 && s.gear < sp.gears.length) P.shift(s, 1);
      if (d.pt > 9) { d.phase = 3; d.pt = 0; }
    } else { // посадка й гальмування
      inp.throttle = 0; inp.brake = s.v > 6 ? 0.5 : 0; inp.clutch = s.v < 9 ? 1 : 0;
      if (!sp.cvt && s.gear > 1 && rpm < sp.rpmPeak * 0.5) P.shift(s, -1);
      if (s.v < 6 && s.theta < 0.01) { d.phase = 0; d.pt = 0; inp.clutch = 1; }
    }
    const n = Math.ceil(dt / 0.002);
    for (let i = 0; i < n; i++) P.step(s, inp, dt / n);
  }

  // ---------------- ігровий крок
  function gameStep(dt) {
    const s = G.sim, sp = s.spec, I = G.in, k = G.keys;
    // газ
    const kbGas = k.KeyW || k.ArrowUp;
    if (kbGas || G.gasHeld) I.throttle = Math.min(1, I.throttle + dt * 3.2);
    else if (!G.gasSlider && (ST().thrMode === 'button' || ST().thrReturn || G.lastGasKb)) I.throttle = Math.max(0, I.throttle - dt * 6);
    G.lastGasKb = kbGas ? true : (G.gasSlider ? false : G.lastGasKb);
    // гальмо
    I.brake = (k.KeyS || k.ArrowDown || G.brakeHeld) ? 1 : 0;
    // зчеплення з клавіатури
    const kbCl = k.Space || k.ShiftLeft || k.ShiftRight || k.KeyC;
    if (kbCl) { G.clutchSrc = 'kb'; I.clutch = Math.min(1, I.clutch + dt * 9); }
    else if (G.clutchSrc === 'kb') { I.clutch = Math.max(0, I.clutch - dt * 30); if (I.clutch === 0) G.clutchSrc = 'touch'; }
    // зчеплення само повертається, коли відпустив повзунок (як важіль на пружині)
    else if (!G.clutchTouch && ST().clutchReturn && I.clutch > 0) {
      const rate = ST().clutchRet === 'instant' ? 1e6 : ST().clutchRet === 'smooth' ? 2.5 : 9;
      I.clutch = Math.max(0, I.clutch - dt * rate);
    }
    // автомат
    G.shiftCd -= dt;
    if (ST().gearbox === 'auto' && !sp.cvt && G.shiftCd <= 0 && I.clutch < 0.3) {
      const rpm = P.rpmOf(s);
      if (rpm > sp.rpmRed * 0.93 && s.gear < sp.gears.length) { P.shift(s, 1); G.shiftCd = 0.45; }
      else if (rpm < sp.rpmPeak * 0.42 && s.gear > 1) { P.shift(s, -1); G.shiftCd = 0.45; }
    }
    const n = Math.min(60, Math.ceil(dt / 0.001));
    for (let i = 0; i < n && !s.crashed; i++) P.step(s, I, dt / n);
    // гроші за козла
    const dW = s.totalWheelie - G.lastTotal; G.lastTotal = s.totalWheelie;
    const BP = Math.PI / 2 - Math.atan2(sp.h, sp.b);
    G.mult = s.scrape > 0 ? 3 : s.theta > BP - 0.17 && s.theta < BP + 0.05 ? 2.5 : s.theta > 0.26 ? 1.5 : 1;
    G.earn += dW * 0.5 * G.mult;
    // дим від пробуксовки
    if (ST().particles && s.slip > 1.2 && s.v < 40) {
      if (Math.random() < Math.min(1, s.slip * dt * 6)) WD.addPart({ type: 'smoke', x: s.x - 0.1, y: 0.1, vx: -s.slip * 0.4 + s.v * 0.5, vy: 0.4 + Math.random() * 0.5, life: 1.4, max: 1.4, size: 0.12 });
    }
    // скрейп: іскри з-під заднього крила, звук, повідомлення
    if (s.scrape > 0) {
      const tip = DB.tailTip(G.bike, s);
      if (tip && ST().particles && s.v > 0.3) {
        const wp = local2world(tip[0], tip[1], s.theta, s.x, G.bike.R, 0);
        const nf = Math.min(10, s.v * dt * 34 * (0.5 + s.scrape));
        let cnt = Math.floor(nf) + (Math.random() < nf % 1 ? 1 : 0);
        while (cnt-- > 0) {
          const life = 0.25 + Math.random() * 0.45;
          WD.addPart({ type: 'spark', x: wp[0] + (Math.random() - 0.5) * 0.05, y: Math.max(0.02, wp[1]), vx: s.v * (0.1 + Math.random() * 0.55) + (Math.random() - 0.5) * 2, vy: 0.5 + Math.random() * 2.8 * (0.5 + s.scrape), life, max: life, glow: Math.random() < 0.35 });
        }
      }
      if (ST().shake) G.shake = Math.max(G.shake, 1.2 + s.scrape * 2.2);
    }
    S.scrape(s.scrape, s.v);
    if (s.tailEvt === 'bend' && !G.tailBentMsg) { G.tailBentMsg = true; toast(tr('tailBent')); }
    if (s.tailEvt === 'broken' && !G.tailBrokeMsg) { G.tailBrokeMsg = true; toast(tr('tailBroken')); S.snap(); if (ST().shake) G.shake = Math.max(G.shake, 9); }
    if (s.landed > 0) { if (ST().shake) G.shake = Math.max(G.shake, s.landed * 10); S.thump(s.landed); s.landed = 0; }
    if (s.limiter && I.throttle > 0.8) G.flame = Math.max(G.flame, 0.05);
    if (s.crashed && !G.crash) beginCrash();
  }

  // ---------------- падіння
  function local2world(lx, ly, theta, x, R, lift) {
    const ux = lx / 300, uy = -(ly - R) / 300;
    return [x + ux * Math.cos(theta) - uy * Math.sin(theta), (lift || 0) + ux * Math.sin(theta) + uy * Math.cos(theta)];
  }
  function beginCrash() {
    const s = G.sim, b = G.bike;
    const hip = local2world(b.a.hip[0], b.a.hip[1], s.theta, s.x, b.R, 0);
    G.crash = { t: 0, theta: s.theta, omega: Math.max(1, s.omega), v: s.v, x: s.x, down: false, lift: 0,
      pose: DB.riderPose(b.a, s.theta), r: { x: hip[0], y: hip[1], vx: s.v * 0.7, vy: 1.4, rot: s.theta, vr: 2.6 } };
    S.crash(); S.scrape(0); if (ST().shake) G.shake = 14;
    G.in.throttle = 0;
  }
  function crashStep(dt) {
    const c = G.crash, b = G.bike;
    c.t += dt;
    const rest = 2.85;
    if (!c.down) {
      c.omega += 4.5 * dt; c.theta += c.omega * dt;
      if (c.theta >= rest) { c.theta = rest; c.down = true; S.thump(1); if (ST().shake) G.shake = 10; }
      c.v = Math.max(0, c.v - 3 * dt);
    } else c.v = Math.max(0, c.v - 7.5 * dt);
    c.x += c.v * dt;
    const wb = b.wb;
    const Rm = b.R / 300;
    let low = 0;
    for (const [px, py, r] of [[-0.26 * wb, -0.55 * wb, 0], [0.3 * wb, -0.56 * wb, 0], [0.55 * wb, -0.72 * wb, 0], [0, 0, Rm], [wb, 0, Rm]]) {
      low = Math.min(low, local2world(px, py, c.theta, 0, b.R, 0)[1] - r);
    }
    c.lift += (-low - c.lift) * Math.min(1, dt * 12);
    if (c.down && c.v > 0.6 && ST().particles && Math.random() < dt * 40) {
      const tp = local2world(-0.26 * wb, -0.55 * wb, c.theta, c.x, b.R, c.lift);
      WD.addPart({ type: 'spark', x: tp[0], y: 0.02, vx: c.v * 0.5 + (Math.random() - 0.5) * 4, vy: 1 + Math.random() * 3, life: 0.5, max: 0.5 });
    }
    const r = c.r;
    r.vy -= 9.8 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt;
    if (r.y < 0.3) {
      r.y = 0.3;
      if (r.vy < -1.5) { r.vy = -r.vy * 0.3; r.vr *= 0.5; S.thump(0.6); } else r.vy = 0;
      r.vx = Math.max(0, r.vx - 5 * dt); r.vr *= 1 - Math.min(1, 3 * dt);
      const tgt = Math.PI / 2 + Math.round((r.rot - Math.PI / 2) / (Math.PI * 2)) * Math.PI * 2;
      r.rot += (tgt - r.rot) * Math.min(1, 3 * dt);
    }
    if (c.t > 2.3 && !G.crashShown) showCrashPanel();
  }
  function showCrashPanel() {
    G.crashShown = true;
    const s = G.sim, rec = s.bestWheelie > save.best;
    $('r-best').textContent = s.bestWheelie.toFixed(1) + ' м';
    $('r-dist').textContent = s.x.toFixed(0) + ' м';
    $('r-earn').textContent = '+' + fmtMoney(G.earn);
    $('rec').style.display = rec ? 'block' : 'none';
    endRun();
    show('crash');
  }

  // ---------------- рендер
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1) * ST().res;
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    G.dpr = dpr;
  }
  function render(dt) {
    const w = cv.width, h = cv.height;
    const ppm = Math.min(h * 0.24, w * 0.12) * ST().zoom;
    WD.resize(w, h, ppm);
    const anc = G.mode === 'menu' ? (w > h * 1.2 ? 0.6 : 0.3) : 0.3;
    WD.W.anchor += (anc - WD.W.anchor) * Math.min(1, dt * 3);
    const live = (G.mode === 'menu' || G.mode === 'garage' || G.mode === 'settings') ? G.demo : null;
    const src = live ? { sim: G.demo.sim, bike: G.demo.bike, tune: G.demo.tune, in: G.demo.in } : G.sim ? { sim: G.sim, bike: G.bike, tune: G.tune, in: G.in } : G.demo ? { sim: G.demo.sim, bike: G.demo.bike, tune: G.demo.tune, in: G.demo.in } : null;
    if (!src) return;
    const s = src.sim, b = src.bike, crash = !live && G.crash;
    const bx = crash ? crash.x : s.x;
    const tgt = crash ? (crash.x + Math.cos(crash.theta) * b.wb / 600 + crash.r.x) / 2 + (0.42 - WD.W.anchor) * w / ppm : bx + 2.2 + Math.min(4, s.v * 0.08);
    G.camX += (tgt - G.camX) * Math.min(1, dt * 4);
    if (Math.abs(G.camX - tgt) > 30) G.camX = tgt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    G.shake *= Math.pow(0.02, dt);
    if (G.shake > 0.3) ctx.translate((Math.random() - 0.5) * G.shake * G.dpr, (Math.random() - 0.5) * G.shake * G.dpr);
    const q = ST().quality;
    WD.drawScene(ctx, G.camX, { quality: q, rain: ST().rain, dt });
    const gY = WD.W.gY, k = ppm / 300;
    const theta = crash ? crash.theta : s.theta, lift = crash ? crash.lift : 0;
    const rx = WD.X(bx, 1, G.camX), ry = gY - lift * ppm;
    const A = b.a, tune = src.tune;
    const toScr = (lx, ly) => { const x = k * lx, y = k * (ly - b.R); return [rx + x * Math.cos(theta) + y * Math.sin(theta), ry - x * Math.sin(theta) + y * Math.cos(theta)]; };
    // тінь
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(rx + b.wb * k * Math.cos(theta) / 2, gY + 2, b.wb * k * Math.max(0.3, Math.cos(theta)) / 2 + ppm * 0.35, ppm * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    // неон на асфальт
    const neon = D.PARTS.neon.items.find(i => i.id === tune.eq.neon);
    if (neon && neon.c && q !== 'low') WD.groundGlow(ctx, rx + b.wb * k * Math.cos(theta) / 2, gY, ppm * 1.5, neon.c, 0.55);
    // LED під днищем теж підсвічує асфальт
    const led = DB.ledItem(tune);
    if (led && q !== 'low' && !(crash && crash.down) && DB.ledZones(tune).includes('under')) WD.groundGlow(ctx, rx + b.wb * k * Math.cos(theta) / 2, gY, ppm * 1.2 * Math.max(0.3, Math.cos(theta)), DB.ledColor(led, performance.now() / 1000, 0), 0.45);
    // фара
    if (q !== 'low' && !(crash && crash.down)) {
      const L = D.PARTS.light.items.find(i => i.id === tune.eq.light) || { c: '#fff6d8' };
      const [r0, g0, b0] = DB.hexRgb(L.c);
      const lp = toScr(A.light[0], A.light[1]);
      WD.beam(ctx, lp[0], lp[1], -theta + 0.06, ppm * 12, `rgba(${r0},${g0},${b0},A)`, 0.16);
      WD.groundGlow(ctx, lp[0] + ppm * 4 * Math.cos(theta), gY, ppm * 2.5 * Math.cos(theta) + 2, L.c, 0.12 * Math.cos(theta));
    }
    // мотоцикл
    ctx.save();
    ctx.translate(rx, ry); ctx.rotate(-theta); ctx.scale(k, k); ctx.translate(0, -b.R);
    DB.drawBike(ctx, b, tune, s, { res: k > 0.55 ? 1 : 0.6, rider: !crash, glow: q !== 'low' });
    // вогонь з прямотоку
    const loud = tune.eq.exhaust && tune.eq.exhaust !== 'stock' && !b.electric;
    if (G.flame > 0 && loud && A.can) {
      const [p0, p1] = A.can;
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      ctx.save(); ctx.translate(A.tip[0], A.tip[1]); ctx.rotate(ang);
      const fl = 50 + Math.random() * 60;
      const g = ctx.createLinearGradient(0, 0, fl, 0); g.addColorStop(0, '#fff6b0'); g.addColorStop(0.4, '#ff9a1a'); g.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(fl * 0.6, -22, fl, 0); ctx.quadraticCurveTo(fl * 0.6, 22, 0, 14); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // райдер окремо після падіння
    if (crash) {
      const r = crash.r, P0 = crash.pose;
      ctx.save(); ctx.translate(WD.X(r.x, 1, G.camX), gY - r.y * ppm); ctx.rotate(-r.rot); ctx.scale(k, k);
      ctx.translate(-P0.hip[0], -P0.hip[1]);
      DB.drawRider(ctx, P0, tune, tune.eq.paint);
      ctx.restore();
    }
    WD.drawParts(ctx, G.camX, q);
    if (ST().rain) WD.drawRain(ctx, dt, s.v);
    if ((G.mode === 'play' || G.mode === 'pause') && ST().showAngle && !crash) drawAngleGauge(s, w, h);
  }

  function drawAngleGauge(s, w, h) {
    const sp = s.spec, R = Math.min(h * 0.075, w * 0.06), cx = w / 2, cy = h * 0.19 + R;
    const BP = Math.PI / 2 - Math.atan2(sp.h, sp.b);
    const TA = sp.tailAngle || sp.crashAngle, tc = TA + s.tailBend + s.tailWear * 0.05;
    const CR = sp.fenderY > 0 ? TA + (sp.fenderMaxBend || 0) + 0.12 : sp.crashAngle;
    ctx.save(); ctx.lineCap = 'butt';
    ctx.lineWidth = R * 0.2;
    ctx.strokeStyle = 'rgba(20,24,51,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(182,255,59,0.85)';
    ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI + (BP - 0.17) / CR * Math.PI, Math.PI + (BP + 0.05) / CR * Math.PI); ctx.stroke();
    // помаранчева зона — крило на асфальті (скрейп), червона — падіння
    if (!s.tailBroken && sp.fenderY > 0) { ctx.strokeStyle = 'rgba(255,160,30,0.9)'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI + Math.min(tc, CR) / CR * Math.PI, Math.PI + (CR - 0.08) / CR * Math.PI); ctx.stroke(); }
    const redFrom = s.tailBroken ? Math.min(CR, (s.brokenAt || tc) - 0.04) : CR - 0.08;
    ctx.strokeStyle = 'rgba(255,59,74,0.9)'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI + redFrom / CR * Math.PI, Math.PI * 2); ctx.stroke();
    const th = clamp(s.theta, 0, CR), na = Math.PI + th / CR * Math.PI;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, R * 0.06);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * R * 1.12, cy + Math.sin(na) * R * 1.12); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(R * 0.32)}px Rubik, sans-serif`; ctx.textAlign = 'center';
    ctx.fillText(Math.round(s.theta * DEG) + '°', cx, cy - R * 0.25);
    ctx.restore();
  }

  // ---------------- HUD
  let hudT = 0;
  function updHud(dt) {
    hudT -= dt; if (hudT > 0) return; hudT = 0.07;
    const s = G.sim; if (!s) return;
    const mph = ST().units === 'mph';
    $('h-spd').textContent = Math.round(s.v * (mph ? 2.237 : 3.6));
    $('h-unit').textContent = mph ? 'mph' : tr('speed');
    $('h-gear').textContent = s.spec.cvt ? 'A' : s.gear;
    $('rpmbar').firstElementChild.style.width = clamp(P.rpmOf(s) / s.spec.rpmRed * 100, 0, 100) + '%';
    $('wd').textContent = s.wheelieDist.toFixed(1) + ' м';
    $('wl').textContent = s.scrape > 0 ? tr('scrape') + '!  ×' + G.mult : s.wheelieDist > 0.3 ? tr('wheelie') + (G.mult > 1 ? '  ×' + G.mult : '') : '';
    const sp = s.spec, dmg = s.tailBroken ? 1 : Math.min(1, Math.max(s.tailBend / (sp.fenderMaxBend || 1), 0) + s.tailWear);
    const ht = $('h-tail');
    if (dmg > 0.001 || s.scrape > 0) {
      ht.style.display = '';
      ht.textContent = tr('tail') + ': ' + (s.tailBroken ? '✕' : Math.round((1 - dmg) * 100) + '%');
      ht.className = 'pill' + (dmg > 0.7 ? ' bad' : dmg > 0.35 ? ' warn' : '');
    }
    $('h-money').textContent = fmtMoney(save.money) + (G.earn >= 1 ? '  +' + Math.floor(G.earn) : '');
    $('h-best').textContent = tr('best') + ': ' + Math.max(save.best, s.bestWheelie).toFixed(1) + ' м';
    if (ST().fps) { $('fps').style.display = 'block'; $('fps').textContent = G.fps + ' FPS'; } else $('fps').style.display = 'none';
  }

  // ---------------- керування (тач)
  const DEF_LAYOUT = { clutch: [8, 58], gas: [92, 58], gasbtn: [89, 64], brake: [78, 84], up: [19, 72], down: [19, 89] };
  function layout() { return Object.assign({}, DEF_LAYOUT, ST().layout || {}); }
  function layoutControls() {
    const Lo = layout(), al = ST().btnAlpha;
    const sz = ST().btnSize * Math.max(0.5, Math.min(1, innerHeight / 640, innerWidth / 1000));
    const cvt = G.bike ? G.bike.phys.cvt : BIKE(save.current).phys.cvt;
    const vis = { clutch: true, gas: ST().thrMode === 'slider', gasbtn: ST().thrMode === 'button', brake: true, up: ST().gearbox !== 'auto' && !cvt, down: ST().gearbox !== 'auto' && !cvt };
    document.querySelectorAll('#controls .ctl').forEach(el => {
      const key = el.dataset.k, p = Lo[key];
      el.style.left = p[0] + '%'; el.style.top = p[1] + '%';
      el.style.setProperty('--s', sz); el.style.setProperty('--a', G.mode === 'layout' ? 1 : al);
      el.style.display = vis[key] ? '' : 'none';
    });
    $('l-size').value = ST().btnSize;
  }
  function syncControlsUI() {
    const cl = G.in.clutch, th = G.in.throttle;
    const c = $('c-clutch'), g = $('c-gas');
    c.querySelector('.knob').style.top = (8 + cl * (230 - 64 - 16)) + 'px';
    c.querySelector('.fill').style.height = (cl * 100) + '%';
    g.querySelector('.knob').style.top = (8 + (1 - th) * (230 - 64 - 16)) + 'px';
    g.querySelector('.fill').style.height = (th * 100) + '%';
    $('c-brake').classList.toggle('down', G.in.brake > 0);
    $('c-gasbtn').classList.toggle('down', G.gasHeld);
  }
  function sliderVal(el, e) {
    const r = el.getBoundingClientRect();
    const kn = r.height * 64 / 230;
    return clamp((e.clientY - r.top - kn / 2) / (r.height - kn), 0, 1);
  }
  function bindSlider(el, onVal, onEnd) {
    let pid = null;
    el.addEventListener('pointerdown', e => {
      if (G.mode !== 'play') return;
      pid = e.pointerId; try { el.setPointerCapture(pid); } catch (er) { }
      onVal(sliderVal(el, e)); e.preventDefault();
    });
    el.addEventListener('pointermove', e => { if (e.pointerId === pid && G.mode === 'play') onVal(sliderVal(el, e)); });
    const end = e => { if (e.pointerId === pid) { pid = null; onEnd && onEnd(); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  }
  const hideHint = () => { if (G.hintT > 0.5) G.hintT = 0.5; };
  bindSlider($('c-clutch'), v => { G.clutchSrc = 'touch'; G.clutchTouch = true; G.in.clutch = v; hideHint(); }, () => { G.clutchTouch = false; });
  bindSlider($('c-gas'), v => { G.gasSlider = true; G.lastGasKb = false; G.in.throttle = 1 - v; hideHint(); }, () => { G.gasSlider = false; });
  function bindHold(el, on, off) {
    el.addEventListener('pointerdown', e => { if (G.mode !== 'play') return; try { el.setPointerCapture(e.pointerId); } catch (er) { } on(); e.preventDefault(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, () => off());
  }
  bindHold($('c-brake'), () => { G.brakeHeld = true; }, () => { G.brakeHeld = false; });
  bindHold($('c-gasbtn'), () => { G.gasHeld = true; }, () => { G.gasHeld = false; });
  bindHold($('c-up'), () => { if (G.sim) P.shift(G.sim, 1); S.click(); }, () => { });
  bindHold($('c-down'), () => { if (G.sim) P.shift(G.sim, -1); S.click(); }, () => { });

  // редактор розташування
  (function () {
    let drag = null;
    document.querySelectorAll('#controls .ctl').forEach(el => {
      el.addEventListener('pointerdown', e => {
        if (G.mode !== 'layout') return;
        drag = { el, id: e.pointerId }; try { el.setPointerCapture(e.pointerId); } catch (er) { }
        e.preventDefault(); e.stopPropagation();
      }, true);
      el.addEventListener('pointermove', e => {
        if (!drag || drag.id !== e.pointerId || G.mode !== 'layout') return;
        const x = clamp(e.clientX / innerWidth * 100, 3, 97), y = clamp(e.clientY / innerHeight * 100, 5, 95);
        const L = layout(); L[el.dataset.k] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
        ST().layout = L; layoutControls();
      });
      const end = () => { if (drag) { drag = null; persist(); } };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
  })();
  $('l-size').addEventListener('input', e => { ST().btnSize = +e.target.value; layoutControls(); persist(); });
  $('l-mirror').addEventListener('click', () => mirrorLayout());
  $('l-reset').addEventListener('click', () => { ST().layout = null; ST().mirror = false; ST().btnSize = 1; layoutControls(); persist(); });
  $('l-done').addEventListener('click', () => { persist(); show('settings'); buildSettings(); });
  function mirrorLayout() {
    const L = layout(); for (const k in L) L[k] = [Math.round((100 - L[k][0]) * 10) / 10, L[k][1]];
    ST().layout = L; ST().mirror = !ST().mirror; layoutControls(); persist();
  }

  // ---------------- клавіатура
  let typed = '';
  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT')) return;
    G.keys[e.code] = true;
    if (G.mode === 'play') hideHint();
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (G.mode === 'play') {
      if (e.code === 'KeyE') { P.shift(G.sim, 1); }
      if (e.code === 'KeyQ') { P.shift(G.sim, -1); }
      if (e.code === 'Escape' || e.code === 'KeyP') show('pause');
    } else if (G.mode === 'pause') {
      if (e.code === 'Escape' || e.code === 'KeyP') show('play');
      if (e.code === 'KeyR') { endRun(); startRun(); }
    } else if (G.mode === 'crash') {
      if (e.code === 'KeyR' || e.code === 'Enter' || e.code === 'Space') startRun();
    } else if (G.mode === 'menu') {
      if (e.code === 'Enter') startRun();
    }
    // секрет: набрати "admin" в меню чи налаштуваннях
    if (e.key && e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-5);
      if (typed === 'admin' && (G.mode === 'menu' || G.mode === 'settings' || G.mode === 'garage')) askAdmin();
    }
  });
  addEventListener('keyup', e => { G.keys[e.code] = false; });
  addEventListener('blur', () => { G.keys = {}; G.gasHeld = false; G.brakeHeld = false; G.clutchTouch = false; });

  // ---------------- кнопки меню/модалок
  const on = (id, f) => $(id).addEventListener('click', () => { S.init(); S.setVolumes(ST()); S.click(); f(); });
  on('b-play', startRun);
  on('b-garage', () => openGarage());
  on('b-settings', () => { G.setFrom = 'menu'; show('settings'); buildSettings(); });
  on('b-full', () => {
    const d = document.documentElement;
    try {
      if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen().then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (er) { } }).catch(() => toast('Fullscreen недоступний'));
      else if (document.exitFullscreen) document.exitFullscreen().catch(() => { });
    } catch (er) { toast('Fullscreen недоступний'); }
  });
  on('pausebtn', () => show('pause'));
  on('p-resume', () => show('play'));
  on('p-restart', () => { endRun(); startRun(); });
  on('p-garage', () => { endRun(); G.sim = null; openGarage(); });
  on('p-settings', () => { G.setFrom = 'pause'; show('settings'); buildSettings(); });
  on('p-menu', () => { endRun(); G.sim = null; show('menu'); });
  on('r-restart', startRun);
  on('r-garage', () => { G.sim = null; openGarage(); });
  on('r-menu', () => { G.sim = null; show('menu'); });
  on('g-back', () => { G.gPrev = null; $('buybar').classList.remove('on'); show('menu'); });
  on('s-back', () => { if (G.setFrom === 'pause' && G.sim) show('pause'); else show('menu'); });

  function confirmBox(text, yes) {
    $('cf-txt').textContent = text; $('confirm').classList.add('on');
    $('cf-yes').onclick = () => { $('confirm').classList.remove('on'); yes(); };
    $('cf-no').onclick = () => $('confirm').classList.remove('on');
  }

  // ---------------- ГАРАЖ
  const GT = { tab: 'bikes', viewBike: null, pv: null };
  function openGarage() {
    GT.viewBike = save.current; GT.pv = null;
    show('garage'); buildGarageTabs(); buildGarage();
  }
  function buildGarageTabs() {
    const tabs = [['bikes', 'bikes'], ['engine', 'engine'], ['chassis', 'chassis'], ['look', 'look']];
    $('gtabs').innerHTML = tabs.map(([id, k]) => `<button class="tab${GT.tab === id ? ' on' : ''}" data-tab="${id}">${tr(k)}</button>`).join('');
    $('gtabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { S.click(); GT.tab = b.dataset.tab; GT.pv = null; $('buybar').classList.remove('on'); if (GT.tab !== 'bikes') GT.viewBike = save.current; buildGarageTabs(); buildGarage(); });
  }
  function previewTune() {
    const id = GT.viewBike, base = tuneOf(id);
    if (!GT.pv || GT.pv.type === 'bike') return base;
    const t = JSON.parse(JSON.stringify(base));
    t.eq[GT.pv.cat] = GT.pv.id;
    return t;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function buildGarage() {
    updMoney();
    const list = $('glist');
    if (GT.tab === 'bikes') {
      list.innerHTML = D.BIKES.map(b => {
        const own = save.ownedBikes.includes(b.id), sel = save.current === b.id;
        const st = sel ? tr('selected') : own ? tr('owned') : fmtMoney(b.price);
        const note = b.electric ? tr('elecNote') : b.phys.cvt ? tr('cvtNote') : '';
        return `<button class="bike${sel ? ' eq' : ''}${GT.viewBike === b.id && !sel ? ' pv' : ''}" data-b="${b.id}"><canvas width="220" height="132"></canvas><span><b>${esc(nameOf(b))}</b><small>${esc(st)}${note ? ' · ' + esc(note) : ''}</small></span></button>`;
      }).join('');
      list.querySelectorAll('.bike').forEach(el => {
        const b = BIKE(el.dataset.b);
        drawThumb(el.querySelector('canvas'), b);
        el.onclick = () => {
          S.click(); GT.viewBike = b.id;
          if (save.ownedBikes.includes(b.id)) { save.current = b.id; persist(); GT.pv = null; $('buybar').classList.remove('on'); ensureDemo(); }
          else { GT.pv = { type: 'bike', id: b.id, price: b.price }; showBuy(nameOf(b), b.price); }
          buildGarage();
        };
      });
    } else {
      const bike = BIKE(GT.viewBike), tune = tuneOf(bike.id), cats = D.GROUPS[GT.tab].filter(c => D.catFits(c, bike));
      const L = D.L[ST().lang] || D.L.ua;
      list.innerHTML = cats.map(cat => {
        const c = D.PARTS[cat];
        let html = `<div class="cat"><h3>${esc(L.cats[cat])}</h3><div class="opts">`;
        if (c.color) {
          html += c.list.map(col => {
            const own = tune.owned[cat].includes(col), eq = tune.eq[cat] === col, pv = GT.pv && GT.pv.cat === cat && GT.pv.id === col;
            return `<button class="sw${eq ? ' eq' : ''}${pv ? ' pv' : ''}" data-c="${cat}" data-i="${col}" style="background:${col}" aria-label="${col}${own ? '' : ' ' + fmtMoney(c.price)}"></button>`;
          }).join('');
        } else {
          html += c.items.map(it => {
            const own = tune.owned[cat].includes(it.id), eq = tune.eq[cat] === it.id, pv = GT.pv && GT.pv.cat === cat && GT.pv.id === it.id;
            const sw = it.c ? `<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${it.c};margin-right:6px;vertical-align:-1px"></i>` : '';
            const sub = eq ? tr('equipped') : own ? tr('owned') : `<span class="lock">${fmtMoney(it.price)}</span>`;
            return `<button class="opt${eq ? ' eq' : ''}${pv ? ' pv' : ''}" data-c="${cat}" data-i="${it.id}">${sw}${esc(nameOf(it))}<small>${sub}${effText(it)}</small></button>`;
          }).join('');
        }
        html += '</div>';
        if (cat === 'stickers' && tune.eq.stickers === 'text') html += `<input class="txtin" id="in-text" maxlength="14" value="${esc(tune.text || '')}" placeholder="${esc(tr('customText'))}">`;
        if (cat === 'led' && tune.eq.led && tune.eq.led !== 'none') {
          const zs = DB.ledZones(tune), lm = tune.ledMode || 'static';
          html += `<h3 style="margin-top:10px">${esc(tr('ledZones'))}</h3><div class="opts">` + D.LED_ZONES.map(z => `<button class="opt zopt${zs.includes(z) ? ' on' : ''}" data-z="${z}" aria-pressed="${zs.includes(z)}">${esc(tr('z' + z[0].toUpperCase() + z.slice(1)))}</button>`).join('') + '</div>';
          html += `<h3 style="margin-top:10px">${esc(tr('ledMode'))}</h3><div class="opts">` + [['static', 'ledStatic'], ['pulse', 'ledPulse'], ['flow', 'ledFlow'], ['strobe', 'ledStrobe']].map(([m, k2]) => `<button class="opt zopt${lm === m ? ' on' : ''}" data-lm="${m}">${esc(tr(k2))}</button>`).join('') + '</div>';
        }
        if (cat === 'plate' && tune.eq.plate === 'num') html += `<input class="txtin" id="in-num" maxlength="3" inputmode="numeric" value="${esc(tune.num || '')}" placeholder="${esc(tr('number'))}">`;
        return html + '</div>';
      }).join('');
      list.querySelectorAll('[data-c]').forEach(el => el.onclick = () => clickPart(el.dataset.c, el.dataset.i));
      list.querySelectorAll('[data-z]').forEach(el => el.onclick = () => {
        S.click(); const z = el.dataset.z, zs = DB.ledZones(tune).slice(), i = zs.indexOf(z);
        if (i >= 0) zs.splice(i, 1); else zs.push(z);
        tune.ledZones = zs; persist(); keepScroll(buildGarage);
      });
      list.querySelectorAll('[data-lm]').forEach(el => el.onclick = () => { S.click(); tune.ledMode = el.dataset.lm; persist(); keepScroll(buildGarage); });
      const ti = $('in-text'); if (ti) ti.oninput = () => { tune.text = ti.value; persist(); };
      const ni = $('in-num'); if (ni) ni.oninput = () => { tune.num = ni.value.replace(/[^0-9]/g, ''); persist(); };
    }
  }
  function keepScroll(f) { const l = $('glist'), y = l.scrollTop; f(); l.scrollTop = y; }
  function effText(it) {
    const e = it.eff; if (!e) return '';
    const p = [];
    if (e.power) p.push('+' + Math.round((e.power - 1) * 100) + '% ' + tr('power').toLowerCase());
    if (e.mass) p.push((e.mass > 0 ? '+' : '') + e.mass + ' ' + tr('kg'));
    if (e.mu) p.push('+' + e.mu.toFixed(1) + ' ' + tr('grip').toLowerCase());
    if (e.clutch) p.push('×' + e.clutch + ' ' + (D.L[ST().lang] || D.L.ua).cats.clutch.toLowerCase());
    if (e.gear) p.push('×' + e.gear);
    if (e.Je) p.push(e.Je > 1 ? '↑ ривок' : '↑ обороти');
    return p.length ? ' · ' + esc(p.join(', ')) : '';
  }
  function clickPart(cat, id) {
    S.click();
    const bike = BIKE(GT.viewBike), tune = tuneOf(bike.id), c = D.PARTS[cat];
    if (tune.owned[cat].includes(id)) {
      tune.eq[cat] = id; GT.pv = null; $('buybar').classList.remove('on'); persist(); refreshSpec();
    } else {
      const price = c.color ? c.price : c.items.find(i => i.id === id).price;
      GT.pv = { type: 'part', cat, id, price };
      const nm = c.color ? (D.L[ST().lang] || D.L.ua).cats[cat] : nameOf(c.items.find(i => i.id === id));
      showBuy(nm, price);
    }
    buildGarage();
  }
  function showBuy(name, price) {
    $('buytxt').textContent = name + ' — ' + fmtMoney(price);
    $('buyyes').disabled = false;
    $('buybar').classList.add('on');
  }
  $('buyno').onclick = () => { S.click(); GT.pv = null; $('buybar').classList.remove('on'); if (GT.tab === 'bikes') GT.viewBike = save.current; buildGarage(); };
  $('buyyes').onclick = () => {
    const pv = GT.pv; if (!pv) return;
    if (save.money < pv.price) { toast(tr('notEnough')); return; }
    save.money -= pv.price; S.cash();
    if (pv.type === 'bike') { save.ownedBikes.push(pv.id); tuneOf(pv.id); save.current = pv.id; ensureDemo(); }
    else { const t = tuneOf(GT.viewBike); t.owned[pv.cat].push(pv.id); t.eq[pv.cat] = pv.id; refreshSpec(); }
    GT.pv = null; $('buybar').classList.remove('on'); persist(); toast(tr('bought')); buildGarage();
  };
  function drawThumb(c, b) {
    const x = c.getContext('2d'), t = tuneOf(b.id);
    x.clearRect(0, 0, c.width, c.height);
    const k = c.width / ((b.wb + 300) * 1.0);
    x.save(); x.translate(c.width * 0.22, c.height * 0.72); x.scale(k, k);
    DB.drawBike(x, b, t, { theta: 0, wheelAngle: 0, frontAngle: 0 }, { rider: false, res: 0.6 });
    x.restore();
  }
  function renderGarage(dt) {
    const c = $('gcv'), r = c.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(10, Math.round(r.width * dpr)), h = Math.max(10, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    const b = BIKE(GT.pv && GT.pv.type === 'bike' ? GT.pv.id : GT.viewBike), t = previewTune();
    const statsH = $('gstats').offsetHeight * dpr + 16 * dpr;
    const availH = h - statsH - 40 * dpr;
    const k = Math.min(w * 0.86 / (b.wb + 320), availH / (b.R + 520));
    const gx = (w - (b.wb) * k) / 2, gy = 40 * dpr + availH * 0.98 + 0;
    // пляма світла і підлога
    const sg = x.createRadialGradient(w / 2, gy, 0, w / 2, gy, w * 0.45);
    sg.addColorStop(0, 'rgba(0,229,255,0.22)'); sg.addColorStop(1, 'rgba(0,229,255,0)');
    x.save(); x.translate(w / 2, gy); x.scale(1, 0.18); x.translate(-w / 2, -gy); x.fillStyle = sg; x.fillRect(0, gy - w * 0.45, w, w * 0.9); x.restore();
    const neon = D.PARTS.neon.items.find(i => i.id === t.eq.neon);
    if (neon && neon.c) { const ng = x.createRadialGradient(w / 2, gy, 0, w / 2, gy, b.wb * k * 0.8); const [r0, g0, b0] = DB.hexRgb(neon.c); ng.addColorStop(0, `rgba(${r0},${g0},${b0},0.6)`); ng.addColorStop(1, `rgba(${r0},${g0},${b0},0)`); x.save(); x.translate(w / 2, gy); x.scale(1, 0.15); x.translate(-w / 2, -gy); x.fillStyle = ng; x.fillRect(0, gy - w, w, w * 2); x.restore(); }
    const led = DB.ledItem(t);
    if (led && DB.ledZones(t).includes('under')) { const [r0, g0, b0] = DB.hexRgb(DB.ledColor(led, performance.now() / 1000, 0)); const lg = x.createRadialGradient(w / 2, gy, 0, w / 2, gy, b.wb * k * 0.7); lg.addColorStop(0, `rgba(${r0},${g0},${b0},0.5)`); lg.addColorStop(1, `rgba(${r0},${g0},${b0},0)`); x.save(); x.translate(w / 2, gy); x.scale(1, 0.15); x.translate(-w / 2, -gy); x.fillStyle = lg; x.fillRect(0, gy - w, w, w * 2); x.restore(); }
    GT.rot = (GT.rot || 0) + dt * 1.2;
    x.save(); x.translate(gx, gy); x.scale(k, k); x.translate(0, -b.R);
    DB.drawBike(x, b, t, { theta: 0, wheelAngle: GT.rot * 0.3, frontAngle: GT.rot * 0.3 }, { res: k > 0.75 ? 1.5 : 1 });
    x.restore();
    // назва і статистика
    $('gname').textContent = nameOf(b);
    const spec = D.buildSpec(b, t, save.admin);
    const hp = D.hpOf(spec);
    const key = b.id + hp.toFixed(1) + spec.mass + spec.mu + ST().lang;
    if (GT.statKey !== key) {
      GT.statKey = key;
      const st = [[tr('power'), hp.toFixed(0) + ' ' + tr('hp'), hp / 200], [tr('torque'), spec.Tmax.toFixed(0) + ' Нм', spec.Tmax / 180], [tr('weight'), spec.mass.toFixed(0) + ' ' + tr('kg'), 1 - (spec.mass - 120) / 220], [tr('grip'), spec.mu.toFixed(2), spec.mu / 2]];
      $('gstats').innerHTML = st.map(([a, v, p]) => `<div class="stat">${esc(a)}<b>${esc(v)}</b><i><s style="width:${clamp(p, 0.03, 1) * 100}%"></s></i></div>`).join('');
    }
  }

  // ---------------- НАЛАШТУВАННЯ
  let STab = 'graphics';
  function buildSettings() {
    const tabs = ['graphics', 'controls', 'sound', 'game', 'about'];
    $('stabs').innerHTML = tabs.map(id => `<button class="tab${STab === id ? ' on' : ''}" data-tab="${id}">${tr(id)}</button>`).join('');
    $('stabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { S.click(); STab = b.dataset.tab; buildSettings(); });
    const B = $('sbody'); B.innerHTML = '';
    const row = (label) => { const r = document.createElement('div'); r.className = 'row'; const l = document.createElement('label'); l.textContent = label; r.appendChild(l); B.appendChild(r); return r; };
    const seg = (label, key, opts, after) => {
      const r = row(tr(label)), s = document.createElement('div'); s.className = 'seg';
      for (const [v, lk] of opts) {
        const b = document.createElement('button'); b.textContent = tr(lk); if (ST()[key] === v) b.className = 'on';
        b.onclick = () => { S.click(); ST()[key] = v; persist(); after && after(); buildSettings(); };
        s.appendChild(b);
      }
      r.appendChild(s);
    };
    const tog = (label, key, after) => {
      const r = row(tr(label)), b = document.createElement('button'); b.className = 'tog' + (ST()[key] ? ' on' : ''); b.setAttribute('aria-label', tr(label)); b.setAttribute('aria-pressed', !!ST()[key]);
      b.onclick = () => { S.click(); ST()[key] = !ST()[key]; persist(); after && after(); buildSettings(); };
      r.appendChild(b);
    };
    const rng = (label, key, min, max, step, fmt, after) => {
      const r = row(tr(label)), i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = ST()[key];
      const v = document.createElement('span'); v.className = 'rv'; v.textContent = fmt(ST()[key]);
      i.oninput = () => { ST()[key] = +i.value; v.textContent = fmt(+i.value); persist(); after && after(); };
      r.appendChild(i); r.appendChild(v);
    };
    const btn = (label, f, cls) => { const r = row(''); r.firstChild.remove(); const b = document.createElement('button'); b.className = 'act' + (cls ? ' ' + cls : ''); b.textContent = label; b.style.flex = '1'; b.onclick = () => { S.click(); f(); }; r.appendChild(b); };
    const note = t => { const n = document.createElement('div'); n.className = 'note'; n.textContent = t; B.appendChild(n); };
    const pct = v => Math.round(v * 100) + '%';
    if (STab === 'graphics') {
      seg('quality', 'quality', [['low', 'low'], ['mid', 'mid'], ['high', 'high']], () => WD.W.cache.clear());
      rng('res', 'res', 0.5, 1, 0.05, pct, resize);
      rng('zoom', 'zoom', 0.6, 1.6, 0.05, v => v.toFixed(2) + '×');
      tog('rain', 'rain'); tog('particles', 'particles'); tog('traffic', 'traffic'); tog('shake', 'shake'); tog('fps', 'fps');
    } else if (STab === 'controls') {
      btn(tr('editLayout'), () => { show('layout'); });
      seg('throttleMode', 'thrMode', [['slider', 'thrSlider'], ['button', 'thrButton']], layoutControls);
      tog('thrReturn', 'thrReturn');
      tog('clutchReturn', 'clutchReturn');
      if (ST().clutchReturn) seg('clutchRet', 'clutchRet', [['instant', 'retInstant'], ['fast', 'retFast'], ['smooth', 'retSmooth']]);
      seg('gearbox', 'gearbox', [['manual', 'manual'], ['auto', 'auto']], layoutControls);
      rng('btnSize', 'btnSize', 0.6, 1.6, 0.05, v => v.toFixed(2) + '×', layoutControls);
      rng('btnAlpha', 'btnAlpha', 0.3, 1, 0.05, pct, layoutControls);
      const r = row(tr('mirror')), b = document.createElement('button'); b.className = 'tog' + (ST().mirror ? ' on' : ''); b.setAttribute('aria-label', tr('mirror'));
      b.onclick = () => { S.click(); mirrorLayout(); buildSettings(); }; r.appendChild(b);
      btn(tr('resetLayout'), () => { ST().layout = null; ST().mirror = false; ST().btnSize = 1; ST().btnAlpha = 0.85; persist(); layoutControls(); buildSettings(); }, 'alt');
      note(tr('keys'));
    } else if (STab === 'sound') {
      const ap = () => S.setVolumes(ST());
      rng('volume', 'volume', 0, 1, 0.05, pct, ap); rng('engVol', 'engVol', 0, 1, 0.05, pct, ap); rng('sfxVol', 'sfxVol', 0, 1, 0.05, pct, ap);
      tog('mute', 'mute', ap);
    } else if (STab === 'game') {
      seg('lang', 'lang', [['ua', 'Українська'], ['ru', 'Русский'], ['en', 'English']], applyLang);
      seg('units', 'units', [['kmh', 'km/h'], ['mph', 'mph']]);
      tog('showAngle', 'showAngle'); tog('hints', 'hints');
      btn(tr('resetProgress'), () => confirmBox(tr('confirmReset'), () => {
        const keep = save.settings; save = D.newSave(); save.settings = keep; save.seenVer = VERSION; persist(); G.demo = null; ensureDemo(); updMoney(); toast('OK');
      }), 'alt');
    } else if (STab === 'about') {
      note(tr('aboutText'));
      btn(tr('whatsNew'), () => showUpdate(true), 'alt');
      if (save.admin.unlocked) btn(tr('admin'), askAdmin);
      // адмінка схована далеко внизу: 7 разів тапнути по версії
      const sp = document.createElement('div'); sp.style.height = '60vh'; B.appendChild(sp);
      const v = document.createElement('div'); v.className = 'ver'; v.textContent = tr('version') + ' ' + VERSION;
      let taps = 0, tt = 0;
      v.onclick = () => { taps++; clearTimeout(tt); tt = setTimeout(() => taps = 0, 1500); if (taps >= 7) { taps = 0; askAdmin(); } };
      B.appendChild(v);
    }
    // адмін-панель — у самому низу налаштувань (з паролем)
    const ar = document.createElement('div'); ar.className = 'row adminrow';
    const ab = document.createElement('button'); ab.className = 'act alt'; ab.style.flex = '1'; ab.textContent = tr('adminBtn');
    ab.onclick = () => { S.click(); askAdmin(); };
    ar.appendChild(ab); B.appendChild(ar);
  }

  // ---------------- АДМІН-ПАНЕЛЬ
  function openAdmin() {
    const c = $('admincard'), A = save.admin;
    const f = v => (+v).toFixed(1) + '×';
    c.innerHTML = `<h2>${esc(tr('admin'))}</h2>
      <div class="kv"><span>${esc(tr('money'))}</span><b class="money" id="a-m">${fmtMoney(save.money)}</b></div>
      <div class="note">${esc(tr('adminMoney'))}</div>
      <div class="grid3"><button class="act alt" data-add="1000">+1 000</button><button class="act alt" data-add="10000">+10 000</button><button class="act alt" data-add="100000">+100 000</button></div>
      <div style="display:flex;gap:6px"><input class="txtin" id="a-set" inputmode="numeric" placeholder="${esc(tr('adminSet'))}" style="margin:0"><button class="act" id="a-setb" style="width:auto">${esc(tr('apply'))}</button></div>
      <div class="row"><label>${esc(tr('adminPower'))}</label><input type="range" id="a-pow" min="0.5" max="10" step="0.1" value="${A.power}"><span class="rv" id="a-powv">${f(A.power)}</span></div>
      <div class="row"><label>${esc(tr('adminGrip'))}</label><input type="range" id="a-grip" min="0.5" max="3" step="0.05" value="${A.grip}"><span class="rv" id="a-gripv">${f(A.grip)}</span></div>
      <div class="row"><label>${esc(tr('adminClutch'))}</label><input type="range" id="a-cl" min="0.5" max="4" step="0.1" value="${A.clutch}"><span class="rv" id="a-clv">${f(A.clutch)}</span></div>
      <div class="row"><label>${esc(tr('adminFender'))}</label><input type="range" id="a-fen" min="0.5" max="5" step="0.1" value="${A.fender}"><span class="rv" id="a-fenv">${f(A.fender)}</span></div>
      <div class="row"><label>${esc(tr('adminFenderGod'))}</label><button class="tog${A.fenderGod ? ' on' : ''}" id="a-fgod" aria-label="fender"></button></div>
      <div class="row"><label>${esc(tr('adminGod'))}</label><button class="tog${A.god ? ' on' : ''}" id="a-god" aria-label="god"></button></div>
      <button class="act alt" id="a-unlock">${esc(tr('adminUnlock'))}</button>
      <button class="act alt" id="a-reset">${esc(tr('adminReset'))}</button>
      <button class="act" id="a-close">${esc(tr('adminClose'))}</button>`;
    $('admin').classList.add('on');
    const upd = () => { $('a-m').textContent = fmtMoney(save.money); persist(); updMoney(); refreshSpec(); if (G.mode === 'garage') buildGarage(); };
    c.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { save.money += +b.dataset.add; S.cash(); upd(); });
    $('a-setb').onclick = () => { const v = parseInt($('a-set').value.replace(/\D/g, ''), 10); if (!isNaN(v)) { save.money = v; upd(); } };
    const sl = (id, key) => { const i = $(id); i.oninput = () => { A[key] = +i.value; $(id + 'v').textContent = f(i.value); upd(); }; };
    sl('a-pow', 'power'); sl('a-grip', 'grip'); sl('a-cl', 'clutch'); sl('a-fen', 'fender');
    $('a-fgod').onclick = () => { A.fenderGod = !A.fenderGod; $('a-fgod').classList.toggle('on', A.fenderGod); upd(); };
    $('a-god').onclick = () => { A.god = !A.god; $('a-god').classList.toggle('on', A.god); upd(); };
    $('a-unlock').onclick = () => {
      for (const b of D.BIKES) {
        if (!save.ownedBikes.includes(b.id)) save.ownedBikes.push(b.id);
        const t = tuneOf(b.id);
        for (const cat in D.PARTS) { const p = D.PARTS[cat]; t.owned[cat] = p.color ? p.list.slice() : p.items.map(i => i.id); }
      }
      toast(tr('unlocked')); upd();
    };
    $('a-reset').onclick = () => { Object.assign(A, D.ADMIN_DEFAULT, { unlocked: true }); upd(); openAdmin(); };
    $('a-close').onclick = () => { $('admin').classList.remove('on'); if (G.mode === 'settings') buildSettings(); };
  }

  // ---------------- пароль адмінки
  const ADMIN_PASS = '8585';
  function askAdmin() {
    if (G.adminOk) { openAdmin(); return; }
    const m = $('pwd'), inp = $('pwd-in');
    inp.value = ''; m.classList.add('on');
    setTimeout(() => { try { inp.focus(); } catch (e) { } }, 50);
    const close = () => { m.classList.remove('on'); inp.blur(); };
    const ok = () => {
      if (inp.value.trim() === ADMIN_PASS) {
        G.adminOk = true; save.admin.unlocked = true; persist(); close(); toast(tr('adminOpen')); openAdmin();
      } else {
        toast(tr('wrongPass')); inp.value = '';
        const c = m.querySelector('.card'); c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad');
      }
    };
    $('pwd-ok').onclick = () => { S.click(); ok(); };
    $('pwd-no').onclick = () => { S.click(); close(); };
    inp.onkeydown = e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); e.stopPropagation(); };
  }

  // ---------------- оновлення (що нового)
  const VERSION = '1.1.0';
  function showUpdate(force) {
    if (!force && save.seenVer === VERSION) return;
    const L = D.L[ST().lang] || D.L.ua;
    $('upd-list').innerHTML = (L.updList || D.L.ua.updList).map(t => `<li>${esc(t)}</li>`).join('');
    $('upd').classList.add('on');
    $('upd-ok').onclick = () => { S.click(); $('upd').classList.remove('on'); save.seenVer = VERSION; persist(); };
  }

  // ---------------- цикл
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    try { tick(now); } catch (e) { console.error(e); }
  }
  function tick(now) {
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    G.fpsN++; G.fpsT += dt; if (G.fpsT > 0.5) { G.fps = Math.round(G.fpsN / G.fpsT); G.fpsN = 0; G.fpsT = 0; }
    resize();
    const cam = G.mode === 'play' || G.mode === 'crash' || G.mode === 'pause' ? G.camX : G.camX;
    if (G.mode === 'play') {
      if (!G.crash) gameStep(dt); else crashStep(dt);
      G.hintT -= dt; if (G.hintT <= 0) $('hint').classList.remove('on');
      syncControlsUI(); updHud(dt);
    } else if (G.mode === 'crash' && G.crash) crashStep(dt);
    else if ((G.mode === 'menu' || G.mode === 'garage' || G.mode === 'settings') && G.demo) demoStep(dt);
    if (G.mode !== 'pause' && G.mode !== 'layout') { WD.updParts(dt); WD.spawnCars(cam, dt, ST().traffic); }
    G.flame = Math.max(0, G.flame - dt);
    // звук
    const src = G.mode === 'play' && G.sim && !G.crash ? { s: G.sim, i: G.in, b: G.bike, t: G.tune } : (G.mode === 'menu' && G.demo ? { s: G.demo.sim, i: G.demo.in, b: G.demo.bike, t: G.demo.tune } : null);
    if (src) {
      const ex = src.t.eq.exhaust, loud = src.b.electric ? 0 : ex === 'titan' ? 1 : ex === 'straight' ? 0.85 : ex === 'carbon' ? 0.45 : 0;
      S.engine({ running: true, rpm: P.rpmOf(src.s), throttle: src.i.throttle, slip: src.s.slip, electric: src.b.electric, cyl: src.b.sound.cyl, twoStroke: src.b.sound.twoStroke, twin: src.b.sound.twin, rough: src.b.sound.rough, loud, onPop: () => { G.flame = 0.09; } }, dt);
    } else S.engine({ running: false }, dt);
    if (!(G.mode === 'play' && G.sim && !G.crash)) S.scrape(0);
    render(dt);
    if (G.mode === 'garage') renderGarage(dt);
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play') show('pause'); });
  addEventListener('resize', () => { resize(); layoutControls(); });
  // не давати сторінці скролитись/масштабуватись жестами під час гри
  document.addEventListener('touchmove', e => { if (!e.target.closest('#glist,#sbody,.card,input,#layoutbar')) e.preventDefault(); }, { passive: false });

  applyLang();
  layoutControls();
  DB.prepImage(() => { DB.cache.clear(); });
  ensureDemo();
  show('menu');
  showUpdate(false);
  requestAnimationFrame(frame);
  window.__G = G; window.__save = () => save;
})();
