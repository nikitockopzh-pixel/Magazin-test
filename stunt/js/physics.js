// Фізика мотоцикла: двигун + зчеплення + колесо + шина + тангаж (козел).
// Одиниці SI. Кут theta: 0 = обидва колеса на землі, >0 = переднє колесо вгорі.
(function (root) {
  const G = 9.81;
  const RPM = 60 / (2 * Math.PI); // рад/с -> об/хв

  function torqueShape(spec, rpm) {
    if (spec.electric) {
      const base = spec.rpmPeak;
      return rpm <= base ? 1 : base / rpm;
    }
    const x = rpm / spec.rpmPeak;
    if (x <= 1) return 0.45 + 0.55 * Math.sin(Math.min(1, Math.max(0, x)) * Math.PI / 2);
    const over = (rpm - spec.rpmPeak) / (spec.rpmRed - spec.rpmPeak);
    return 1 - 0.38 * over * over;
  }

  function create(spec) {
    const s = {
      spec,
      x: 0, v: 0, a: 0,
      we: spec.rpmIdle / RPM, // обороти двигуна (рад/с)
      ww: 0,                  // колесо (рад/с)
      wheelAngle: 0, frontAngle: 0,
      theta: 0, omega: 0, brk: 0, sr: 0, sf: 0, vr: 0, vf: 0, marks: 0, rock: 1, rocked: 0,
      gear: 1, locked: false, spin: false, slip: 0,
      crashed: false, crashReason: '',
      wheelieDist: 0, wheelieTime: 0, bestWheelie: 0, totalWheelie: 0,
      maxTheta: 0, landed: 0, clutchEng: 1, Te: 0, Tcl: 0,
      limiter: false, backfire: 0, thE: 0, stalled: !spec.electric && !spec.god && (!!spec.noStart || Math.random() > (spec.startQ != null ? spec.startQ : 1)), crankT: 0, stallT: 0, floodT: 0, wet: 0, stallWhy: spec.noStart || '', starts: 0, engWear: spec.engWear || 0, heatT: 0, pop: 0, bogT: 0,
      bend: 0, scrape: 0, pen: 0, wear: spec.wear || 0, wear0: spec.wear || 0,
      // рельєф: висота заднього контакту, вертикальна швидкість, політ
      y: 0, vy: 0, cool: 0, air: false, thW: 0, phi: 0, airT: 0, airX0: 0, landN: 0, lastLand: null,
      hp: Object.assign({ frame: 1, arm: 1, fork: 1, tire: 1 }, spec.hp || {}), flat: !!(spec.hp && spec.hp.tire <= 0.001),
    };
    return s;
  }

  function ratio(s) {
    const sp = s.spec;
    if (sp.cvt) {
      // варіатор: передавальне число плавно падає зі швидкістю
      const k = Math.min(1, s.v / sp.cvtSpeed);
      return sp.gears[0] + (sp.gears[1] - sp.gears[0]) * k;
    }
    return sp.gears[s.gear - 1];
  }

  // input: {throttle 0..1, clutch 0..1 (1 = повністю вижате), brake 0..1}
  function step(s, inp, dt) {
    const sp = s.spec;
    if (s.crashed) return;
    const m = sp.mass, R = sp.R, L = sp.wb, b = sp.b, h = sp.h + (inp.dh || 0);
    const Gr = ratio(s);
    const rpm = s.we * RPM;
    const T = sp.terrain && (root.Terrain || globalThis.Terrain);
    if (T && !s.air) s.phi = chordSlope(T, s.x, L);

    // --- момент двигуна
    // карбюратор: газ доходить із затримкою (великий карб / круглий золотник — повільніше), закривається швидко
    const tin = inp.throttle;
    if (sp.electric) s.thE = tin;
    else { const opening = tin > s.thE; s.thE += (tin - s.thE) * Math.min(1, dt / (opening ? (sp.thrLag || 0.02) * (rpm < sp.rpmPeak * 0.5 ? 1.6 : 1) : 0.02)); }
    // багата суміш: різко відкрив газ на низах — «затуп»; бідна — провали і постріли
    if (sp.bog > 0 && tin - s.thE > 0.25 && rpm < sp.rpmPeak * 0.7) s.bogT = Math.min(0.35, s.bogT + dt * 3);
    else s.bogT = Math.max(0, s.bogT - dt);
    let hicK = 1;
    if (sp.hic > 0 && tin > 0.5) { s.heatT += dt; const n = Math.sin(s.heatT * 37) * Math.sin(s.heatT * 13.7); if (n > 1 - sp.hic * 0.9) { hicK = 0.35; s.pop = 0.05; } }
    if (s.pop > 0) s.pop -= dt;
    // --- заглух / заводиться / захлинається (налаштування карба, запалювання, розточки)
    if (!sp.electric && !sp.god) {
      if (s.stalled) {
        if (tin > 0.15) { // газ = стартер: крутимо ~0.7 с, тоді або схопив, або ні
          s.crankT += dt;
          if (s.crankT > 0.7) {
            s.crankT = 0; s.starts++;
            const q = sp.noStart ? 0 : Math.max(0, (sp.startQ != null ? sp.startQ : 0.95) - s.wet * 0.7 + (s.wet > 0 && tin > 0.9 ? 0.25 : 0));
            if (Math.random() < q) { s.stalled = false; s.wet = 0; s.stallWhy = ''; s.we = Math.max(s.we, sp.rpmIdle * 1.15 / RPM); }
            else if (tin > 0.9) s.wet = Math.max(0, s.wet - 0.3); // повний газ продуває залиту свічку
          }
        } else s.crankT = 0;
      } else {
        if (sp.stallIdle > 0 && tin < 0.06) { s.stallT += dt * sp.stallIdle * (rpm < sp.rpmIdle * 1.6 ? 1 : 0.35); if (s.stallT > 1.2) { s.stalled = true; s.stallWhy = 'idle'; s.stallT = 0; } }
        else s.stallT = Math.max(0, s.stallT - dt);
        if (sp.flood > 0 && s.thE > 0.7) {
          s.floodT += dt * sp.flood;
          if (Math.random() < Math.min(0.5, sp.flood * dt * 8)) { hicK = Math.min(hicK, 0.25); s.pop = Math.max(s.pop, 0.03); } // захлинається
          if (s.floodT > 2.5) { s.stalled = true; s.stallWhy = 'flood'; s.wet = Math.min(1, 0.3 + sp.flood * 0.4); s.floodT = 0; }
        } else s.floodT = Math.max(0, s.floodT - dt * 0.6);
      }
    }
    const run = sp.electric || !s.stalled;
    const t = run ? s.thE * (1 - Math.min(0.7, s.bogT * sp.bog * 2)) * hicK : 0;
    // перегрів від бідної суміші / раннього запалювання — двигун зношується, може заклинити
    if (!sp.electric && !sp.god) {
      s.engWear += ((sp.heat || 0) * t * Math.min(1.2, rpm / sp.rpmRed) * 0.012 + 0.000004 * t) * dt;
      if (s.engWear >= 1 && s.v > 1) { s.crashed = true; s.crashReason = 'seize'; }
    }
    let Te = t * sp.Tmax * torqueShape(sp, rpm) * (1 - 0.45 * Math.max(0, s.engWear - (sp.engWear || 0)));
    // насосні втрати й тертя при закритому газі; з вижатим зчепленням мотор «сідає» швидше (нема інерції колеса)
    Te -= (1 - t) * sp.Tmax * (sp.electric ? 0.02 : 0.16 + 0.26 * (1 - (s.clutchEng != null ? s.clutchEng : 1))) * Math.min(1.5, rpm / sp.rpmRed);
    const idleW = sp.rpmIdle / RPM;
    if (!sp.electric && run && s.we < idleW) Te += Math.min(sp.Tmax * 0.45, (idleW - s.we) * 0.8);
    if (!run) Te = -sp.Tmax * 0.12 * Math.min(1, s.we * RPM / 1500); // заглушений: лише компресія гальмує
    s.limiter = false;
    if (s.we > sp.rpmRed / RPM) { Te = -sp.Tmax * 0.35; s.limiter = true; }
    if (sp.electric && s.we < 0) s.we = 0;
    s.Te = Te;

    // --- зчеплення: зона схоплювання
    const p = inp.clutch;
    let eng = Math.min(1, Math.max(0, (0.85 - p) / 0.6));
    eng = eng * eng * (3 - 2 * eng);
    s.clutchEng = eng;
    const Tcap = eng * sp.clutchCap;

    // --- навантаження на заднє колесо
    let N;
    if (s.air) N = 0;
    else if (s.theta > 0.002) N = m * G * Math.cos(s.phi);
    else N = Math.min(m * G, Math.max(0.15 * m * G, m * (G * (L - b) / L + s.a * h / L)));
    // наслідки поломок: кривий маятник гірше тримає зчеплення, погнута вилка/тріснута рама — опір і хитання
    const hp = s.hp, bentF = Math.max(0, 0.75 - hp.fork) / 0.75, bentA = Math.max(0, 0.75 - hp.arm) / 0.75, crk = Math.max(0, 0.7 - hp.frame) / 0.7;
    const mu = sp.mu * (s.flat ? 0.5 : 1) * (1 - 0.3 * bentA);

    const drag = 0.5 * 1.2 * sp.cdA * s.v * s.v + (s.v > 0.05 ? (0.018 + 0.05 * bentF + 0.03 * bentA) * m * G : 0) + (T && !s.air ? m * G * Math.sin(s.phi) : 0) + (inp.roll && s.v > 0.05 && !s.air ? inp.roll * m * G : 0);
    // гальмо наростає не миттєво: чим плавніше налаштовано — тим повільніше
    // натискання плавне (налаштування), відпускання швидке — вилка одразу відбивається назад
    s.brk += (inp.brake - s.brk) * Math.min(1, dt / (inp.brake < s.brk ? 0.04 : 0.03 + (sp.brakeSoft || 0) * 0.5));
    const Tb = s.brk * sp.brakeT * (s.ww > 0.01 ? 1 : 0) * (1 - 0.35 * bentF);

    const vPrev = s.v, wwPrev = s.ww;
    const Iw = sp.Iw;
    if (s.air) s.spin = true;
    if (!s.spin) {
      // колесо котиться без проковзування: v = ww*R
      const Jw = m * R * R + Iw;
      const Tload = drag * R + Tb;
      if (s.locked && Tcap > 0) {
        const Jt = sp.Je + Jw / (Gr * Gr);
        const ac = (Te - Tload / Gr) / Jt;
        const Tcl = Te - sp.Je * ac;
        if (Math.abs(Tcl) > Tcap) s.locked = false;
        else {
          s.Tcl = Tcl;
          s.we += ac * dt;
          s.ww = s.we / Gr;
        }
      } else s.locked = false;
      if (!s.locked) {
        const rel = s.we - s.ww * Gr;
        const Tcl = Tcap * Math.sign(rel);
        s.Tcl = Tcl;
        s.we += (Te - Tcl) / sp.Je * dt;
        s.ww += (Tcl * Gr * sp.eta - Tload) / Jw * dt;
        const rel2 = s.we - s.ww * Gr;
        if (Tcap > 0 && Math.sign(rel2) !== Math.sign(rel)) {
          const Jd = Jw / (Gr * Gr);
          const w = (sp.Je * s.we + Jd * s.ww * Gr) / (sp.Je + Jd);
          s.we = w; s.ww = w / Gr; s.locked = true;
        }
      }
      if (s.ww < 0) s.ww = 0;
      const vNew = s.ww * R;
      const acc = (vNew - s.v) / dt;
      const Ftire = m * acc + drag;
      if (Ftire > mu * N * 1.02 || Ftire < -mu * N * 1.02) {
        // зрив у пробуксовку або юз
        s.spin = true;
        const F = mu * N * Math.sign(Ftire);
        s.v = Math.max(0, s.v + (F - drag) / m * dt);
      } else s.v = vNew;
    } else {
      const slipV = s.ww * R - s.v;
      const F = mu * N * 0.92 * Math.sign(slipV);
      const Tload = F * R + Tb;
      if (s.locked && Tcap > 0) {
        const Jt = sp.Je + Iw / (Gr * Gr);
        const ac = (Te - Tload / Gr) / Jt;
        const Tcl = Te - sp.Je * ac;
        if (Math.abs(Tcl) > Tcap) s.locked = false;
        else { s.Tcl = Tcl; s.we += ac * dt; s.ww = s.we / Gr; }
      } else s.locked = false;
      if (!s.locked) {
        const rel = s.we - s.ww * Gr;
        const Tcl = Tcap * Math.sign(rel);
        s.Tcl = Tcl;
        s.we += (Te - Tcl) / sp.Je * dt;
        s.ww += (Tcl * Gr * sp.eta - Tload) / Iw * dt;
        const rel2 = s.we - s.ww * Gr;
        if (Tcap > 0 && Math.sign(rel2) !== Math.sign(rel)) {
          const Jd = Iw / (Gr * Gr);
          const w = (sp.Je * s.we + Jd * s.ww * Gr) / (sp.Je + Jd);
          s.we = w; s.ww = w / Gr; s.locked = true;
        }
      }
      if (s.ww < 0) s.ww = 0;
      s.v = Math.max(0, s.v + (F - drag) / m * dt);
      const slip2 = s.ww * R - s.v;
      if (!s.air && (Math.sign(slip2) !== Math.sign(slipV) || Math.abs(slip2) < 0.04)) { s.spin = false; s.ww = s.v / R; if (s.locked) s.we = s.ww * Gr; }
    }
    if (s.we < 0) s.we = 0;
    s.slip = s.ww * R - s.v;
    s.skid = s.spin && s.theta < 0.05 && Math.abs(s.slip) > 1.4 && s.v + Math.abs(s.slip) > 1.5;
    const aInst = (s.v - vPrev) / dt;
    s.a += (aInst - s.a) * Math.min(1, dt * 22); // згладжування: підйом наростає плавно, а не за мілісекунди
    s.x += s.v * dt;
    s.wheelAngle += s.ww * dt;
    s.frontW = s.theta < 0.01 ? s.v / sp.Rf : (s.frontW || 0) * (1 - 0.25 * dt);
    s.frontAngle += s.frontW * dt;

    // --- рельєф: слідування землі, зліт з гребеня, нахил землі повертає тангаж
    if (T && !s.air) {
      const Hn = T.H(s.x), yb = s.y + s.vy * dt - 0.5 * G * dt * dt, phiN = chordSlope(T, s.x, L), dphi = phiN - s.phi;
      if (s.cool > 0) s.cool -= dt;
      if (Hn < yb - 1.2 * G * dt * dt && s.v > 2 && s.cool <= 0) {
        s.air = true; s.thW = s.theta + s.phi; s.airT = 0; s.airX0 = s.x;
      } else {
        s.y = Hn; s.vy = s.v * T.dH(s.x);
        if (dphi !== 0) {
          s.theta -= dphi;
          if (s.theta < 0) { if (-s.theta > 0.02) s.landed = Math.max(s.landed, Math.min(1, -s.theta * 12)); s.theta = 0; if (s.omega < 0) s.omega = 0; }
        }
        s.phi = phiN; s.thW = s.theta + s.phi;
        if (Math.abs(Math.atan(T.dH(s.x))) > 1.05 && s.v > 2.5 && !sp.god) { s.crashed = true; s.crashReason = 'wall'; return; }
      }
    }
    // --- підвіска: пружина + демпфер; присідає ззаду при розгоні, пірнає спереду при гальмуванні
    {
      const grounded = !s.air && s.theta < 0.03;
      // рельєф: у западині/на спуску з вигином підвіска стискається, на гребені розправляється (v²·кривизна)
      let bumpR = 0, bumpF = 0;
      if (T && !s.air && T.d2H) { const v2 = s.v * s.v; bumpR = Math.max(-0.3, Math.min(0.9, v2 * T.d2H(s.x) / 9.8)); bumpF = Math.max(-0.3, Math.min(0.9, v2 * T.d2H(s.x + sp.wb) / 9.8)); }
      const tr = s.air ? -0.25 : Math.max(-0.25, Math.min(1, s.a / 9 * 1.1 + (grounded ? 0.12 : 0.3) + bumpR));
      const tf = s.air ? -0.25 : grounded ? Math.max(-0.1, Math.min(1, -s.a / 9 * 1.5 + 0.1 + bumpF)) : -0.2;
      if (s.kq) { s.kq.t -= dt; if (s.kq.t <= 0) { s.vr += s.kq.vr; s.vf += s.kq.vf; s.kq = null; } }
      const w0 = 24, zeta = Math.min(0.95, 0.38 + 0.17 * (sp.pitchDamp / 0.5));
      // прогресивна пружина: наприкінці ходу (пробій) жорсткішає, ліміти ходу гасять удар
      const kP = x => 1 + 5 * Math.max(0, x - 0.75) * Math.max(0, x - 0.75) + 4 * Math.max(0, -0.25 - x);
      s.vr += (w0 * w0 * kP(s.sr) * (tr - s.sr) - 2 * zeta * w0 * s.vr) * dt; s.sr += s.vr * dt;
      // вилка: відбій (розтягнення) швидкий — жорсткіша пружина й менше демпфування на відбої
      const reb = tf < s.sf, wf = reb ? w0 * 1.45 : w0, zf = reb ? zeta * 0.8 : zeta;
      s.vf += (wf * wf * kP(s.sf) * (tf - s.sf) - 2 * zf * wf * s.vf) * dt; s.sf += s.vf * dt;
      s.sr = Math.max(-0.4, Math.min(1.2, s.sr)); s.sf = Math.max(-0.4, Math.min(1.2, s.sf));
    }
    // передпідготовка: гальмом стиснута вилка «заряджає» підйом; без неї мотоцикл гірше встає від самого газу
    s.pre = Math.max((s.pre || 0) * Math.exp(-dt / 0.7), Math.max(0, Math.min(1, s.sf * 1.3)));
    if (inp.assist) s.pre = 1;
    // --- раскачка: гальмо стискає вилку, різке відпускання + газ → віддача вилки підкидає передок (не завжди)
    if (inp.brake > 0.4 && s.brk < 0.45) s.rock = 0.3 + Math.random() * 0.8; // раскачка спрацьовує не завжди і слабше
    s.rocked = 0;
    if (s.theta < 0.9 && inp.throttle > 0.35 && s.vf < -0.5 && s.sf > -0.05) s.rocked = Math.min(14, -s.vf) * s.rock * Math.min(1, 0.4 + inp.throttle);
    if (T && s.air) { airStep(s, sp, T, dt, wwPrev); return; }
    // --- тангаж навколо точки контакту заднього колеса
    const d = Math.hypot(b, h), phi = Math.atan2(h, b);
    const I = m * (d * d + sp.k * sp.k);
    const ang = phi + s.theta;
    const kPre = 1 - 0.45 * (1 - s.pre) * Math.max(0, Math.min(1, 1 - s.theta / 0.3));
    let alpha = m * d * (s.a * kPre * Math.sin(ang) - G * Math.cos(ang)) / I;
    // реакція: розкручування заднього колеса підкидає перед
    alpha += Iw * (s.ww - wwPrev) / dt / I;
    alpha -= s.omega * sp.pitchDamp + 0.55 * Math.abs(s.omega) * s.omega; // квадратичний опір: підйом без «вильоту»
    alpha += s.rocked * 2.6;
    // погнута вилка/тріснута рама: мотоцикл «гуляє» на козлі
    if ((bentF > 0 || crk > 0) && s.theta > 0.05) alpha += (bentF * 0.8 + crk * 1.2) * Math.sin(s.x * 2.3 + s.theta * 7) * (2 + s.v * 0.15); // присідання підвіски підштовхує нос, віддача — опускає
    // заднє гальмо на козлі: колесо гальмується, перед опускається назад на колесо
    if (s.brk > 0.01 && s.theta > 0.01) alpha -= s.brk * (sp.brakeTip || 0) * (3 + 4 * Math.min(1, s.theta)) + (s.omega > 0 ? s.brk * (sp.brakeTip || 0) * 1.8 * s.omega : 0);
    // --- заднє крило впирається в асфальт: пружинить, гнеться, стирається
    const cap = Math.max(0.2, 1 - s.wear * 0.6) * (sp.fcap || 1);           // скільки згину витримає
    const touch = sp.crashAngle + s.bend * 0.12;           // погнуте крило торкається пізніше
    s.pen = Math.max(0, s.theta - touch);
    s.scrape = 0;
    if (s.pen > 0) {
      const K = sp.fenderK * (1 - 0.75 * Math.min(1, s.bend / cap));
      alpha -= K * s.pen + (s.omega > 0 ? 9 : 3) * s.omega;
      // легке чиркання (pen<0.06) лише стирає; сильний тиск за ~секунду гне пластик до кінця
      // крило гнеться завжди, коли на ньому їдеш: легке чиркання — за ~3 с до кінця, сильний тиск — за пів секунди
      s.bend += (0.55 + Math.max(0, s.pen - 0.02) * 14 + Math.max(0, s.omega - 0.8) * 0.9) * dt; s.bendSet = Math.max(s.bendSet || 0, s.bend * 0.6);
      if (s.v > 0.3) {
        s.scrape = Math.min(1, 0.35 + s.pen * 8);
        s.wear = Math.min(1, s.wear + s.v * dt * 0.0036 * (0.5 + s.pen * 12));
        s.v = Math.max(0, s.v - s.scrape * 2.2 * dt);
        s.ww = s.spin ? s.ww : s.v / R;
      }
    }
    if (s.pen <= 0 && s.bend > (s.bendSet || 0)) s.bend = Math.max(s.bendSet || 0, s.bend - 0.35 * dt); // пластик пружинить назад
    // видимий згин крила: пластик не гнеться потроху, а складається хлопком (за ~0.1 с), відпустив — частково відскакує
    { const tgt = s.pen > 0 ? Math.min(1.75, 0.75 + s.bend * 1.3 + s.pen * 5) : Math.min(1.75, s.bend * 1.2);
      const v = s.bendV || 0; s.bendV = tgt > v ? Math.min(tgt, v + 11 * dt) : Math.max(tgt, v - 2.5 * dt); }
    if (s.theta <= 0 && alpha <= 0 && s.omega <= 0) {
      if (s.omega < -1.2) s.landed = Math.min(1, -s.omega / 4);
      s.theta = 0; s.omega = 0;
    } else {
      s.omega += alpha * dt;
      s.theta += s.omega * dt;
      if (s.theta < 0) {
        if (s.omega < -1.2) s.landed = Math.min(1, -s.omega / 4);
        s.theta = 0; s.omega = s.omega < -2 ? -s.omega * 0.12 : 0;
      }
    }
    if (s.theta > s.maxTheta) s.maxTheta = s.theta;

    // --- облік козла
    if (s.theta > 0.035 && s.v > 0.5) {
      s.wheelieDist += s.v * dt; s.wheelieTime += dt; s.totalWheelie += s.v * dt;
      if (s.wheelieDist > s.bestWheelie) s.bestWheelie = s.wheelieDist;
    } else if (s.theta <= 0.001) { s.wheelieDist = 0; s.wheelieTime = 0; }

    // падаєш тільки коли крило зігнулось до кінця або перегнув занадто
    if (sp.god) {
      s.bend = Math.min(s.bend, cap * 0.9);
      if (s.pen > 0.3) { s.theta = touch + 0.3; s.omega = Math.min(0, s.omega); }
    } else if (s.bend >= cap || s.pen > 0.34) { s.crashed = true; s.crashReason = 'loop'; }
  }

  function chordSlope(T, x, L) { return Math.atan2(T.H(x + L) - T.H(x), L); }
  // ---- політ і приземлення
  function airStep(s, sp, T, dt, wwPrev) {
    const m = sp.mass, L = sp.wb, Iw = sp.Iw;
    const Icm = m * (sp.k * sp.k + 0.1);
    s.vy -= G * dt; s.y += s.vy * dt; s.airT += dt;
    let alpha = Iw * (s.ww - wwPrev) / dt / Icm;           // газ у повітрі піднімає перед, гальмо опускає
    alpha = Math.max(-9, Math.min(9, alpha));
    s.omega += (alpha - 0.3 * s.omega) * dt;
    s.thW += s.omega * dt;
    s.theta = s.thW - Math.atan(T.dH(s.x));
    const xf = s.x + L * Math.cos(s.thW), yf = s.y + L * Math.sin(s.thW);
    const rearHit = s.y <= T.H(s.x), frontHit = yf <= T.H(xf);
    if (rearHit || frontHit) land(s, sp, T, rearHit, frontHit, xf);
  }
  function land(s, sp, T, rearHit, frontHit, xf) {
    const L = sp.wb, xr = s.x;
    const phiB = Math.atan2(T.H(xf) - T.H(xr), Math.max(0.5, xf - xr));
    const eps = s.thW - phiB;
    const hitX = frontHit && !rearHit ? xf : xr;
    const phiG = Math.atan(T.dH(hitX));
    const vn = -s.v * Math.sin(phiG) + s.vy * Math.cos(phiG);
    const impact = Math.max(0, -vn);
    const vS = (sp.landSafe || 7) * (0.55 + 0.45 * s.hp.frame) * (0.7 + 0.3 * s.hp.fork); // пошкоджене витримує менше
    let sev = Math.max(0, impact - vS) / vS * 1.4 + Math.max(0, Math.abs(eps) - 0.22) * Math.min(1.5, impact / 3);
    const front = frontHit && !rearHit && eps < -0.05, rear = rearHit && !frontHit && eps > 0.05;
    const dmg = { frame: 0, arm: 0, fork: 0, tire: 0 };
    if (sev > 0.04) {
      if (rear) { dmg.arm = sev * 0.8; dmg.tire = sev * 0.45; dmg.frame = sev * 0.25; }
      else if (front) { dmg.fork = sev * 0.9; dmg.tire = sev * 0.3; dmg.frame = sev * 0.3; }
      else { dmg.frame = sev * 0.5; dmg.arm = sev * 0.35; dmg.fork = sev * 0.35; dmg.tire = sev * 0.3; }
      if (!sp.god) for (const k in dmg) s.hp[k] = Math.max(0, s.hp[k] - dmg[k]);
    }
    const phi = chordSlope(T, xr, L);
    const vt = s.v * Math.cos(phiG) + s.vy * Math.sin(phiG);
    s.v = Math.max(0.3, vt * Math.cos(phi) * (1 - Math.min(0.4, sev * 0.25 + impact * 0.008)));
    s.cool = 0.12; s.air = false; s.y = T.H(xr); s.phi = phi; s.vy = s.v * T.dH(xr);
    s.ww = s.spin ? s.ww : s.v / sp.R;
    if (front) {
      s.theta = 0; s.omega = 0;
      if (eps < -0.55 && impact > 2.5 && !sp.god) { s.crashed = true; s.crashReason = 'face'; }
    } else { s.theta = Math.max(0, eps < 0.05 ? 0 : eps); s.omega *= 0.4; }
    if (Math.abs(s.thW) > 2.4 && !sp.god) { s.crashed = true; s.crashReason = 'flip'; }
    s.thW = s.theta + phi;
    // приземлення: першою провисає та підвіска, на яке колесо сів; друга — трохи пізніше, коли опускається інше колесо
    const A = Math.min(40, impact / vS * 20);
    if (rear) { s.vr += A * 0.95; s.kq = { t: 0.13, vr: 0, vf: A * 0.6 }; }
    else if (front) { s.vf += A * 0.95; s.kq = { t: 0.13, vr: A * 0.6, vf: 0 }; }
    else { s.vr += A * 0.5; s.vf += A * 0.5; }
    s.landed = Math.max(s.landed, Math.min(1, impact / 8));
    s.landN++; s.lastLand = { impact, eps, sev, air: s.airT, dist: s.x - s.airX0, dmg, rear, front, n: s.landN };
    if (!s.flat && s.hp.tire <= 0.001) s.flat = true;
    if (!sp.god && !s.crashed) {
      if (s.hp.frame <= 0.001) { s.crashed = true; s.crashReason = 'frame'; }
      else if (s.hp.arm <= 0.001) { s.crashed = true; s.crashReason = 'arm'; }
      else if (s.hp.fork <= 0.001) { s.crashed = true; s.crashReason = 'fork'; }
    }
  }

  function rpmOf(s) { return s.we * RPM; }
  function shift(s, dir) {
    const n = s.spec.gears.length;
    if (s.spec.cvt) return;
    const g = Math.min(n, Math.max(1, s.gear + dir));
    if (g === s.gear) return;
    // при перемиканні без зчеплення синхронізуємо обороти (квікшифтер)
    s.gear = g;
    if (s.locked) {
      const Gr = s.spec.gears[g - 1];
      const target = s.ww * Gr;
      s.we = target; s.locked = true;
    }
  }

  const Physics = { create, step, rpmOf, shift, ratio, torqueShape, RPM, G };
  if (typeof module !== 'undefined') module.exports = Physics; else root.Physics = Physics;
})(this);
