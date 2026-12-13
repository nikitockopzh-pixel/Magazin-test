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
    fps: 0, fpsT: 0, fpsN: 0, crashShown: false,
  };

  // ---------------- мова
  function applyLang() {
    document.querySelectorAll('[data-t]').forEach(el => { const v = tr(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
    document.documentElement.lang = ST().lang === 'ua' ? 'uk' : ST().lang;
    document.title = tr('title').charAt(0) + tr('title').slice(1).toLowerCase();
    if (window.Shop && G.shopReady) Shop.applyLang();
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
    $('city').classList.toggle('on', mode === 'city'); $('site').classList.toggle('on', mode === 'site'); $('wash').classList.toggle('on', mode === 'wash');
    if (mode !== 'wash' && window.Shop) Shop.stopWash();
    if (mode === 'city' && window.Shop) Shop.applyLang();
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
    G.sand = !!(G.sim && G.simMap && G.simMap !== 'city' && (mode === 'play' || mode === 'pause' || mode === 'crash' || mode === 'layout'));
    WD.W.terrainOn = G.sand;
    if (mode === 'menu') { updMoney(); ensureDemo(); updMapBtn(); }
    layoutControls();
  }

  // ---------------- старт заїзду
  function startRun(mode) {
    mode = typeof mode === 'string' ? mode : (G.lastMode || 'stunt');
    S.init(); S.setVolumes(ST());
    if (mode === 'race') {
      if (save.money < RACE.fee) { toast(tr('rNoMoney') + ' (' + fmtMoney(RACE.fee) + ')'); return; }
      save.money -= RACE.fee; persist(); updMoney(); toast(tr('rFee') + ': −' + fmtMoney(RACE.fee));
    }
    G.lastMode = mode;
    const b = BIKE(save.current), tn = tuneOf(b.id);
    G.simMap = mode === 'courier' ? 'village' : mode === 'race' ? 'enduro' : (ST().map === 'sand' ? 'sand' : 'city');
    if (G.simMap !== 'city' && window.Terrain) window.Terrain.use(G.simMap);
    initMode(mode);
    $('c-lane').textContent = tr('cLane'); $('c-lane').classList.remove('down');
    G.bike = b; G.tune = tn; G.spec = D.buildSpec(b, tn, save.admin, G.simMap);
    G.camZ = 0; G.lastLandN = 0; G.flatShown = false; G.skidding = false;
    G.sim = P.create(G.spec);
    G.camX = 2; G.earn = 0; G.crash = null; G.crashShown = false; G.lastTotal = 0; G.flame = 0;
    G.in = { throttle: 0, clutch: 0, brake: 0 }; G.gasHeld = false; G.keys = {}; G.clutchReturning = false; G.stunt = null; G.pose = 'sit'; updPoseBtn();
    WD.W.cars.length = 0; WD.W.parts.length = 0; WD.W.marks = [];
    $('crash').querySelector('[data-t="crashSub"]').style.display = '';
    show('play');
    if (ST().hints || mode !== 'stunt') { $('hint').textContent = mode === 'courier' ? tr('cHint') : mode === 'race' ? tr('rHint') : ST().clMode === 'stunt' ? tr('stuntNote') : tr('hint1'); $('hint').classList.add('on'); G.hintT = 7; }
    syncControlsUI();
  }
  function endRun() {
    if (!G.sim) return;
    const e = Math.round(G.earn);
    if (e > 0) { save.money += e; S.cash(); }
    G.earn = 0;
    if (G.sim.bestWheelie > save.best) save.best = G.sim.bestWheelie;
    if (G.tune) G.tune.wear = Math.min(1, G.sim.wear || 0);
    if (G.tune && G.sim.hp) G.tune.hp = Object.assign({}, G.sim.hp);
    if (G.tune && G.spec && !G.spec.electric) { G.tune.ew = G.tune.ew || {}; G.tune.ew[G.spec.engId] = Math.min(1, G.sim.engWear || 0); }
    persist(); updMoney();
  }
  function refreshSpec() {
    if (G.sim && G.bike) { G.spec = D.buildSpec(G.bike, G.tune, save.admin, G.simMap); G.sim.spec = G.spec; }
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
  // кнопка «Стант»: тримаєш — піднімає і газує; відпустив — кінець
  function startStunt() {
    if (G.mode !== 'play' || !G.sim || G.sim.crashed || G.stunt) return;
    G.stunt = { t: 0 }; hideHint();
  }
  function stopStunt() {
    if (!G.stunt) return;
    G.stunt = null; G.clutchSrc = 'touch'; G.in.clutch = 0;
    if (!G.keys.KeyW && !G.keys.ArrowUp && !G.gasHeld && !G.gasSlider) G.in.throttle = 0;
  }
  function gameStep(dt) {
    const s = G.sim, sp = s.spec, I = G.in, k = G.keys;
    // газ
    const kbGas = k.KeyW || k.ArrowUp;
    if (kbGas || G.gasHeld) I.throttle = Math.min(1, I.throttle + dt * 3.2);
    else if (!G.gasSlider && (ST().thrMode === 'button' || ST().thrReturn || G.lastGasKb)) I.throttle = Math.max(0, I.throttle - dt * 6);
    G.lastGasKb = kbGas ? true : (G.gasSlider ? false : G.lastGasKb);
    // гальмо
    I.brake = (k.KeyS || k.ArrowDown || G.brakeHeld) && G.pose !== 'stand2' ? 1 : 0;
    I.dh = G.pose === 'stand2' ? 0.2 : G.pose === 'stand1' ? 0.15 : 0;
    // зчеплення з клавіатури
    const kbCl = k.Space || k.ShiftLeft || k.ShiftRight || k.KeyC;
    if (kbCl) { G.clutchSrc = 'kb'; I.clutch = Math.min(1, I.clutch + dt * 9); }
    else if (G.clutchSrc === 'kb') { I.clutch = Math.max(0, I.clutch - dt * 30); if (I.clutch === 0) G.clutchSrc = 'touch'; }
    // зчеплення пружинить назад, коли відпустив палець
    else if (G.clutchReturning && ST().clRet) { I.clutch = Math.max(0, I.clutch - dt / Math.max(0.03, ST().clRetTime)); if (I.clutch === 0) G.clutchReturning = false; }
    // кнопка «Стант»: авто-вижим зчеплення з газом, потім кидок і підтримка газу
    if (G.stunt) {
      const st = G.stunt; st.t += dt; G.clutchReturning = false;
      if (I.brake > 0 && st.t > 0.1) { stopStunt(); }
      else if (st.td == null && (st.t >= 0.55 || (st.t > 0.12 && P.rpmOf(s) > sp.rpmPeak * 0.95))) { st.td = st.t; }
      else if (st.td == null) { G.clutchSrc = 'stunt'; I.clutch = Math.min(1, I.clutch + dt * 12); I.throttle = 1; }
      else {
        // поки тримаєш кнопку — газ сам тримає кут ~35°
        G.clutchSrc = 'touch'; I.clutch = 0;
        const BPs = Math.PI / 2 - Math.atan2(sp.h, sp.b), tg = BPs * 0.85;
        const ctl = clamp(0.35 + (tg - s.theta) * 4 - s.omega * 2.4, 0, 1);
        I.throttle = ctl;
      }
    }
    // автомат
    G.shiftCd -= dt;
    if (ST().gearbox === 'auto' && !sp.cvt && G.shiftCd <= 0 && I.clutch < 0.3) {
      const rpm = P.rpmOf(s);
      if (rpm > sp.rpmRed * 0.93 && s.gear < sp.gears.length) { P.shift(s, 1); G.shiftCd = 0.45; }
      else if (rpm < sp.rpmPeak * 0.42 && s.gear > 1) { P.shift(s, -1); G.shiftCd = 0.45; }
    }
    const n = Math.min(60, Math.ceil(dt / 0.001));
    I.assist = !!G.stunt;
    const Rn = G.run;
    I.roll = Rn && Rn.mode === 'courier' && Rn.laneA > 0.5 ? 0.09 : 0; // трава на узбіччі гальмує
    if (Rn && Rn.mode === 'race' && Rn.count > 0) I.brake = 1;       // на старті тримаємо гальмо
    for (let i = 0; i < n && !s.crashed; i++) P.step(s, I, dt / n);
    // гроші за козла — тільки в режимі «Стант» (тепер значно менше)
    const dW = s.totalWheelie - G.lastTotal; G.lastTotal = s.totalWheelie;
    const BP = Math.PI / 2 - Math.atan2(sp.h, sp.b);
    G.mult = s.theta > BP - 0.17 && s.theta < BP + 0.05 ? 2.5 : s.theta > 0.26 ? 1.5 : 1;
    if (!Rn || Rn.mode === 'stunt') G.earn += dW * 0.18 * G.mult;
    if (Rn && Rn.mode === 'courier') courierStep(dt, s);
    if (Rn && Rn.mode === 'race') raceStep(dt, s);
    // чирки: чорні сліди шини на асфальті
    if (s.skid) { WD.addMark(s.x - s.v * dt, s.x, Math.min(0.7, 0.25 + Math.abs(s.slip) * 0.05)); G.skidding = true; }
    else if (G.skidding) { WD.endMark(); G.skidding = false; }
    // дим від пробуксовки
    if (ST().particles && Math.abs(s.slip) > 1.2 && s.theta < 0.05 && (s.slip > 0 ? s.v < 40 : s.v > 2)) {
      if (Math.random() < Math.min(1, Math.abs(s.slip) * dt * 6)) WD.addPart({ type: 'smoke', x: s.x - 0.1, y: 0.1 + (G.sand ? s.y : 0), vx: -Math.abs(s.slip) * 0.4 + s.v * 0.5, vy: 0.4 + Math.random() * 0.5, life: 1.4, max: 1.4, size: 0.12 });
    }
    if (s.landed > 0) { if (ST().shake) G.shake = Math.max(G.shake, s.landed * 10); S.thump(s.landed); s.landed = 0; }
    if (s.limiter && I.throttle > 0.8) G.flame = Math.max(G.flame, 0.05);
    if (s.pop > 0) { G.flame = Math.max(G.flame, 0.07); if (!G.popS) { S.pop(0.6); G.popS = true; } } else G.popS = false;
    // бруд: з часом мотоцикл брудниться (на піску — значно швидше)
    if (G.tune) G.tune.dirt = Math.min(1, (G.tune.dirt || 0) + Math.abs(s.v) * dt * (G.sand ? 1 / 2500 : 1 / 25000));
    // багата суміш — чорний дим з вихлопу
    if (ST().particles && G.spec.smoke > 0 && I.throttle > 0.3 && Math.random() < dt * 30 * Math.min(1, G.spec.smoke)) {
      const ep = local2world(-0.2 * G.bike.wb, -0.2 * G.bike.wb, s.theta, s.x, G.bike.R, 0);
      WD.addPart({ type: 'smoke', x: ep[0], y: 0.25 + (G.sand ? s.y : 0), vx: s.v * 0.6 - 0.5, vy: 0.3 + Math.random() * 0.4, life: 1.2, max: 1.2, size: 0.1, dark: true });
    }
    // іскри з крила по асфальту
    if (s.scrape > 0) {
      const wb = G.bike.wb, tp = local2world(-0.26 * wb, -0.53 * wb, s.theta, s.x, G.bike.R, 0);
      if (ST().particles) { const nn = Math.random() < s.scrape * dt * 110 ? 1 + (Math.random() * 3 | 0) : 0; for (let j = 0; j < nn; j++) WD.addPart({ type: 'spark', x: tp[0], y: 0.02 + (G.sand ? s.y : 0), vx: -1.5 + (Math.random() - 0.3) * 4, vy: 0.6 + Math.random() * 2.6, life: 0.45, max: 0.45 }); }
      if (ST().shake) G.shake = Math.max(G.shake, 1.5 * s.scrape);
    }
    // рельєф: приземлення, пил з-під заднього колеса
    if (G.sand) {
      if (s.landN !== G.lastLandN) { G.lastLandN = s.landN; onLand(s.lastLand); }
      if (ST().particles && !s.air && s.v > 4 && Math.random() < dt * s.v * 0.9) WD.addPart({ type: 'dust', x: s.x - 0.15, y: s.y + 0.08, vx: -s.v * 0.25 + (Math.random() - 0.5), vy: 0.3 + Math.random() * 0.6, life: 0.9, max: 0.9, size: 0.07 });
      if (s.flat && !G.flatShown) { G.flatShown = true; toast(tr('flatTire')); }
    }
    if (s.crashed && !G.crash) beginCrash();
  }
  function GZ(x) { return G.sand && window.Terrain ? window.Terrain.H(x) : 0; }
  function onLand(l) {
    const s = G.sim; if (!l) return;
    if (ST().shake) G.shake = Math.max(G.shake, Math.min(14, l.impact * 1.4));
    if (ST().particles) for (let j = 0; j < 8; j++) WD.addPart({ type: 'dust', x: s.x + (Math.random() - 0.3) * 0.6, y: s.y + 0.05, vx: -1 + Math.random() * 3 + s.v * 0.2, vy: 0.5 + Math.random() * 1.5, life: 0.9, max: 0.9, size: 0.09 });
    if (l.sev >= 0.05) {
      const top = Object.keys(l.dmg).sort((a, b2) => l.dmg[b2] - l.dmg[a])[0];
      toast(tr('hardLand') + ' ' + tr('hp' + top[0].toUpperCase() + top.slice(1)) + ' −' + Math.round(l.dmg[top] * 100) + '%');
    } else if (l.air > 0.35 && Math.abs(l.eps) < 0.4 && (!G.run || G.run.mode === 'stunt')) {
      const bonus = Math.round(l.air * 7 + l.dist * 0.35); G.earn += bonus; toast(tr('cleanLand') + ' +$' + bonus);
    }
    // кур'єр: жорстке приземлення — продукти вилітають із сумки
    if (G.run && G.run.mode === 'courier') {
      const thr = 3.3 * (s.spec.landSafe || 7) / 7;
      if (l.impact > thr) loseItems(l.impact > thr + 2.4 ? 2 : 1);
    }
  }

  // ---------------- падіння
  function local2world(lx, ly, theta, x, R, lift) {
    const ux = lx / 300, uy = -(ly - R) / 300;
    return [x + ux * Math.cos(theta) - uy * Math.sin(theta), (lift || 0) + ux * Math.sin(theta) + uy * Math.cos(theta)];
  }
  function beginCrash() {
    const s = G.sim, b = G.bike;
    const hip = local2world(b.a.hip[0], b.a.hip[1], s.theta, s.x, b.R, 0);
    G.crash = { t: 0, phi: G.sand ? s.phi : 0, theta: s.theta, omega: Math.max(1, s.omega), v: s.v, x: s.x, down: false, lift: 0,
      pose: DB.riderPose(b.a, s.theta), r: { x: hip[0], y: hip[1], vx: s.v * 0.7, vy: 1.4, rot: s.theta, vr: 2.6 } };
    // реальні пошкодження від падіння: чим швидше і кривіше впав — тим сильніше (лікується в гаражі)
    const rnd = () => Math.random();
    const hit = (0.6 + rnd() * 0.8) * (0.4 + s.v * 0.05 + Math.min(1.5, Math.abs(s.omega) * 0.15)) * (G.spec && G.spec.cage ? 0.55 : 1);
    const dmgMap = { headon: { fork: 0.4, frame: 0.2 }, loop: { frame: 0.18, arm: 0.14 }, flip: { frame: 0.3, fork: 0.2, arm: 0.12 }, face: { fork: 0.38, frame: 0.18 }, wall: { fork: 0.45, frame: 0.3 } }[s.crashReason] || {};
    G.crashDmg = {};
    if (!s.spec.god && G.sand) for (const k in dmgMap) { const d = Math.min(1, dmgMap[k] * hit); const before = s.hp[k]; s.hp[k] = Math.max(0, s.hp[k] - d); G.crashDmg[k] = before - s.hp[k]; }
    // якщо деталь не витримала — вона ламається по-справжньому (розвалюється)
    if (s.crashReason === 'loop' || s.crashReason === 'flip' || s.crashReason === 'face' || s.crashReason === 'wall') {
      if (s.hp.frame <= 0.001) s.crashReason = 'frame'; else if (s.hp.fork <= 0.001) s.crashReason = 'fork'; else if (s.hp.arm <= 0.001) s.crashReason = 'arm';
    }
    // поломка конструкції: частини відлітають
    const R0 = s.crashReason;
    const mk = (id, px, dir) => ({ id, px, ox: 0, oy: 0, vx: dir * (1.8 + rnd() * 3), vy: 2.5 + rnd() * 3, rot: 0, vr: dir * -(3 + rnd() * 4) });
    G.crash.parts = [];
    if (R0 === 'fork' || R0 === 'frame') G.crash.parts.push(mk('f', b.wb, 1));
    if (R0 === 'arm' || R0 === 'frame') G.crash.parts.push(mk('r', 0, -1));
    if (G.crash.parts.length) { S.crash(); if (ST().particles) for (let i = 0; i < 16; i++) WD.addPart({ type: 'spark', x: s.x + b.wb * 0.4 / 300, y: (G.sand ? window.Terrain.H(s.x) : 0) + 0.5, vx: s.v * 0.5 + (rnd() - 0.5) * 8, vy: 1 + rnd() * 5, life: 0.6, max: 0.6 }); }
    S.crash(); if (ST().shake) G.shake = 14;
    G.in.throttle = 0;
    const Rn = G.run;
    if (Rn && Rn.mode === 'courier' && !Rn.done) { loseItems(Rn.items); Rn.done = true; Rn.res = { ok: false, why: s.crashReason === 'headon' ? 'cHeadon' : 'cSpill' }; G.earn = 0; }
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
    const gone = id => c.parts && c.parts.some(p => p.id === id);
    const pts = [[0.3 * wb, -0.56 * wb, 0], [0.45 * wb, -0.12 * wb, 0]];
    if (!gone('r')) pts.push([-0.26 * wb, -0.55 * wb, 0], [0, 0, Rm]);
    if (!gone('f')) pts.push([0.55 * wb, -0.72 * wb, 0], [wb, 0, Rm]);
    for (const [px, py, r] of pts) {
      low = Math.min(low, local2world(px, py, c.theta, 0, b.R, 0)[1] - r);
    }
    c.lift += (-low - c.lift) * Math.min(1, dt * 12);
    if (c.down && c.v > 0.6 && ST().particles && Math.random() < dt * 40) {
      const tp = local2world(-0.26 * wb, -0.55 * wb, c.theta, c.x, b.R, c.lift);
      WD.addPart({ type: 'spark', x: tp[0], y: 0.02 + GZ(c.x), vx: c.v * 0.5 + (Math.random() - 0.5) * 4, vy: 1 + Math.random() * 3, life: 0.5, max: 0.5 });
    }
    if (c.parts) for (const p of c.parts) {
      p.vy -= 9.8 * dt; p.ox += p.vx * dt; p.oy += p.vy * dt; p.rot += p.vr * dt;
      const hl = Math.max(0, local2world(p.px, 0, c.theta, c.x, b.R, c.lift)[1] - Rm);
      if (p.oy < -hl) { p.oy = -hl; if (p.vy < -1.2) { p.vy = -p.vy * 0.3; S.thump(0.4); } else p.vy = 0; p.vx *= 1 - Math.min(1, 4 * dt); p.vr *= 1 - Math.min(1, 5 * dt); }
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
    if (c.t > 2.3 && !G.crashShown) {
      const Rn = G.run;
      if (Rn && Rn.mode === 'race' && !Rn.done) respawn();
      else if (Rn && Rn.mode === 'courier') showResult();
      else showCrashPanel();
    }
  }
  function showCrashPanel() {
    G.crashShown = true;
    $('r-title').textContent = tr('crashed'); $('r-l1').textContent = tr('best'); $('r-l2').textContent = tr('dist');
    $('crash').querySelector('[data-t="crashSub"]').style.display = '';
    const s = G.sim, rec = s.bestWheelie > save.best;
    $('r-best').textContent = s.bestWheelie.toFixed(1) + ' м';
    $('r-dist').textContent = s.x.toFixed(0) + ' м';
    $('r-earn').textContent = '+' + fmtMoney(G.earn);
    const dm = Object.entries(G.crashDmg || {}).filter(([, v]) => v > 0.005).map(([k, v]) => tr('hp' + k[0].toUpperCase() + k.slice(1)) + ' −' + Math.round(v * 100) + '%').join(', ');
    $('r-reason').textContent = (s.crashReason ? (tr('reason' + s.crashReason[0].toUpperCase() + s.crashReason.slice(1)) || '') : '') + (dm ? ' · ' + dm : '');
    $('rec').style.display = rec ? 'block' : 'none';
    endRun();
    show('crash');
  }

  // ---------------- режими: кур'єр (село) і ендуро-гонка
  const RACE = { fee: 30, prize: [300, 100] };
  const BOT_NAMES = ['Вітьок', 'Сєрий', 'Толян', 'Макс', 'Дімон'];
  const BOT_COL = ['#2d7fd6', '#e0a21b', '#3aa860', '#8e44ad', '#d35400'];
  const ITEMS = ['milk', 'bread', 'eggs', 'apple', 'sausage', 'tomato', 'kefir', 'cheese'];
  const TT = () => window.Terrain;
  function initMode(mode) {
    const R = G.run = { mode, t: 0, done: false, fly: [] };
    if (mode === 'courier') {
      R.max = 6; R.items = 6; R.bag = ITEMS.slice().sort(() => Math.random() - 0.5).slice(0, 6);
      R.dest = Math.round(430 + Math.random() * 360); R.lane = 0; R.laneA = 0; R.onc = null; R.nextOnc = 70 + Math.random() * 60;
      R.wheelieT = 0; R.pvy = 0; R.jolt = 0; R.joltCd = 0; R.stopT = 0;
    } else if (mode === 'race') {
      R.count = 3.4; R.finish = TT().finish; R.bots = [];
      const pool = ['dirt', 'dirt', 'dirt', 'dirt', 'dirt'], depth = [0.55, 0.3, -0.32, -0.6, 0.8];
      for (let i = 0; i < 5; i++) {
        const bike = BIKE(pool[i]), skill = [0.97, 0.9, 0.84, 0.78, 0.72][i] - Math.random() * 0.06;
        const btune = D.defaultTune(bike); btune.eq.paint = BOT_COL[i];
        R.bots.push({ name: BOT_NAMES[i], col: BOT_COL[i], bike, tune: btune, skill, dz: depth[i], vmax: 11 + skill * 7.5, acc: 2.6 + skill * 2.4,
          x: [1.6, 0.8, -2.2, -3.4, 2.4][i], y: 0, vy: 0, v: 0, air: false, th: 0, wa: 0, crashT: 0, fin: 0, react: 0.12 + Math.random() * 0.4 });
      }
    }
  }
  // бот гонки: кінематика по профілю з польотами з трамплінів і падіннями на жорстких приземленнях
  function botStep(b, dt) {
    const T = TT(), R = G.run;
    b.wa += b.v / (b.bike.R / 300) * dt;
    if (b.crashT > 0) { b.crashT -= dt; b.v = 0; b.y = T.H(b.x); b.th += (Math.atan(T.dH(b.x)) - b.th) * Math.min(1, dt * 4); return; }
    if (R.t < b.react) return;
    const sl = T.dH(b.x);
    let vt = b.vmax * (1 - 0.4 * Math.max(0, sl) + 0.15 * Math.max(0, -sl));
    for (const f of T.features) { const d = f.x - b.x; if (d > 0 && d < 26) { if (f.kind === 'pit') vt *= 0.62; else if (f.kind === 'kicker' || f.kind === 'table') vt *= 0.82; else if (f.kind === 'bumps' || f.kind === 'whoops') vt *= 0.78; break; } }
    vt *= 1 + Math.sin(R.t * 0.7 + b.dz * 9) * 0.05;
    if (b.x > R.finish + 25) vt = 0;
    if (!b.air) {
      b.v += clamp(vt - b.v, -7 * dt, b.acc * dt * (b.v < 6 ? 1.4 : 1));
      b.x += b.v * dt;
      if (b.v > 6 && b.v * b.v * T.d2H(b.x) < -11) { b.air = true; b.vy = b.v * sl; b.y = T.H(b.x - b.v * dt); }
      else b.y = T.H(b.x);
      b.th += (Math.atan(T.dH(b.x)) - b.th) * Math.min(1, dt * 10);
    } else {
      b.vy -= 9.8 * dt; b.y += b.vy * dt; b.x += b.v * dt;
      b.th += (Math.atan(T.dH(b.x)) * 0.5 + 0.06 - b.th) * Math.min(1, dt * 2.2);
      const gh = T.H(b.x);
      if (b.y <= gh) {
        const imp = -(b.vy - b.v * T.dH(b.x));
        b.air = false; b.y = gh;
        if (imp > 6 && Math.random() < (imp - 5.5) * 0.07 * (1.25 - b.skill)) { b.crashT = 2.4 + Math.random(); b.v = 0; }
        else b.v *= imp > 5 ? 0.86 : 0.97;
      }
    }
    if (!b.fin && b.x >= R.finish) b.fin = R.t;
  }
  function placeOf() {
    const R = G.run, s = G.sim; let p = 1;
    for (const b of R.bots) {
      if (R.done) { if (b.fin && b.fin < R.ptime) p++; }
      else if (b.fin || b.x > s.x) p++;
    }
    return p;
  }
  function loseItems(n, why) {
    const R = G.run, s = G.sim, b = G.bike; if (!R || R.mode !== 'courier' || R.done) return;
    n = Math.min(n, R.items); if (n <= 0) return;
    const bag = local2world(b.a.hip[0] - 0.3 * b.wb, b.a.hip[1] - 0.1 * b.wb, s.thW || s.theta, s.x, b.R, 0);
    for (let i = 0; i < n; i++) {
      R.items--; const kind = R.bag[R.items];
      R.fly.push({ kind, x: bag[0], y: bag[1] + (G.sand ? s.y : 0), vx: s.v * 0.55 - 1.5 - Math.random() * 2, vy: 2 + Math.random() * 2.5, rot: 0, vr: (Math.random() - 0.5) * 12, rest: false });
    }
    toast(tr('cLost') + ' ' + R.items + '/' + R.max); S.thump(0.5);
  }
  function courierStep(dt, s) {
    const R = G.run, T = TT();
    R.t += dt; if (R.done) return;
    R.laneA += clamp(R.lane - R.laneA, -dt * 3.2, dt * 3.2);
    // високий козел — продукти висипаються з сумки
    if (s.theta > 0.5) { R.wheelieT += dt; if (R.wheelieT > 0.7) { loseItems(1); R.wheelieT = 0; } } else R.wheelieT = Math.max(0, R.wheelieT - dt * 2);
    // різкий поштовх на кочці (без польоту)
    R.joltCd -= dt;
    if (!s.air) { const av = (s.vy - R.pvy) / Math.max(1e-3, dt); R.jolt += (av - R.jolt) * Math.min(1, dt * 25); } else R.jolt = 0;
    R.pvy = s.vy;
    const js = 85 * (s.spec.landSafe || 7) / 7;
    if (R.jolt > js && R.joltCd <= 0) { R.joltCd = 0.8; if (Math.random() < 0.35) loseItems(1); }
    // зустрічний мотоцикл
    if (!R.onc && s.x > R.nextOnc && s.x < R.dest - 50) {
      const bk = BIKE(['scooty', 'dirt', 'cruiser', 'scooty'][Math.random() * 4 | 0]);
      R.onc = { x: s.x + 55 + s.v * 1.6, v: 8 + Math.random() * 4, bike: bk, tune: D.defaultTune(bk), wa: 0, hit: false };
      R.warn = 2.5; S.click();
    }
    if (R.warn > 0) R.warn -= dt;
    const o = R.onc;
    if (o) {
      if (!o.hit) o.x -= o.v * dt;
      o.wa += o.v / (o.bike.R / 300) * dt;
      const wbP = G.bike.wb / 300, wbO = o.bike.wb / 300;
      if (!o.hit && R.laneA < 0.5 && o.x - wbO < s.x + wbP && o.x > s.x - 0.3 && !s.crashed) { o.hit = true; s.crashed = true; s.crashReason = 'headon'; }
      if (o.x < s.x - 40 || (o.hit && G.crash && G.crash.t > 3)) { R.onc = null; R.nextOnc = s.x + 100 + Math.random() * 110; }
    }
    // доставка
    if (s.x > R.dest - 7 && s.x < R.dest + 10 && s.v < 1.6) { R.stopT += dt; if (R.stopT > 0.4) finishCourier(true); }
    else R.stopT = 0;
    if (s.x > R.dest + 32) finishCourier(false, 'cMissed');
    else if (R.items <= 0) finishCourier(false, 'cEmpty');
  }
  function finishCourier(ok, why) {
    const R = G.run; if (R.done) return; R.done = true;
    let pay = 0, tip = 0;
    if (ok) {
      pay = Math.round((35 + R.dest * 0.05) * R.items / R.max);
      if (R.t < R.dest / 9 && R.items === R.max) tip = Math.round(pay * 0.2);
      G.earn = pay + tip;
    } else G.earn = 0;
    R.res = { ok, why, pay, tip };
    setTimeout(() => { if (G.run === R && (G.mode === 'play' || G.mode === 'pause')) showResult(); }, ok ? 900 : 600);
  }
  function raceStep(dt, s) {
    const R = G.run;
    if (R.count > 0) {
      const c0 = Math.ceil(R.count); R.count -= dt;
      if (Math.ceil(R.count) !== c0) S.click();
      if (R.count <= 0) toast(tr('rGo'));
      return;
    }
    R.t += dt;
    for (const b of R.bots) botStep(b, dt);
    if (!R.done && s.x >= R.finish) {
      R.done = true; R.ptime = R.t; R.place = placeOf();
      const pr = RACE.prize[R.place - 1] || 0; G.earn = pr;
      S.cash();
      setTimeout(() => { if (G.run === R && (G.mode === 'play' || G.mode === 'pause')) showResult(); }, 1500);
    }
  }
  function respawn() {
    const c = G.crash, T = TT(), hp = Object.assign({}, G.sim.hp);
    const sp = G.spec; sp.hp = hp;
    const s = P.create(sp);
    let x = Math.max(1, c.x - 3); for (let k = 0; k < 40 && Math.abs(T.dH(x)) > 0.08; k++) x -= 1; // ставимо на рівне місце
    s.x = x; s.y = T.H(x); s.hp = hp; s.flat = hp.tire <= 0.001; s.stalled = !!sp.noStart; s.wear = G.sim.wear; s.engWear = G.sim.engWear;
    G.sim = s; G.crash = null; G.crashShown = false; G.lastTotal = 0; G.lastLandN = 0; G.camX = x + 2;
    G.in.throttle = 0; G.in.clutch = 0; G.stunt = null; toast(tr('rUp'));
  }
  function showResult() {
    const R = G.run, s = G.sim;
    G.crashShown = true;
    const L1 = $('r-l1'), L2 = $('r-l2'), H = $('r-title');
    $('rec').style.display = 'none';
    if (R.mode === 'courier') {
      const r = R.res || { ok: false, why: 'cSpill' };
      H.textContent = tr(r.ok ? 'cDone' : 'cFail');
      $('r-reason').textContent = r.ok ? (r.tip ? '+' + fmtMoney(r.tip) + ' ' + tr('cTip') : '') : tr(r.why || 'cSpill');
      L1.textContent = tr('cItems'); $('r-best').textContent = R.items + '/' + R.max;
      L2.textContent = tr('cTime'); $('r-dist').textContent = R.t.toFixed(1) + ' c';
    } else {
      H.textContent = tr('rRes');
      $('r-reason').textContent = R.place <= 2 ? '' : tr('rNoPrize');
      L1.textContent = tr('rPlace'); $('r-best').textContent = R.place + ' / ' + (R.bots.length + 1);
      L2.textContent = tr('cTime'); $('r-dist').textContent = R.ptime.toFixed(1) + ' c';
    }
    $('r-earn').textContent = '+' + fmtMoney(G.earn);
    $('crash').querySelector('[data-t="crashSub"]').style.display = 'none';
    endRun();
    show('crash');
  }
  // предмети з сумки: маленькі фігурки, що летять і котяться по землі
  function drawItem(c, kind, sz) {
    const f = (col, x, y, w, h, r) => { c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r || 0) : c.rect(x, y, w, h); c.fill(); };
    if (kind === 'milk' || kind === 'kefir') { f('#f5f5f0', -sz * 0.3, -sz * 0.6, sz * 0.6, sz * 1.2, 2); f(kind === 'milk' ? '#2d7fd6' : '#3aa860', -sz * 0.3, -sz * 0.1, sz * 0.6, sz * 0.35); }
    else if (kind === 'bread') f('#c98a3e', -sz * 0.6, -sz * 0.3, sz * 1.2, sz * 0.6, sz * 0.3);
    else if (kind === 'eggs') { f('#c8b48a', -sz * 0.6, -sz * 0.25, sz * 1.2, sz * 0.5, 2); c.fillStyle = '#f7f1e3'; for (const dx of [-0.35, 0, 0.35]) { c.beginPath(); c.ellipse(dx * sz, -sz * 0.3, sz * 0.15, sz * 0.2, 0, 0, 7); c.fill(); } }
    else if (kind === 'sausage') f('#c0605a', -sz * 0.7, -sz * 0.17, sz * 1.4, sz * 0.34, sz * 0.17);
    else if (kind === 'cheese') { c.fillStyle = '#f2c94c'; c.beginPath(); c.moveTo(-sz * 0.5, sz * 0.3); c.lineTo(sz * 0.5, sz * 0.3); c.lineTo(sz * 0.5, -sz * 0.3); c.closePath(); c.fill(); }
    else { c.fillStyle = kind === 'apple' ? '#c0392b' : '#e74c3c'; c.beginPath(); c.arc(0, 0, sz * 0.38, 0, 7); c.fill(); c.fillStyle = '#3aa860'; c.fillRect(-1, -sz * 0.5, 3, sz * 0.18); }
  }
  // інший мотоцикл у світі (бот або зустрічний): позиція в метрах, нахил, глибина (dz>0 — далі від камери)
  function drawOther(o, x, y, th, dz, flip, ppm, accent) {
    const k = ppm / 300 * (1 - dz * 0.12), rx = WD.X(x, 1, G.camX), ry = WD.W.gY - y * ppm - dz * ppm * 0.55;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(rx + (flip ? -1 : 1) * o.bike.wb * k / 2, ry + 2, o.bike.wb * k / 2 + ppm * 0.2, ppm * 0.05, 0, 0, 7); ctx.fill();
    ctx.translate(rx, ry); ctx.rotate(-th); if (flip) ctx.scale(-1, 1); ctx.scale(k, k); ctx.translate(0, -o.bike.R);
    DB.drawBike(ctx, o.bike, o.tune, { theta: 0, wheelAngle: o.wa, frontAngle: o.wa * o.bike.R / (o.bike.Rf || o.bike.R), ww: o.v / (o.bike.R / 300), frontW: o.v / (o.bike.R / 300), sr: 0, sf: 0 }, { res: k > 0.45 ? 1 : 0.75, rider: true, accent });
    ctx.restore();
  }
  function drawBanner(x, ppm, text, checker) {
    const T = TT(), px = WD.X(x, 1, G.camX), gy = WD.W.gY - T.H(x) * ppm, hgt = ppm * 3.2, wid = ppm * 4.2;
    ctx.fillStyle = '#333'; ctx.fillRect(px - wid / 2, gy - hgt, ppm * 0.12, hgt + ppm * 0.6); ctx.fillRect(px + wid / 2, gy - hgt, ppm * 0.12, hgt + ppm * 0.6);
    const bh = ppm * 0.55;
    if (checker) { const n = 14; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; ctx.fillRect(px - wid / 2 + i * wid / n, gy - hgt + j * bh / 2, wid / n + 1, bh / 2 + 1); } }
    else { ctx.fillStyle = '#c0392b'; ctx.fillRect(px - wid / 2, gy - hgt, wid, bh); }
    ctx.fillStyle = checker ? '#ffd23a' : '#fff'; ctx.font = `800 ${Math.round(bh * 0.6)}px Rubik, sans-serif`; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 3; ctx.strokeText(text, px, gy - hgt + bh * 0.72); ctx.fillText(text, px, gy - hgt + bh * 0.72);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(px - wid / 2, gy - ppm * 0.02, wid, ppm * 0.06);
  }
  function drawHouseMark(x, ppm, label, shop) {
    const T = TT(), px = WD.X(x, 1, G.camX), gy = WD.W.gY - T.H(x) * ppm - ppm * 0.15, hw = ppm * 4.6, hh = ppm * 2.4;
    ctx.fillStyle = shop ? '#c9d7dc' : '#f0e2b6'; ctx.fillRect(px - hw / 2, gy - hh, hw, hh);
    ctx.fillStyle = shop ? '#2f6e9c' : '#8e3b2a';
    if (shop) ctx.fillRect(px - hw / 2 - ppm * 0.2, gy - hh - ppm * 0.6, hw + ppm * 0.4, ppm * 0.6);
    else { ctx.beginPath(); ctx.moveTo(px - hw / 2 - ppm * 0.3, gy - hh); ctx.lineTo(px, gy - hh - ppm * 1.5); ctx.lineTo(px + hw / 2 + ppm * 0.3, gy - hh); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#ffcf7a'; ctx.fillRect(px - hw * 0.35, gy - hh * 0.7, ppm * 0.8, ppm * 0.7); ctx.fillRect(px + hw * 0.18, gy - hh * 0.7, ppm * 0.8, ppm * 0.7);
    ctx.fillStyle = '#5a3d26'; ctx.fillRect(px - ppm * 0.4, gy - ppm * 1.5, ppm * 0.8, ppm * 1.5);
    ctx.font = `800 ${Math.round(ppm * 0.36)}px Rubik, sans-serif`; ctx.textAlign = 'center';
    if (shop) { ctx.fillStyle = '#fff'; ctx.fillText(label, px, gy - hh - ppm * 0.17); }
    else {
      // мітка адреси над хатою
      const my = gy - hh - ppm * 2.3 + Math.sin(performance.now() / 300) * ppm * 0.1;
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(px, my, ppm * 0.42, Math.PI * 0.85, Math.PI * 0.15); ctx.lineTo(px, my + ppm * 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1b1407'; ctx.beginPath(); ctx.arc(px, my, ppm * 0.16, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; ctx.strokeText(label, px, my - ppm * 0.6); ctx.fillText(label, px, my - ppm * 0.6);
      // зона зупинки
      const z0 = WD.X(x - 7, 1, G.camX), z1 = WD.X(x + 10, 1, G.camX);
      ctx.fillStyle = 'rgba(255,210,58,0.22)'; ctx.fillRect(z0, gy + ppm * 0.12, z1 - z0, ppm * 0.3);
    }
  }
  // усе, що режим малює позаду гравця
  function drawModeBack(ppm, s) {
    const R = G.run; if (!R) return;
    if (R.mode === 'courier') {
      drawHouseMark(-3, ppm, tr('shopName'), true);
      drawHouseMark(R.dest, ppm, tr('cHouse') + ' №' + (R.dest % 97 + 3), false);
      const o = R.onc; if (o) { const T = TT(); drawOther(o, o.x, T.H(o.x), Math.atan(T.dH(o.x)), 0.05, true, ppm, '#2d7fd6'); if (WD.beam && ST().quality !== 'low') WD.beam(ctx, WD.X(o.x - o.bike.wb / 300 * 0.95, 1, G.camX), WD.W.gY - (T.H(o.x) + 0.85) * ppm, Math.PI - 0.06, ppm * 9, 'rgba(255,246,216,A)', 0.14); }
    } else if (R.mode === 'race') {
      drawBanner(-1.2, ppm, 'START', false);
      drawBanner(R.finish, ppm, tr('rFinish'), true);
      const T = TT();
      for (const b of R.bots.filter(b => b.dz > 0).sort((a, c) => c.dz - a.dz)) drawOther(b, b.x, b.y, b.th, b.dz, false, ppm, b.col);
    }
  }
  function drawModeFront(ppm, s) {
    const R = G.run; if (!R) return;
    if (R.mode === 'race') for (const b of R.bots.filter(b => b.dz <= 0).sort((a, c) => c.dz - a.dz)) drawOther(b, b.x, b.y, b.th, b.dz, false, ppm, b.col);
    if (R.fly && R.fly.length) {
      const T = TT();
      for (const f of R.fly) {
        if (!f.rest) { f.vy -= 9.8 * 0.016; f.x += f.vx * 0.016; f.y += f.vy * 0.016; f.rot += f.vr * 0.016; const gh = T.H(f.x) + 0.08; if (f.y < gh) { f.y = gh; if (f.vy < -2) { f.vy *= -0.3; f.vx *= 0.6; } else { f.vy = 0; f.vx *= 0.9; if (Math.abs(f.vx) < 0.2) f.rest = true; } } }
        ctx.save(); ctx.translate(WD.X(f.x, 1, G.camX), WD.W.gY - f.y * ppm + R.laneA * ppm * 0.5); ctx.rotate(-f.rot); drawItem(ctx, f.kind, ppm * 0.22); ctx.restore();
      }
    }
  }
  // термосумка кур'єра на багажнику (локальні координати мотоцикла)
  function drawBag(b, R) {
    const hp = b.a.hip, w = 0.3 * b.wb, h = 0.32 * b.wb, x = hp[0] - w * 1.3, y = hp[1] - h * 0.78;
    ctx.fillStyle = '#f39c12'; ctx.strokeStyle = '#7a4a05'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 14) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d35400'; ctx.fillRect(x, y + h * 0.12, w, h * 0.1);
    ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(h * 0.17)}px Rubik, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('ЇЖА', x + w / 2, y + h * 0.62);
    // скільки лишилось — кришка трохи відкрита, коли продукти вже випадали
    if (R.items < R.max) { ctx.save(); ctx.translate(x + w, y); ctx.rotate(-0.35); ctx.fillStyle = '#e67e22'; ctx.fillRect(-w, -h * 0.08, w, h * 0.1); ctx.restore(); }
  }

  // ---------------- рендер
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1) * Math.max(0.75, ST().res);
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    G.dpr = dpr;
  }
  function render(dt) {
    const w = cv.width, h = cv.height;
    const ppm = Math.min(h * 0.24, w * 0.12) * ST().zoom;
    WD.resize(w, h, ppm);
    const anc = G.mode === 'menu' ? (w > h * 1.2 ? (w < 900 ? 0.7 : 0.6) : 0.3) : 0.3;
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
    const sand = !!(G.sand && src.sim === G.sim && window.Terrain), TT = window.Terrain;
    if (sand) {
      const zt = crash ? TT.H(crash.x) : s.y;
      if (G.camZ == null || Math.abs(G.camZ - zt) > 25) G.camZ = zt;
      G.camZ += (zt - G.camZ) * Math.min(1, dt * (s.air ? 2.4 : 5));
      WD.W.gY = WD.W.gY0 + G.camZ * ppm;
      WD.drawSand(ctx, G.camX, G.camZ, q);
    } else { WD.W.gY = WD.W.gY0; WD.drawScene(ctx, G.camX, { quality: q, rain: ST().rain, dt }); }
    const gY = WD.W.gY, k = ppm / 300;
    const zb = sand ? (crash ? TT.H(crash.x) : s.y) : 0, gB = gY - zb * ppm;
    const theta = sand ? (crash ? crash.theta + crash.phi : s.thW) : (crash ? crash.theta : s.theta), lift = crash ? crash.lift : 0;
    const laneDy = !live && G.run && G.run.mode === 'courier' ? (0.12 + G.run.laneA * 0.5) * ppm : 0;
    if (sand && !live) drawModeBack(ppm, s);
    const rx = WD.X(bx, 1, G.camX), ry = gB - lift * ppm + laneDy;
    const A = b.a, tune = src.tune;
    const toScr = (lx, ly) => { const x = k * lx, y = k * (ly - b.R); return [rx + x * Math.cos(theta) + y * Math.sin(theta), ry - x * Math.sin(theta) + y * Math.cos(theta)]; };
    if (!sand) WD.drawMarks(ctx, G.camX, gY, ppm);
    // тінь
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(rx + b.wb * k * Math.cos(theta) / 2, gB + 2 + laneDy, b.wb * k * Math.max(0.3, Math.cos(theta)) / 2 + ppm * 0.35, ppm * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    // неон на асфальт
    const neon = D.PARTS.neon.items.find(i => i.id === tune.eq.neon);
    if (neon && neon.c && q !== 'low') {
      const led = tune.led || { under: true };
      if (led.under) WD.groundGlow(ctx, rx + b.wb * k * Math.cos(theta) / 2, gB, ppm * 1.5, neon.c, 0.55);
      if (led.wheels && !(crash && crash.down)) { WD.groundGlow(ctx, rx, gB, ppm * 0.6, neon.c, 0.4); if (theta < 0.25) WD.groundGlow(ctx, rx + b.wb * k * Math.cos(theta), gB, ppm * 0.6, neon.c, 0.4); }
    }
    // фара
    if (q !== 'low' && !(crash && crash.down)) {
      const L = D.PARTS.light.items.find(i => i.id === tune.eq.light) || { c: '#fff6d8' };
      const [r0, g0, b0] = DB.hexRgb(L.c);
      const lp = toScr(A.light[0], A.light[1]);
      WD.beam(ctx, lp[0], lp[1], -theta + 0.06, ppm * 12, `rgba(${r0},${g0},${b0},A)`, 0.16);
      WD.groundGlow(ctx, lp[0] + ppm * 4 * Math.cos(theta), gB, ppm * 2.5 * Math.cos(theta) + 2, L.c, 0.12 * Math.cos(theta));
    }
    // мотоцикл
    ctx.save();
    ctx.translate(rx, ry); ctx.rotate(-theta); ctx.scale(k, k); ctx.translate(0, -b.R);
    const dbo = { res: k > 0.95 ? 1.5 : k > 0.45 ? 1 : 0.75, rider: !crash, pose: !live && !crash ? G.pose : 'sit', bend: s.bendV !== undefined ? s.bendV : s.bend !== undefined ? Math.min(1.75, s.bend * 1.2) : 0, wear: s.wear !== undefined ? s.wear : undefined, hp: s.hp, flat: s.flat };
    if (crash && crash.parts && crash.parts.length) {
      // поломка: рама/маятник/вилка розвалюються, частини розлітаються окремо
      const wb = b.wb, hasF = crash.parts.some(p => p.id === 'f'), hasR = crash.parts.some(p => p.id === 'r');
      // рваний злам: однакова зубчаста лінія з обох боків, щоб частини були «відірвані» одна від одної
      const edge = (x0, seed) => { const pts = []; for (let y = -0.85 * wb, i = 0; y <= 0.3 * wb; y += wb * 0.05, i++) { const h = Math.sin(seed * 91.7 + i * 12.9898) * 43758.5453; pts.push([x0 + ((h - Math.floor(h)) - 0.5) * wb * 0.09 + (i % 2 ? wb * 0.012 : -wb * 0.012), y]); } return pts; };
      const eR = edge(0.28 * wb, 1), eF = edge(0.6 * wb, 2);
      const tracePoly = (L, R) => { // L/R: ліва/права межа (масиви точок) або null = нескінченність
        ctx.beginPath();
        const top = -0.9 * wb, bot = 0.35 * wb;
        if (L) { ctx.moveTo(L[0][0], top); for (const p of L) ctx.lineTo(p[0], p[1]); ctx.lineTo(L[L.length - 1][0], bot); } else { ctx.moveTo(-1e5, top); ctx.lineTo(-1e5, bot); }
        if (R) { ctx.lineTo(R[R.length - 1][0], bot); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.lineTo(R[0][0], top); } else { ctx.lineTo(1e5, bot); ctx.lineTo(1e5, top); }
        ctx.closePath();
      };
      const tear = e0 => { const e = e0.filter(p => p[1] > -0.62 * wb && p[1] < 0.12 * wb); ctx.save(); ctx.strokeStyle = 'rgba(20,20,24,.9)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); e.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); };
      ctx.save(); tracePoly(hasR ? eR : null, hasF ? eF : null); ctx.clip(); DB.drawBike(ctx, b, tune, s, dbo); ctx.restore();
      if (hasR) tear(eR); if (hasF) tear(eF);
      for (const p of crash.parts) {
        const a = p.ox * ppm, bb = -p.oy * ppm, c = Math.cos(theta), sn = Math.sin(theta);
        ctx.save();
        ctx.translate((a * c - bb * sn) / k, (a * sn + bb * c) / k);
        ctx.translate(p.px, 0); ctx.rotate(-p.rot); ctx.translate(-p.px, 0);
        if (p.id === 'f') tracePoly(eF, null); else tracePoly(null, eR);
        ctx.save(); ctx.clip(); DB.drawBike(ctx, b, tune, s, dbo); ctx.restore();
        tear(p.id === 'f' ? eF : eR);
        ctx.restore();
      }
    } else { DB.drawBike(ctx, b, tune, s, dbo); if (!live && !crash && G.run && G.run.mode === 'courier') drawBag(b, G.run); }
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
      ctx.save(); ctx.translate(WD.X(r.x, 1, G.camX), gY - (r.y + (sand ? TT.H(r.x) : 0)) * ppm); ctx.rotate(-r.rot); ctx.scale(k, k);
      ctx.translate(-P0.hip[0], -P0.hip[1]);
      DB.drawRider(ctx, P0, tune, tune.eq.paint);
      ctx.restore();
    }
    if (sand && !live) drawModeFront(ppm, s);
    WD.drawParts(ctx, G.camX, q);
    if (ST().rain && !sand) WD.drawRain(ctx, dt, s.v);
    if ((G.mode === 'play' || G.mode === 'pause') && ST().showAngle && !crash) drawAngleGauge(s, w, h);
  }

  function drawAngleGauge(s, w, h) {
    const sp = s.spec, R = Math.min(h * 0.075, w * 0.06), cx = w / 2, cy = h * 0.19 + R;
    const BP = Math.PI / 2 - Math.atan2(sp.h, sp.b), CR = sp.crashAngle;
    ctx.save(); ctx.lineCap = 'butt';
    ctx.lineWidth = R * 0.2;
    ctx.strokeStyle = 'rgba(20,24,51,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(182,255,59,0.85)';
    ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI + (BP - 0.17) / CR * Math.PI, Math.PI + (BP + 0.05) / CR * Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,59,74,0.9)'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI + (CR - 0.12) / CR * Math.PI, Math.PI * 2); ctx.stroke();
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
    $('wl').textContent = s.stalled ? (s.spec.noStart ? tr('ns_' + s.spec.noStart) : s.crankT > 0 ? tr('cranking') : tr('stalled') + (s.stallWhy ? ' · ' + tr('sw_' + s.stallWhy) : '')) : s.scrape > 0 ? tr('scrape') : s.wheelieDist > 0.3 ? tr('wheelie') + (G.mult > 1 ? '  ×' + G.mult : '') : '';
    $('h-money').textContent = fmtMoney(save.money) + (G.earn >= 1 ? '  +' + Math.floor(G.earn) : '');
    const Rn = G.run;
    if (Rn && Rn.mode === 'courier') {
      const left = Math.round(Rn.dest - s.x);
      $('h-best').textContent = '🛍 ' + Rn.items + '/' + Rn.max + ' · ' + (left > 7 ? left + ' м ' + tr('cTo') : left > -10 ? tr('cStop') : '—');
      if (Rn.onc && !Rn.onc.hit && Rn.onc.x > s.x && Rn.laneA < 0.5) $('wl').textContent = tr('cOnc') + ' · ' + Math.round(Rn.onc.x - s.x) + ' м';
      $('wd').textContent = Rn.t.toFixed(0) + ' c';
    } else if (Rn && Rn.mode === 'race') {
      const pl = Rn.done ? Rn.place : placeOf();
      $('h-best').textContent = '🏁 ' + tr('rPlace') + ' ' + pl + '/' + (Rn.bots.length + 1) + ' · ' + Math.max(0, Math.round(Math.min(s.x, Rn.finish))) + '/' + Rn.finish + ' м';
      $('wd').textContent = Rn.count > 0 ? String(Math.ceil(Rn.count)) : Rn.t.toFixed(1) + ' c';
      if (Rn.count > 0) $('wl').textContent = tr('rFee') + ' ' + fmtMoney(RACE.fee) + ' · 1: ' + fmtMoney(RACE.prize[0]) + ' · 2: ' + fmtMoney(RACE.prize[1]);
    } else $('h-best').textContent = (G.sand ? (s.x / 1000).toFixed(2) + ' ' + tr('km') + ' · ' : '') + tr('best') + ': ' + Math.max(save.best, s.bestWheelie).toFixed(1) + ' м';
    if (G.sand && s.hp) {
      const html = ['frame', 'arm', 'fork', 'tire'].filter(kk => s.hp[kk] < 0.99).map(kk => `<span class="${s.hp[kk] < 0.35 ? 'bad' : ''}">${esc(tr('hp' + kk[0].toUpperCase() + kk.slice(1)))} ${Math.round(s.hp[kk] * 100)}%</span>`).join('');
      if ($('dmg').innerHTML !== html) $('dmg').innerHTML = html;
    } else if ($('dmg').innerHTML) $('dmg').innerHTML = '';
    if (ST().fps) { $('fps').style.display = 'block'; $('fps').textContent = G.fps + ' FPS'; } else $('fps').style.display = 'none';
  }

  // ---------------- керування (тач)
  const DEF_LAYOUT = { lane: [79, 86], clutch: [8, 58], gas: [92, 58], gasbtn: [89, 64], brake: [8, 87], stunt: [8, 62], pose: [19, 54], up: [19, 72], down: [19, 89] };
  function layout() { return Object.assign({}, DEF_LAYOUT, ST().layout || {}); }
  function layoutControls() {
    const Lo = layout(), al = ST().btnAlpha;
    const sz = ST().btnSize * Math.max(0.5, Math.min(1, innerHeight / 640, innerWidth / 1000));
    const cvt = G.bike ? G.bike.phys.cvt : BIKE(save.current).phys.cvt;
    const stuntMode = ST().clMode === 'stunt';
    const vis = { lane: !!(G.run && G.run.mode === 'courier' && (G.mode === 'play' || G.mode === 'layout')) || G.mode === 'layout', clutch: !stuntMode, gas: ST().thrMode === 'slider', gasbtn: ST().thrMode === 'button', brake: true, pose: true, stunt: stuntMode, up: ST().gearbox !== 'auto' && !cvt, down: ST().gearbox !== 'auto' && !cvt };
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
  bindSlider($('c-clutch'), v => { G.clutchSrc = 'touch'; G.clutchReturning = false; G.in.clutch = v; hideHint(); }, () => { if (ST().clRet) G.clutchReturning = true; });
  bindSlider($('c-gas'), v => { G.gasSlider = true; G.lastGasKb = false; G.in.throttle = 1 - v; hideHint(); }, () => { G.gasSlider = false; });
  function bindHold(el, on, off) {
    el.addEventListener('pointerdown', e => { if (G.mode !== 'play') return; try { el.setPointerCapture(e.pointerId); } catch (er) { } on(); e.preventDefault(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, () => off());
  }
  bindHold($('c-stunt'), () => startStunt(), () => stopStunt());
  function toggleLane() { const Rn = G.run; if (!Rn || Rn.mode !== 'courier' || G.mode !== 'play') return; Rn.lane = Rn.lane ? 0 : 1; S.click(); $('c-lane').textContent = tr(Rn.lane ? 'cRoad' : 'cLane'); $('c-lane').classList.toggle('down', !!Rn.lane); }
  $('c-lane').addEventListener('pointerdown', e => { e.preventDefault(); if (G.mode === 'play') toggleLane(); });
  bindHold($('c-brake'), () => { G.brakeHeld = true; }, () => { G.brakeHeld = false; });
  bindHold($('c-gasbtn'), () => { G.gasHeld = true; }, () => { G.gasHeld = false; });
  function manualShift(d) { if (!G.sim) return; if (G.pose !== 'sit') { toast(tr('noShiftPose')); return; } P.shift(G.sim, d); S.click(); }
  function cyclePose() {
    if (G.mode !== 'play' || !G.sim || G.sim.crashed) return;
    G.pose = G.pose === 'sit' ? 'stand1' : G.pose === 'stand1' ? 'stand2' : 'sit';
    updPoseBtn(); S.click(); toast(tr(G.pose === 'sit' ? 'poseSit' : G.pose === 'stand1' ? 'poseStand1' : 'poseStand2'));
  }
  function updPoseBtn() { const el = $('c-pose'); if (el) el.classList.toggle('down', G.pose && G.pose !== 'sit'); }
  bindHold($('c-pose'), () => cyclePose(), () => { });
  bindHold($('c-up'), () => manualShift(1), () => { });
  bindHold($('c-down'), () => manualShift(-1), () => { });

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
      if (e.code === 'KeyV' && !e.repeat) startStunt();
      if (e.code === 'KeyE') manualShift(1);
      if (e.code === 'KeyQ') manualShift(-1);
      if (e.code === 'KeyF' && !e.repeat) cyclePose();
      if (e.code === 'KeyX' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') toggleLane();
      if (e.code === 'Escape' || e.code === 'KeyP') show('pause');
    } else if (G.mode === 'pause') {
      if (e.code === 'Escape' || e.code === 'KeyP') show('play');
      if (e.code === 'KeyR') { endRun(); startRun(); }
    } else if (G.mode === 'crash') {
      if (e.code === 'KeyR' || e.code === 'Enter' || e.code === 'Space') startRun();
    } else if (G.mode === 'menu') {
      if (e.code === 'Enter') startRun('stunt');
    }
    // секрет: набрати "admin" в меню чи налаштуваннях
    if (e.key && e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-5);
      /* секретні коди прибрані: адмінка тільки через 7 тапів знизу налаштувань */
    }
  });
  addEventListener('keyup', e => { G.keys[e.code] = false; if (e.code === 'KeyV') stopStunt(); });
  addEventListener('blur', () => { G.keys = {}; G.gasHeld = false; G.brakeHeld = false; });

  // ---------------- кнопки меню/модалок
  const on = (id, f) => $(id).addEventListener('click', () => { S.init(); S.setVolumes(ST()); S.click(); f(); });
  on('b-play', () => startRun('stunt'));
  on('b-courier', () => startRun('courier'));
  on('b-race', () => startRun('race'));
  function updMapBtn() { const mn = tr(ST().map === 'sand' ? 'mapSand' : 'mapCity'); const s2 = $('m-map-s'); if (s2) s2.textContent = tr('stuntMapS') + mn; }
  on('b-map', () => { ST().map = ST().map === 'sand' ? 'city' : 'sand'; persist(); updMapBtn(); S.click(); });
  on('b-garage', () => openGarage());
  on('b-city', () => show('city'));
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
  on('r-restart', () => startRun());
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
      list.innerHTML = D.BIKES.filter(b => save.ownedBikes.includes(b.id)).map(b => {
        const own = true, sel = save.current === b.id;
        const st = sel ? tr('selected') : own ? tr('owned') : fmtMoney(b.price);
        const note = b.electric ? tr('elecNote') : b.phys.cvt ? tr('cvtNote') : '';
        return `<button class="bike${sel ? ' eq' : ''}${GT.viewBike === b.id && !sel ? ' pv' : ''}" data-b="${b.id}"><canvas width="220" height="132"></canvas><span><b>${esc(nameOf(b))}</b><small>${esc(st)}${note ? ' · ' + esc(note) : ''}</small></span></button>`;
      }).join('');
      list.querySelectorAll('.bike').forEach(el => {
        const b = BIKE(el.dataset.b);
        drawThumb(el.querySelector('canvas'), b);
        el.onclick = () => {
          S.click(); GT.viewBike = b.id;
          save.current = b.id; persist(); GT.pv = null; $('buybar').classList.remove('on'); ensureDemo();
          buildGarage();
        };
      });
      list.insertAdjacentHTML('beforeend', `<button class="bike shopln" id="g-salon"><span><b>${esc(tr('moreBikes'))}</b><small>${esc(tr('moreBikesS'))}</small></span></button>`);
      $('g-salon').onclick = () => { S.click(); if (window.Shop) Shop.open('salon'); };
    } else {
      const bike = BIKE(GT.viewBike), tune = tuneOf(bike.id), cats = D.GROUPS[GT.tab].filter(c => D.catFits(c, bike));
      const L = D.L[ST().lang] || D.L.ua;
      list.innerHTML = cats.map(cat => {
        const c = D.PARTS[cat];
        let html = `<div class="cat"><h3>${esc(L.cats[cat])}</h3><div class="opts">`;
        if (c.color) {
          html += c.list.filter(col => tune.owned[cat].includes(col)).map(col => {
            const own = tune.owned[cat].includes(col), eq = tune.eq[cat] === col, pv = GT.pv && GT.pv.cat === cat && GT.pv.id === col;
            return `<button class="sw${eq ? ' eq' : ''}${pv ? ' pv' : ''}" data-c="${cat}" data-i="${col}" style="background:${col}" aria-label="${col}${own ? '' : ' ' + fmtMoney(c.price)}"></button>`;
          }).join('');
        } else {
          html += c.items.filter(it => D.itemFits(it, bike) && tune.owned[cat].includes(it.id)).map(it => {
            const own = tune.owned[cat].includes(it.id), eq = tune.eq[cat] === it.id, pv = GT.pv && GT.pv.cat === cat && GT.pv.id === it.id;
            const sw = it.c ? `<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${it.c};margin-right:6px;vertical-align:-1px"></i>` : '';
            const sub = eq ? tr('equipped') : own ? tr('owned') : `<span class="lock">${fmtMoney(it.price)}</span>`;
            return `<button class="opt${eq ? ' eq' : ''}${pv ? ' pv' : ''}" data-c="${cat}" data-i="${it.id}">${sw}${esc(nameOf(it))}<small>${sub}${effText(it)}</small></button>`;
          }).join('');
        }
        html += '</div>';
        if (cat === 'stickers' && tune.eq.stickers === 'text') html += `<input class="txtin" id="in-text" maxlength="14" value="${esc(tune.text || '')}" placeholder="${esc(tr('customText'))}">`;
        if (cat === 'neon') {
          const nItem = c.items.find(i => i.id === tune.eq.neon);
          if (nItem && nItem.c) { const led = tune.led || (tune.led = { under: true }); const LL = tr('led');
            html += `<h3 style="margin-top:10px">${esc(tr('ledWhere'))}</h3><div class="opts">` + ['under', 'wheels', 'fork', 'tail', 'frame'].map(kk => `<button class="opt${led[kk] ? ' eq' : ''}" data-led="${kk}">${esc((LL && LL[kk]) || kk)}<small>${led[kk] ? '✓' : '—'}</small></button>`).join('') + '</div>';
          } else html += `<div class="note">${esc(tr('ledNeed'))}</div>`;
        }
        if (cat === 'plate' && tune.eq.plate === 'num') html += `<input class="txtin" id="in-num" maxlength="3" inputmode="numeric" value="${esc(tune.num || '')}" placeholder="${esc(tr('number'))}">`;
        return html + '</div>';
      }).join('');
      list.insertAdjacentHTML('afterbegin', `<div class="cat shopln"><div class="note">${esc(tr('partsInShop'))}</div><button class="act alt" id="g-parts">${esc(tr('toParts'))}</button></div>`);
      $('g-parts').onclick = () => { S.click(); if (window.Shop) Shop.open('parts', GT.tab === 'look' ? 'paint' : GT.tab === 'chassis' ? 'tires' : 'engine'); };
      if (GT.tab === 'engine' && window.Shop) Shop.carbPanel(list, bike, tune, buildGarage);
      if (GT.tab === 'chassis') {
        const wr = tune.wear || 0, cost = Math.max(50, Math.round(wr * 400 / 10) * 10);
        const dl = tune.dirt || 0;
        list.insertAdjacentHTML('beforeend', `<div class="cat"><h3>${esc(tr('dirtLbl'))}: ${Math.round(dl * 100)}%</h3>${dl > 0.3 ? `<div class="note">${esc(tr('toWash'))}</div>` : ''}</div>`);
        list.insertAdjacentHTML('beforeend', `<div class="cat"><h3>${esc(tr('fender'))}</h3><div class="note">${esc(tr('wear'))}: <b>${Math.round(wr * 100)}%</b>${wr < 0.01 ? ' · ' + esc(tr('fenderOk')) : ''}</div>${wr >= 0.01 ? `<button class="act" id="fx-rep">${esc(tr('repair'))} — ${fmtMoney(cost)}</button>` : ''}</div>`);
        const hpw = { frame: 900, arm: 500, fork: 600, tire: 150 }, hp = tune.hp || (tune.hp = { frame: 1, arm: 1, fork: 1, tire: 1 });
        const dcost = Math.round(Object.keys(hpw).reduce((a, kk) => a + (1 - hp[kk]) * hpw[kk], 0) / 10) * 10;
        list.insertAdjacentHTML('beforeend', `<div class="cat"><h3>${esc(tr('dmgRepair'))}</h3><div class="note">${['frame', 'arm', 'fork', 'tire'].map(kk => esc(tr('hp' + kk[0].toUpperCase() + kk.slice(1))) + ' <b>' + Math.round(hp[kk] * 100) + '%</b>').join(' · ')}</div>${dcost > 0 ? `<button class="act" id="hp-rep">${esc(tr('dmgRepair'))} — ${fmtMoney(dcost)}</button>` : `<div class="note">${esc(tr('dmgOk'))}</div>`}</div>`);
        const hb = $('hp-rep'); if (hb) hb.onclick = () => {
          if (save.money < dcost) { toast(tr('notEnough')); return; }
          save.money -= dcost; tune.hp = { frame: 1, arm: 1, fork: 1, tire: 1 }; persist(); updMoney(); S.cash(); toast(tr('repaired')); buildGarage();
        };
        const rb = $('fx-rep'); if (rb) rb.onclick = () => {
          if (save.money < cost) { toast(tr('notEnough')); return; }
          save.money -= cost; tune.wear = 0; persist(); updMoney(); S.cash(); toast(tr('repaired')); buildGarage();
        };
      }
      if (GT.tab === 'chassis') {
        const bk = tune.brk || (tune.brk = { force: 1, soft: 0.65, tip: 0.8 });
        const rows = [['force', 'brkForce', 0.4, 1.2, v => Math.round(v * 100) + '%'], ['soft', 'brkSoft', 0, 1, v => Math.round(v * 100) + '%'], ['tip', 'brkTip', 0, 1.6, v => Math.round(v * 100) + '%']];
        list.insertAdjacentHTML('beforeend', `<div class="cat"><h3>${esc(tr('brkT'))}</h3>` + rows.map(([k, lk, mn, mx, f]) => `<div class="row"><label>${esc(tr(lk))}</label><input type="range" data-brk="${k}" min="${mn}" max="${mx}" step="0.05" value="${bk[k]}"><span class="rv">${f(bk[k])}</span></div>`).join('') + `<button class="act alt" id="brk-reset">${esc(tr('brkReset'))}</button></div>`);
        list.querySelectorAll('[data-brk]').forEach(inp => inp.oninput = () => {
          const r = rows.find(x => x[0] === inp.dataset.brk); bk[r[0]] = +inp.value; inp.nextElementSibling.textContent = r[4](+inp.value); persist(); refreshSpec();
        });
        $('brk-reset').onclick = () => { S.click(); tune.brk = { force: 1, soft: 0.65, tip: 0.8 }; persist(); refreshSpec(); buildGarage(); };
      }
      list.querySelectorAll('[data-led]').forEach(el => el.onclick = () => { S.click(); const led = tune.led || (tune.led = {}); led[el.dataset.led] = !led[el.dataset.led]; persist(); buildGarage(); });
      list.querySelectorAll('[data-c]').forEach(el => el.onclick = () => clickPart(el.dataset.c, el.dataset.i));
      const ti = $('in-text'); if (ti) ti.oninput = () => { tune.text = ti.value; persist(); };
      const ni = $('in-num'); if (ni) ni.oninput = () => { tune.num = ni.value.replace(/[^0-9]/g, ''); persist(); };
    }
  }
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
    if (cat === 'bore' && id === 'big' && !(tune.boreS && tune.boreS.done)) { toast(window.Shop ? Shop.t('boughtBore') : ''); return; }
    if (tune.owned[cat].includes(id)) {
      if (cat === 'carb' && tune.eq.carb !== id) { const ci = D.CARB(id); tune.ct = Object.assign({}, tune.ct, { jet: ci.j0, pj: Math.round((22 + ci.d * 0.55) / 2) * 2 }); }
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
    else { const t = tuneOf(GT.viewBike); t.owned[pv.cat].push(pv.id); t.eq[pv.cat] = pv.id; if (pv.cat === 'carb') t.ct = Object.assign({}, t.ct, { jet: D.CARB(pv.id).j0 }); if (pv.cat === 'engine') { t.ew = t.ew || {}; t.ew[pv.id] = 0; } refreshSpec(); }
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
    sg.addColorStop(0, 'rgba(185,194,207,0.14)'); sg.addColorStop(1, 'rgba(185,194,207,0)');
    x.save(); x.translate(w / 2, gy); x.scale(1, 0.18); x.translate(-w / 2, -gy); x.fillStyle = sg; x.fillRect(0, gy - w * 0.45, w, w * 0.9); x.restore();
    const neon = D.PARTS.neon.items.find(i => i.id === t.eq.neon);
    if (neon && neon.c) { const ng = x.createRadialGradient(w / 2, gy, 0, w / 2, gy, b.wb * k * 0.8); const [r0, g0, b0] = DB.hexRgb(neon.c); ng.addColorStop(0, `rgba(${r0},${g0},${b0},0.6)`); ng.addColorStop(1, `rgba(${r0},${g0},${b0},0)`); x.save(); x.translate(w / 2, gy); x.scale(1, 0.15); x.translate(-w / 2, -gy); x.fillStyle = ng; x.fillRect(0, gy - w, w, w * 2); x.restore(); }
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
      rng('res', 'res', 0.75, 1, 0.05, pct, resize);
      rng('zoom', 'zoom', 0.6, 1.6, 0.05, v => v.toFixed(2) + '×');
      tog('rain', 'rain'); tog('particles', 'particles'); tog('traffic', 'traffic'); tog('shake', 'shake'); tog('fps', 'fps');
    } else if (STab === 'controls') {
      btn(tr('editLayout'), () => { show('layout'); });
      seg('throttleMode', 'thrMode', [['slider', 'thrSlider'], ['button', 'thrButton']], layoutControls);
      tog('thrReturn', 'thrReturn');
      seg('clMode', 'clMode', [['clutch', 'clModeClutch'], ['stunt', 'clModeStunt']], layoutControls);
      if (ST().clMode === 'stunt') note(tr('stuntNote'));
      tog('clRet', 'clRet');
      rng('clRetTime', 'clRetTime', 0.05, 1, 0.05, v => v.toFixed(2) + (ST().lang === 'en' ? ' s' : ' с'));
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
        const keep = save.settings; save = D.newSave(); save.settings = keep; persist(); G.demo = null; ensureDemo(); updMoney(); toast('OK');
      }), 'alt');
    } else if (STab === 'about') {
      note(tr('aboutText'));
      // адмінка схована далеко внизу: 7 разів тапнути по версії
      const sp = document.createElement('div'); sp.style.height = '60vh'; B.appendChild(sp);
      const v = document.createElement('div'); v.className = 'ver'; v.textContent = tr('version') + ' 1.0.0';
      let taps = 0, tt = 0;
      v.onclick = () => { taps++; clearTimeout(tt); tt = setTimeout(() => taps = 0, 1500); if (taps >= 7) { taps = 0; askAdmin(); } };
      B.appendChild(v);
    }
    // адмінка в самому низу налаштувань (з паролем)
    const sp2 = document.createElement('div'); sp2.style.height = '45vh'; B.appendChild(sp2);
    const dot = document.createElement('div'); dot.className = 'secret'; dot.textContent = '·'; dot.setAttribute('aria-hidden', 'true');
    let tp = 0, tpt = 0;
    dot.onclick = () => { tp++; clearTimeout(tpt); tpt = setTimeout(() => tp = 0, 1800); if (tp >= 7) { tp = 0; askAdmin(); } };
    B.appendChild(dot);
  }

  // ---------------- ПАРОЛЬ АДМІНКИ
  let adminOk = false;
  function askAdmin() {
    if (adminOk) { openAdmin(); return; }
    const c = $('admincard');
    c.innerHTML = `<h2>${esc(tr('adminBtn'))}</h2><input class="txtin" id="a-pwd" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="${esc(tr('password'))}">
      <div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="act" id="a-pok">OK</button><button class="act alt" id="a-pno">${esc(tr('back'))}</button></div>`;
    $('admin').classList.add('on');
    const inp = $('a-pwd'); setTimeout(() => { try { inp.focus(); } catch (e) { } }, 50);
    const go = () => {
      if (inp.value === '8585') { adminOk = true; save.admin.unlocked = true; persist(); S.click(); openAdmin(); }
      else { inp.value = ''; toast(tr('wrongPwd')); }
    };
    $('a-pok').onclick = go; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
    $('a-pno').onclick = () => $('admin').classList.remove('on');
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
      <div class="row"><label>${esc(tr('adminGod'))}</label><button class="tog${A.god ? ' on' : ''}" id="a-god" aria-label="god"></button></div>
      <button class="act alt" id="a-unlock">${esc(tr('adminUnlock'))}</button>
      <button class="act alt" id="a-reset">${esc(tr('adminReset'))}</button>
      <button class="act" id="a-close">${esc(tr('adminClose'))}</button>`;
    $('admin').classList.add('on');
    const upd = () => { $('a-m').textContent = fmtMoney(save.money); persist(); updMoney(); refreshSpec(); if (G.mode === 'garage') buildGarage(); };
    c.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { save.money += +b.dataset.add; S.cash(); upd(); });
    $('a-setb').onclick = () => { const v = parseInt($('a-set').value.replace(/\D/g, ''), 10); if (!isNaN(v)) { save.money = v; upd(); } };
    const sl = (id, key) => { const i = $(id); i.oninput = () => { A[key] = +i.value; $(id + 'v').textContent = f(i.value); upd(); }; };
    sl('a-pow', 'power'); sl('a-grip', 'grip'); sl('a-cl', 'clutch');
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
    if (G.mode !== 'pause' && G.mode !== 'layout') { WD.updParts(dt); WD.spawnCars(cam, dt, ST().traffic && !G.sand); }
    G.flame = Math.max(0, G.flame - dt);
    // звук
    const src = G.mode === 'play' && G.sim && !G.crash ? { s: G.sim, i: G.in, b: G.bike, t: G.tune } : (G.mode === 'menu' && G.demo ? { s: G.demo.sim, i: G.demo.in, b: G.demo.bike, t: G.demo.tune } : null);
    if (src && !(src.b.sound && src.b.sound.silent)) {
      const ex = src.t.eq.exhaust, loud = src.b.electric ? 0 : ex === 'titan' ? 1 : ex === 'straight' ? 0.85 : ex === 'carbon' ? 0.45 : 0;
      S.engine({ running: !src.s.stalled || src.s.crankT > 0, rpm: src.s.stalled ? 300 + Math.sin(src.s.crankT * 40) * 120 : P.rpmOf(src.s), throttle: src.i.throttle, slip: src.s.slip, electric: src.b.electric, cyl: src.s.spec.snd.cyl, twoStroke: src.s.spec.snd.twoStroke, twin: src.s.spec.snd.twin, rough: src.s.spec.snd.rough, base: src.s.spec.snd.base, loud, scrape: src.s.scrape || 0, onPop: () => { G.flame = 0.09; } }, dt);
    } else S.engine({ running: false }, dt);
    if (G.mode !== 'site' && G.mode !== 'wash') render(dt);
    if (G.mode === 'garage') renderGarage(dt);
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play') show('pause'); });
  addEventListener('resize', () => { resize(); layoutControls(); });
  // не давати сторінці скролитись/масштабуватись жестами під час гри
  document.addEventListener('touchmove', e => { if (!e.target.closest('#glist,#sbody,.card,input,#layoutbar,#w-page')) e.preventDefault(); }, { passive: false });

  const peek = {};
  if (window.Shop) Shop.init({
    D, DB, S, save: () => save, lang: () => ST().lang, tr, fmtMoney, nameOf, esc, BIKE, persist, updMoney, toast, effText, refreshSpec, ensureDemo,
    tuneOf: (id, pk) => pk && !save.bikes[id] ? (peek[id] || (peek[id] = D.defaultTune(BIKE(id)))) : tuneOf(id),
    show, click: () => S.click(), cash: () => S.cash(), confirm: confirmBox,
  });
  G.shopReady = true;
  applyLang();
  layoutControls();
  DB.loadPhotos(() => { DB.cache.clear(); if (G.mode === 'garage') buildGarage(); });
  if (save.refund) { const r = save.refund; delete save.refund; persist(); setTimeout(() => toast((ST().lang === 'ru' ? 'Старые мотоциклы заменены новыми. Компенсация: ' : 'Старі мотоцикли замінено новими. Компенсація: ') + fmtMoney(r)), 900); }
  ensureDemo();
  show('menu');
  requestAnimationFrame(frame);
  window.__G = G; window.__save = () => save;
})();
