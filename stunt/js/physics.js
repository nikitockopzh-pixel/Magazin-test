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
      theta: 0, omega: 0, brk: 0, sr: 0, sf: 0, vr: 0, vf: 0, marks: 0,
      gear: 1, locked: false, spin: false, slip: 0,
      crashed: false, crashReason: '',
      wheelieDist: 0, wheelieTime: 0, bestWheelie: 0, totalWheelie: 0,
      maxTheta: 0, landed: 0, clutchEng: 1, Te: 0, Tcl: 0,
      limiter: false, backfire: 0,
      bend: 0, scrape: 0, pen: 0, wear: spec.wear || 0, wear0: spec.wear || 0,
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
    const m = sp.mass, R = sp.R, L = sp.wb, b = sp.b, h = sp.h;
    const Gr = ratio(s);
    const rpm = s.we * RPM;

    // --- момент двигуна
    const t = inp.throttle;
    let Te = t * sp.Tmax * torqueShape(sp, rpm);
    Te -= (1 - t) * sp.Tmax * (sp.electric ? 0.02 : 0.13) * Math.min(1.5, rpm / sp.rpmRed);
    const idleW = sp.rpmIdle / RPM;
    if (!sp.electric && s.we < idleW) Te += Math.min(sp.Tmax * 0.45, (idleW - s.we) * 0.8);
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
    if (s.theta > 0.002) N = m * G;
    else N = Math.min(m * G, Math.max(0.15 * m * G, m * (G * (L - b) / L + s.a * h / L)));
    const mu = sp.mu;

    const drag = 0.5 * 1.2 * sp.cdA * s.v * s.v + (s.v > 0.05 ? 0.018 * m * G : 0);
    // гальмо наростає не миттєво: чим плавніше налаштовано — тим повільніше
    s.brk += (inp.brake - s.brk) * Math.min(1, dt / (0.03 + (sp.brakeSoft || 0) * 0.5));
    const Tb = s.brk * sp.brakeT * (s.ww > 0.01 ? 1 : 0);

    const vPrev = s.v, wwPrev = s.ww;
    const Iw = sp.Iw;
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
      if (Math.sign(slip2) !== Math.sign(slipV) || Math.abs(slip2) < 0.04) { s.spin = false; s.ww = s.v / R; if (s.locked) s.we = s.ww * Gr; }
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

    // --- підвіска: пружина + демпфер; присідає ззаду при розгоні, пірнає спереду при гальмуванні
    {
      const grounded = s.theta < 0.03;
      const tr = Math.max(-0.25, Math.min(1, s.a / 9 * 1.1 * (b ? 1 : 1) + (grounded ? 0.12 : 0.3)));
      const tf = grounded ? Math.max(-0.1, Math.min(1, -s.a / 9 * 1.5 + 0.1)) : -0.2;
      const w0 = 24, zeta = Math.min(0.95, 0.38 + 0.17 * (sp.pitchDamp / 0.5));
      s.vr += (w0 * w0 * (tr - s.sr) - 2 * zeta * w0 * s.vr) * dt; s.sr += s.vr * dt;
      s.vf += (w0 * w0 * (tf - s.sf) - 2 * zeta * w0 * s.vf) * dt; s.sf += s.vf * dt;
      if (s.landed > 0.02) { s.vr += s.landed * 5; s.vf += s.landed * 9; }
      s.sr = Math.max(-0.4, Math.min(1.2, s.sr)); s.sf = Math.max(-0.4, Math.min(1.2, s.sf));
    }
    // --- тангаж навколо точки контакту заднього колеса
    const d = Math.hypot(b, h), phi = Math.atan2(h, b);
    const I = m * (d * d + sp.k * sp.k);
    const ang = phi + s.theta;
    let alpha = m * d * (s.a * Math.sin(ang) - G * Math.cos(ang)) / I;
    // реакція: розкручування заднього колеса підкидає перед
    alpha += Iw * (s.ww - wwPrev) / dt / I;
    alpha -= s.omega * sp.pitchDamp + 0.55 * Math.abs(s.omega) * s.omega; // квадратичний опір: підйом без «вильоту»
    alpha += s.vr * 0.0; // присідання підвіски підштовхує нос, віддача — опускає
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
      if (s.pen > 0.035) s.bend += (s.pen - 0.035) * 8 * dt + Math.max(0, s.omega - 1) * 0.9 * dt + 0.12 * dt;
      if (s.v > 0.3) {
        s.scrape = Math.min(1, 0.35 + s.pen * 8);
        s.wear = Math.min(1, s.wear + s.v * dt * 0.0012 * (0.5 + s.pen * 12));
        s.v = Math.max(0, s.v - s.scrape * 2.2 * dt);
        s.ww = s.spin ? s.ww : s.v / R;
      }
    }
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
