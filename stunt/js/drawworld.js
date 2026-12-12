// Нічне місто: небо, будинки з вогнями, неон, ліхтарі, широка дорога, машини, дощ, частинки.
(function () {
  const TAU = Math.PI * 2;
  function rng(seed) {
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const SIGNS = ['ШАУРМА 24', 'КАВА', 'HOTEL', 'BAR', 'АПТЕКА', 'PIZZA', 'КІНО', 'SUSHI', 'GYM', 'МОТО', 'ЛОМБАРД', 'NIGHT', '24/7', 'ТАКСІ', 'КЛУБ', 'DISCO', 'ШИНОМОНТАЖ', 'ПРОДУКТИ'];
  const NEONC = ['#ff2bd6', '#00e5ff', '#39ff14', '#ff3b30', '#ffd400', '#8a2bff', '#ff8a00'];
  const CARC = ['#c8102e', '#f4f4f4', '#1b1b1f', '#2a5bd7', '#9aa3ad', '#f2c300', '#0f7b4d', '#6b2fa0', '#e86a17'];

  const W = {
    W: 0, H: 0, ppm: 100, gY: 0, anchor: 0.3,
    cache: new Map(), cars: [], parts: [], rain: [], stars: [], t: 0,
  };

  function resize(w, h, ppm) {
    if (w !== W.W || h !== W.H || Math.abs(ppm - W.ppm) > 0.5) W.cache.clear();
    W.W = w; W.H = h; W.ppm = ppm; W.gY0 = Math.round(h * 0.7); W.gY = W.gY0;
    const r = rng(7); W.stars = [];
    for (let i = 0; i < 140; i++) W.stars.push([r() * w, r() * h * 0.45, r() * 1.6 + 0.3, r() * TAU]);
  }
  const X = (wx, f, camX) => W.W * W.anchor + (wx - camX) * W.ppm * f;

  // ---------- будинки (кеш у canvas)
  const LAYERS = [
    { id: 1, f: 0.06, sz: 0.045, wm: [18, 32], hm: [40, 110], col: ['#151a36', '#1a1840', '#121a30'], lit: 0.18, base: 0.035 },
    { id: 2, f: 0.14, sz: 0.085, wm: [14, 24], hm: [22, 60], col: ['#1d2244', '#231d48', '#1a2540', '#241f3a'], lit: 0.28, base: 0.02 },
    { id: 3, f: 0.32, sz: 0.15, wm: [12, 19], hm: [9, 26], col: ['#272b4d', '#2e2846', '#22304a', '#33283f', '#2a2f3c'], lit: 0.4, base: 0, shops: true },
  ];
  function building(L, i, q) {
    const key = L.id + ':' + i + ':' + q;
    let b = W.cache.get(key);
    if (b) return b;
    const r = rng(L.id * 100003 + i * 7919 + 17);
    const s = W.ppm * L.sz;
    const wm = L.wm[0] + r() * (L.wm[1] - L.wm[0]), hm = L.hm[0] + r() * (L.hm[1] - L.hm[0]);
    const w = Math.max(8, Math.round(wm * s)), h = Math.max(10, Math.round(hm * s));
    const extra = Math.round(h * 0.25);
    const c = document.createElement('canvas'); c.width = w + 2; c.height = h + extra;
    const x = c.getContext('2d');
    const col = L.col[(r() * L.col.length) | 0];
    const g = x.createLinearGradient(0, extra, 0, h + extra);
    g.addColorStop(0, col); g.addColorStop(1, '#0c0d18');
    x.fillStyle = g; x.fillRect(1, extra, w, h);
    // дах
    if (r() < 0.5) { x.fillStyle = col; x.fillRect(1 + w * 0.2, extra - h * 0.04, w * 0.3, h * 0.04 + 1); }
    if (r() < 0.45) {
      x.strokeStyle = '#555a70'; x.lineWidth = Math.max(1, s * 0.15);
      const ax = 1 + w * (0.3 + r() * 0.5);
      x.beginPath(); x.moveTo(ax, extra); x.lineTo(ax, extra - extra * 0.9); x.stroke();
      x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(ax, extra - extra * 0.9, Math.max(1.5, s * 0.25), 0, TAU); x.fill();
    }
    // вікна
    if (q > 0) {
      const ww = Math.max(2, s * 1.3), wh = Math.max(2, s * 1.6), gx = Math.max(3, s * 2.8), gy = Math.max(4, s * 3.4);
      const top = L.shops ? h - s * 4.5 : h;
      for (let yy = extra + gy * 0.6; yy < extra + top - gy * 0.5; yy += gy) {
        for (let xx = gx * 0.45; xx < w - ww; xx += gx) {
          const lit = r() < L.lit;
          if (lit) {
            const t = r();
            x.fillStyle = t < 0.65 ? '#ffd88a' : t < 0.85 ? '#ffeab8' : t < 0.95 ? '#7fc8ff' : '#ff8ad8';
            x.globalAlpha = 0.6 + r() * 0.4;
          } else { x.fillStyle = '#0d0f1d'; x.globalAlpha = 0.85; }
          x.fillRect(Math.round(xx + 1), Math.round(yy), Math.ceil(ww), Math.ceil(wh));
        }
      }
      x.globalAlpha = 1;
      if (L.shops) {
        // вітрина першого поверху
        const sh = s * 3.2, sy = extra + h - sh;
        const sg = x.createLinearGradient(0, sy, 0, sy + sh);
        sg.addColorStop(0, '#ffe2a0'); sg.addColorStop(1, '#a86a2a');
        x.fillStyle = sg; x.globalAlpha = 0.8; x.fillRect(1 + w * 0.08, sy, w * 0.84, sh); x.globalAlpha = 1;
        x.fillStyle = '#20222c'; for (let k = 1; k < 4; k++) x.fillRect(1 + w * 0.08 + w * 0.84 * k / 4, sy, Math.max(1, s * 0.2), sh);
      }
    }
    const sign = L.shops && r() < 0.85 ? { t: SIGNS[(r() * SIGNS.length) | 0], c: NEONC[(r() * NEONC.length) | 0], y: 0.2 + r() * 0.35, blink: r() < 0.2 } : null;
    b = { c, w, h, extra, sign, ox: r() * (L.wm[1] - wm) * L.sz / L.f };
    W.cache.set(key, b);
    if (W.cache.size > 260) W.cache.delete(W.cache.keys().next().value);
    return b;
  }

  function drawBuildings(ctx, L, camX, baseY, q) {
    L.S = L.wm[1] * 1.04 * L.sz / L.f;
    const s = W.ppm * L.f, s2 = W.ppm * L.sz;
    const left = camX - (W.W * W.anchor) / s - L.S, right = camX + W.W * (1 - W.anchor) / s + 2;
    const i0 = Math.floor(left / L.S), i1 = Math.ceil(right / L.S);
    for (let i = i0; i <= i1; i++) {
      const b = building(L, i, q);
      const sx = Math.round(X(i * L.S + b.ox, L.f, camX));
      const y = baseY - b.h - b.extra;
      ctx.drawImage(b.c, sx, y);
      if (b.sign && q > 0) {
        const on = !b.sign.blink || Math.sin(W.t * 3 + i) > -0.3;
        if (on) {
          const fs = Math.max(9, Math.min(b.w * 0.16, s2 * 2.6));
          ctx.save();
          ctx.font = `900 ${fs}px "Russo One", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          if (q > 1) { ctx.shadowColor = b.sign.c; ctx.shadowBlur = fs * 0.9; }
          ctx.fillStyle = b.sign.c;
          const tx = sx + b.w / 2, ty = baseY - b.h * (1 - b.sign.y);
          ctx.fillText(b.sign.t, tx, ty);
          ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = `900 ${fs * 0.98}px "Russo One", Impact, sans-serif`; ctx.fillText(b.sign.t, tx, ty);
          ctx.restore();
        }
      }
    }
  }

  // ---------- машини
  function spawnCars(camX, dt, enabled) {
    if (!enabled) { W.cars.length = 0; return; }
    const lanes = [{ dir: -1, f: 0.78 }, { dir: -1, f: 0.82 }, { dir: 1, f: 0.9 }];
    const maxN = [3, 3, 1];
    for (const c of W.cars) c.x += c.v * dt;
    W.cars = W.cars.filter(c => Math.abs(c.x - camX) < 220);
    for (let li = 0; li < 3; li++) {
      const n = W.cars.filter(c => c.lane === li).length;
      if (n < maxN[li] && Math.random() < dt * (li === 2 ? 0.15 : 0.5)) {
        const L = lanes[li];
        const v = L.dir * (10 + Math.random() * 12);
        const x = L.dir < 0 ? camX + 120 + Math.random() * 60 : camX - 120 - Math.random() * 50;
        if (W.cars.some(c => c.lane === li && Math.abs(c.x - x) < 14)) continue;
        W.cars.push({ lane: li, x, v, f: L.f, col: CARC[(Math.random() * CARC.length) | 0], type: Math.random() < 0.2 ? 'van' : Math.random() < 0.3 ? 'taxi' : 'car' });
      }
    }
  }
  function drawCar(ctx, c, camX, y, q) {
    const s = W.ppm * c.f * 0.62;
    const len = (c.type === 'van' ? 5.2 : 4.5) * s, hh = (c.type === 'van' ? 2.0 : 1.45) * s;
    const x = X(c.x, c.f, camX);
    if (x < -len - 50 || x > W.W + len + 50) return;
    const d = c.v < 0 ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const col = c.type === 'taxi' ? '#f2c300' : c.col;
    const L = len, wr = 0.34 * s;
    // кузов
    ctx.fillStyle = col;
    ctx.beginPath();
    if (c.type === 'van') {
      ctx.moveTo(-L / 2, -wr); ctx.lineTo(-L / 2, -hh); ctx.lineTo(L * 0.25, -hh); ctx.lineTo(L / 2, -hh * 0.55); ctx.lineTo(L / 2, -wr); ctx.closePath();
    } else {
      ctx.moveTo(-L / 2, -wr * 0.8); ctx.lineTo(-L / 2, -hh * 0.55); ctx.lineTo(-L * 0.28, -hh * 0.6); ctx.lineTo(-L * 0.15, -hh); ctx.lineTo(L * 0.15, -hh); ctx.lineTo(L * 0.3, -hh * 0.6); ctx.lineTo(L / 2, -hh * 0.5); ctx.lineTo(L / 2, -wr * 0.8); ctx.closePath();
    }
    ctx.fill(); ctx.strokeStyle = '#0b0b10'; ctx.lineWidth = Math.max(1, s * 0.06); ctx.stroke();
    // вікна
    ctx.fillStyle = '#25324a';
    ctx.beginPath();
    if (c.type === 'van') { ctx.rect(-L * 0.42, -hh * 0.92, L * 0.6, hh * 0.3); }
    else { ctx.moveTo(-L * 0.24, -hh * 0.62); ctx.lineTo(-L * 0.13, -hh * 0.93); ctx.lineTo(L * 0.13, -hh * 0.93); ctx.lineTo(L * 0.26, -hh * 0.62); ctx.closePath(); }
    ctx.fill();
    if (c.type === 'taxi') { ctx.fillStyle = '#111'; ctx.fillRect(-L * 0.06, -hh * 1.12, L * 0.12, hh * 0.12); }
    // колеса
    ctx.fillStyle = '#0e0e12';
    for (const wx of [-L * 0.32, L * 0.32]) { ctx.beginPath(); ctx.arc(wx, -wr, wr, 0, TAU); ctx.fill(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(wx, -wr, wr * 0.45, 0, TAU); ctx.fill(); ctx.fillStyle = '#0e0e12'; }
    // фари
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#fff4c8'; ctx.fillRect(L / 2 - s * 0.25, -hh * 0.5, s * 0.25, s * 0.18);
    ctx.fillStyle = '#ff2020'; ctx.fillRect(-L / 2, -hh * 0.52, s * 0.18, s * 0.2);
    if (q > 1) {
      const g = ctx.createLinearGradient(L / 2, 0, L / 2 + s * 9, 0);
      g.addColorStop(0, 'rgba(255,240,190,0.35)'); g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L / 2, -hh * 0.45); ctx.lineTo(L / 2 + s * 9, -hh * 0.9); ctx.lineTo(L / 2 + s * 9, hh * 0.1); ctx.closePath(); ctx.fill();
      const t = ctx.createRadialGradient(-L / 2, -hh * 0.45, 0, -L / 2, -hh * 0.45, s * 1.6);
      t.addColorStop(0, 'rgba(255,30,30,0.5)'); t.addColorStop(1, 'rgba(255,30,30,0)'); ctx.fillStyle = t; ctx.fillRect(-L / 2 - s * 1.6, -hh * 0.45 - s * 1.6, s * 3.2, s * 3.2);
    }
    ctx.restore();
  }

  // ---------- частинки (світові координати, y вгору)
  function addPart(p) { if (W.parts.length < 400) W.parts.push(p); }
  function updParts(dt) {
    for (const p of W.parts) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.type === 'spark') { p.vy -= 9.8 * dt; const fl = W.terrainOn && window.Terrain ? window.Terrain.H(p.x) : 0; if (p.y < fl) { p.y = fl; p.vy *= -0.3; p.vx *= 0.6; } }
      if (p.type === 'dust') { p.vx *= 1 - dt * 1.6; p.vy += (0.3 - p.vy) * dt; p.size += dt * 0.7; }
      if (p.type === 'smoke') { p.vx *= 1 - dt * 1.2; p.vy *= 1 - dt * 0.5; p.size += dt * 0.9; }
    }
    W.parts = W.parts.filter(p => p.life > 0);
  }
  function drawParts(ctx, camX, q) {
    for (const p of W.parts) {
      const x = X(p.x, 1, camX), y = W.gY - p.y * W.ppm;
      const a = Math.max(0, p.life / p.max);
      if (p.type === 'dust') {
        ctx.fillStyle = `rgba(214,176,122,${0.26 * a})`;
        ctx.beginPath(); ctx.arc(x, y, p.size * W.ppm, 0, TAU); ctx.fill();
      } else if (p.type === 'smoke') {
        ctx.fillStyle = p.dark ? `rgba(30,30,34,${0.45 * a})` : `rgba(190,195,210,${0.32 * a})`;
        ctx.beginPath(); ctx.arc(x, y, p.size * W.ppm, 0, TAU); ctx.fill();
      } else if (p.type === 'spark') {
        ctx.strokeStyle = `rgba(255,${180 + 60 * a | 0},80,${a})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.vx * 0.02 * W.ppm, y + p.vy * 0.02 * W.ppm); ctx.stroke();
      }
    }
  }

  // ---------- дощ
  function drawRain(ctx, dt, speed) {
    const n = 160;
    while (W.rain.length < n) W.rain.push([Math.random() * W.W, Math.random() * W.H, 0.6 + Math.random() * 0.6]);
    ctx.strokeStyle = 'rgba(170,190,255,0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const r of W.rain) {
      r[1] += 900 * r[2] * dt; r[0] -= (120 + speed * W.ppm * 0.6) * dt * r[2];
      if (r[1] > W.H) { r[1] = -20; r[0] = Math.random() * (W.W + 200); }
      if (r[0] < -20) r[0] += W.W + 40;
      ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0] + (14 + speed * 0.8) * 0.4, r[1] - 18 * r[2]);
    }
    ctx.stroke();
  }

  // ---------- головне малювання сцени (до мотоцикла)
  function drawScene(ctx, camX, o) {
    const { W: w, H: h, gY } = W;
    const q = o.quality === 'low' ? 0 : o.quality === 'mid' ? 1 : 2;
    W.t += o.dt || 0;
    // небо
    const sky = ctx.createLinearGradient(0, 0, 0, gY);
    sky.addColorStop(0, '#04050d'); sky.addColorStop(0.45, '#0d1030'); sky.addColorStop(0.8, '#2a1c4d'); sky.addColorStop(1, '#4a2450');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, gY);
    // зірки й місяць
    if (!o.rain) {
      for (const s of W.stars) {
        const tw = 0.55 + 0.45 * Math.sin(W.t * 2 + s[3]);
        ctx.fillStyle = `rgba(220,230,255,${0.7 * tw})`;
        const sx = ((s[0] - camX * W.ppm * 0.01) % w + w) % w;
        ctx.fillRect(sx, s[1], s[2], s[2]);
      }
    }
    const mx = w * 0.78, my = h * 0.13, mr = Math.max(18, h * 0.045);
    if (q > 0) { const mg = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4); mg.addColorStop(0, 'rgba(255,240,210,0.28)'); mg.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = mg; ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8); }
    ctx.fillStyle = o.rain ? 'rgba(240,235,220,0.35)' : '#f3ead2'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(200,190,170,0.35)'; ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.22, 0, TAU); ctx.arc(mx + mr * 0.3, my + mr * 0.3, mr * 0.15, 0, TAU); ctx.fill();
    // заграва міста
    const glow = ctx.createLinearGradient(0, gY - h * 0.45, 0, gY - h * 0.15);
    glow.addColorStop(0, 'rgba(255,60,160,0)'); glow.addColorStop(1, 'rgba(255,90,140,0.18)');
    ctx.fillStyle = glow; ctx.fillRect(0, gY - h * 0.45, w, h * 0.3);

    const sideTop = gY - h * 0.205, roadFar = gY - h * 0.165, roadNear = gY + h * 0.07;
    for (const L of LAYERS) drawBuildings(ctx, L, camX, sideTop - h * L.base, q);

    // дальній тротуар
    ctx.fillStyle = '#2a2b38'; ctx.fillRect(0, sideTop, w, roadFar - sideTop);
    ctx.fillStyle = '#3b3c4c'; ctx.fillRect(0, roadFar - h * 0.008, w, h * 0.008);
    // ліхтарі на дальньому боці
    const lf = 0.8, LS = 24, s = W.ppm * lf;
    const left = camX - (w * W.anchor) / s - LS, right = camX + w / s;
    const lamps = [];
    for (let i = Math.floor(left / LS); i <= Math.ceil(right / LS); i++) {
      const lx = X(i * LS, lf, camX), base = sideTop + (roadFar - sideTop) * 0.55, top = base - 7.5 * s * 0.55;
      lamps.push([lx + 1.4 * s * 0.55, top + 2]);
      ctx.strokeStyle = '#4a4c5c'; ctx.lineWidth = Math.max(2, s * 0.09);
      ctx.beginPath(); ctx.moveTo(lx, base); ctx.lineTo(lx, top); ctx.quadraticCurveTo(lx, top - s * 0.2, lx + 1.4 * s * 0.55, top); ctx.stroke();
      ctx.fillStyle = '#ffe7b0'; ctx.fillRect(lx + 1.4 * s * 0.55 - s * 0.22, top - 1, s * 0.44, Math.max(2, s * 0.12));
      if (q > 0) {
        const cg = ctx.createLinearGradient(0, top, 0, roadNear);
        cg.addColorStop(0, 'rgba(255,220,150,0.22)'); cg.addColorStop(1, 'rgba(255,220,150,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(lx + 1.4 * s * 0.55 - s * 0.2, top); ctx.lineTo(lx + 1.4 * s * 0.55 + s * 0.2, top); ctx.lineTo(lx + 1.4 * s * 0.55 + s * 3.5, roadNear); ctx.lineTo(lx + 1.4 * s * 0.55 - s * 3.5, roadNear); ctx.closePath(); ctx.fill();
      }
    }
    // дорога
    const rg = ctx.createLinearGradient(0, roadFar, 0, roadNear);
    rg.addColorStop(0, o.rain ? '#15161f' : '#1b1c25'); rg.addColorStop(1, o.rain ? '#1c1d29' : '#25262f');
    ctx.fillStyle = rg; ctx.fillRect(0, roadFar, w, roadNear - roadFar);
    // плями світла від ліхтарів
    if (q > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [lx] of lamps) {
        const cy = (roadFar + roadNear) / 2;
        const g = ctx.createRadialGradient(lx, cy, 0, lx, cy, s * 4.5);
        g.addColorStop(0, 'rgba(255,200,120,0.16)'); g.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = g; ctx.save(); ctx.translate(lx, cy); ctx.scale(1, 0.32); ctx.translate(-lx, -cy);
        ctx.fillRect(lx - s * 4.5, cy - s * 4.5, s * 9, s * 9); ctx.restore();
        if (o.rain) {
          const rr = ctx.createLinearGradient(0, roadFar, 0, roadNear);
          rr.addColorStop(0, 'rgba(255,210,140,0.25)'); rr.addColorStop(1, 'rgba(255,210,140,0)');
          ctx.fillStyle = rr; ctx.fillRect(lx - s * 0.25, roadFar, s * 0.5, roadNear - roadFar);
        }
      }
      ctx.restore();
    }
    // розмітка
    const dash = (y, f, len, gap, col, wd) => {
      const sc = W.ppm * f, period = len + gap;
      const l2 = camX - (w * W.anchor) / sc - period, r2 = camX + w / sc;
      ctx.fillStyle = col;
      for (let i = Math.floor(l2 / period); i <= Math.ceil(r2 / period); i++) {
        const x0 = X(i * period, f, camX);
        ctx.fillRect(x0, y - wd / 2, len * sc, wd);
      }
    };
    dash(gY - h * 0.128, 0.8, 3, 6, 'rgba(230,230,235,0.55)', Math.max(1.5, h * 0.004));
    ctx.fillStyle = 'rgba(255,200,40,0.75)';
    ctx.fillRect(0, gY - h * 0.093, w, Math.max(1.5, h * 0.004)); ctx.fillRect(0, gY - h * 0.084, w, Math.max(1.5, h * 0.004));
    dash(gY - h * 0.035, 0.95, 3, 6, 'rgba(240,240,245,0.7)', Math.max(2, h * 0.005));
    ctx.fillStyle = 'rgba(240,240,245,0.6)'; ctx.fillRect(0, gY + h * 0.052, w, Math.max(2, h * 0.005));
    // машини (дальні смуги до мотоцикла)
    const laneY = [gY - h * 0.138, gY - h * 0.102, gY - h * 0.048];
    for (const c of W.cars.slice().sort((a, b) => a.lane - b.lane)) drawCar(ctx, c, camX, laneY[c.lane], q);
    // ближній бордюр і тротуар
    ctx.fillStyle = '#5b5d6c'; ctx.fillRect(0, roadNear, w, h * 0.014);
    ctx.fillStyle = '#34353f'; ctx.fillRect(0, roadNear + h * 0.014, w, h - roadNear);
    const tf = 1.12, ts = W.ppm * tf, TP = 1.6;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = Math.floor((camX - w * W.anchor / ts) / TP) - 1; i <= Math.ceil((camX + w / ts) / TP); i++) ctx.fillRect(X(i * TP, tf, camX), roadNear + h * 0.014, 2, h);
    return { roadFar, roadNear, sideTop };
  }

  function beam(ctx, x, y, ang, len, col, wide) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, col.replace('A', '0.42')); g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(len, -len * wide); ctx.lineTo(len, len * wide * 0.7); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function groundGlow(ctx, x, y, rx, col, a) {
    if (!(rx > 1) || !(a > 0)) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y); ctx.scale(1, 0.22);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    const [r, gg, b] = window.DrawBike.hexRgb(col);
    g.addColorStop(0, `rgba(${r},${gg},${b},${a})`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function addMark(x0, x1, a) {
    const m = W.marks || (W.marks = []);
    const l = m[m.length - 1];
    if (l && Math.abs(l.x1 - x0) < 0.25 && l.live) { l.x1 = x1; l.a = Math.max(l.a, a); } else m.push({ x0, x1, a, live: true });
    if (m.length > 140) m.shift();
  }
  function endMark() { const m = W.marks; if (m && m.length) m[m.length - 1].live = false; }
  function drawMarks(ctx, camX, gY, ppm) {
    const m = W.marks; if (!m) return;
    for (const k of m) {
      const xa = X(k.x0, 1, camX), xb = X(k.x1, 1, camX);
      if (xb < -50 || xa > W.W + 50) continue;
      ctx.strokeStyle = `rgba(6,6,9,${Math.min(0.7, k.a)})`; ctx.lineWidth = Math.max(2, ppm * 0.075); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(xa, gY + 3); ctx.lineTo(xb, gY + 3); ctx.stroke();
    }
  }
  // ---------- піщана карта (профіль із terrain.js)
  function hash(i) { let a = (i * 2654435761) >>> 0; a ^= a >>> 15; a = Math.imul(a, 2246822519) >>> 0; a ^= a >>> 13; return (a >>> 0) / 4294967296; }
  // теми рельєфу: дюни (стант), село (кур'єр), ендуро-траса (гонка)
  const THEMES = {
    sand: { sky: ['#222c4a', '#6b5b74', '#d28f68', '#f0b57a'], sun: ['255,236,190', '#fff3d2', 0.74], layers: [[0.03, '#b9776b', 0.05, 90, 0.9], [0.07, '#a2655e', 0.035, 60, 1.3], [0.14, '#8c544e', 0.022, 38, 1.9]], ground: ['#dbb27c', '#c4965f', '#8f6a41'], shade: '90,52,30', lines: '110,70,38', edge: '#f3d8a4' },
    village: { sky: ['#1b2a4a', '#3f5079', '#b9806a', '#e7b582'], sun: ['255,214,160', '#ffe0b0', 0.2], layers: [[0.03, '#4d5d63', 0.05, 70, 0.7], [0.07, '#3f5446', 0.035, 45, 1.1], [0.14, '#334a39', 0.022, 26, 1.6]], ground: ['#8a6d4c', '#5d4a33', '#3a2d1f'], shade: '40,28,16', lines: '50,36,22', edge: '#b0936c', grass: true },
    enduro: { sky: ['#4f6f96', '#86a7c6', '#c4d4de', '#e2e8e2'], sun: ['255,250,230', '#fffbe8', 0.82], layers: [[0.03, '#6c8378', 0.05, 80, 0.8], [0.07, '#4f6a58', 0.035, 55, 1.3], [0.14, '#3c5545', 0.022, 34, 2]], ground: ['#7b5a3e', '#5e432d', '#3a2919'], shade: '40,24,12', lines: '45,30,18', edge: '#a07d58' },
  };
  function drawSand(ctx, camX, camZ, q) {
    const T = window.Terrain, w = W.W, h = W.H, ppm = W.ppm, TH = THEMES[T.name] || THEMES.sand;
    const hor = W.gY0 - h * 0.1;
    const sg = ctx.createLinearGradient(0, 0, 0, hor + h * 0.08);
    sg.addColorStop(0, TH.sky[0]); sg.addColorStop(0.5, TH.sky[1]); sg.addColorStop(0.82, TH.sky[2]); sg.addColorStop(1, TH.sky[3]);
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);
    // сонце
    const sx = w * TH.sun[2], sy = hor - h * 0.06, sr = h * 0.075;
    const sun = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 5);
    sun.addColorStop(0, `rgba(${TH.sun[0]},0.95)`); sun.addColorStop(0.18, `rgba(${TH.sun[0]},0.5)`); sun.addColorStop(1, `rgba(${TH.sun[0]},0)`);
    ctx.fillStyle = sun; ctx.fillRect(sx - sr * 5, sy - sr * 5, sr * 10, sr * 10);
    ctx.fillStyle = TH.sun[1]; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    // далекі пагорби (паралакс); у селі/лісі — з деревами по гребеню
    for (const [f, col, off, amp, fr] of TH.layers) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h);
      const base = hor + h * off + camZ * ppm * f * 0.5;
      for (let px = 0; px <= w + 12; px += 12) {
        const wx = camX * f + px / ppm * 0.35;
        let yy = base - (Math.sin(wx * 0.11 * fr) * 0.5 + Math.sin(wx * 0.047 * fr + 1.7) * 0.9 + Math.sin(wx * 0.23 * fr + 4) * 0.2) * amp * ppm / 100;
        if (T.name !== 'sand') yy -= Math.max(0, Math.sin(wx * 2.3 * fr) * Math.sin(wx * 0.9 + f * 40)) * amp * ppm / 260; // крони дерев
        ctx.lineTo(px, yy);
      }
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    }
    const x0 = camX - w * W.anchor / ppm, step = 6, pts = [];
    for (let px = -step; px <= w + step; px += step) { const wx = x0 + px / ppm; pts.push([px, W.gY - T.H(wx) * ppm, wx]); }
    // декор за дорогою (стоїть на землі трохи далі від камери)
    if (T.name === 'village') drawVillageBack(ctx, T, x0, camX, ppm);
    if (T.name === 'enduro') drawEnduroBack(ctx, T, x0, camX, ppm);
    // поверхня
    const gg = ctx.createLinearGradient(0, hor, 0, h);
    gg.addColorStop(0, TH.ground[0]); gg.addColorStop(0.5, TH.ground[1]); gg.addColorStop(1, TH.ground[2]);
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(pts[0][0], h + 10);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.lineTo(pts[pts.length - 1][0], h + 10); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = 1; i < pts.length; i++) {
      const dy = pts[i][1] - pts[i - 1][1];
      if (dy < -0.5) { ctx.fillStyle = `rgba(${TH.shade},${Math.min(0.34, -dy * 0.04)})`; ctx.fillRect(pts[i - 1][0], pts[i][1], step + 1, h - pts[i][1]); }
    }
    if (TH.grass) {
      // село: смуга ґрунтової дороги, далі ближче до камери — трав'яне узбіччя
      const band = (o0, o1, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + o0 * ppm) : ctx.moveTo(p[0], p[1] + o0 * ppm)); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + o1 * ppm); ctx.closePath(); ctx.fill(); };
      band(0.3, 0.95, '#556f3b'); band(0.3, 0.36, 'rgba(30,40,18,0.5)'); band(0.95, 1.05, '#40562c');
      ctx.strokeStyle = 'rgba(40,28,16,0.35)'; ctx.lineWidth = Math.max(2, ppm * 0.03);
      for (const off of [0.1, 0.2]) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + off * ppm) : ctx.moveTo(p[0], p[1] + off * ppm)); ctx.stroke(); }
      // пучки трави на узбіччі
      ctx.strokeStyle = '#6d8a48'; ctx.lineWidth = 2;
      const a0 = Math.floor(x0 / 0.7), a1 = Math.ceil((x0 + w / ppm) / 0.7);
      for (let i = a0; i <= a1; i++) { if (hash(i * 7 + 1) < 0.4) continue; const wx = i * 0.7, px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm + ppm * (0.4 + hash(i) * 0.5); ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px - 3, gy - ppm * 0.1); ctx.moveTo(px, gy); ctx.lineTo(px + 3, gy - ppm * 0.12); ctx.stroke(); }
    } else {
      for (const [off, al] of [[14, 0.13], [38, 0.11], [74, 0.09], [130, 0.08]]) {
        ctx.strokeStyle = `rgba(${TH.lines},${al})`; ctx.lineWidth = 2; ctx.beginPath();
        pts.forEach((p, i) => { const yy = p[1] + off * ppm / 120 + Math.sin(p[2] * 0.9 + off) * 2; i ? ctx.lineTo(p[0], yy) : ctx.moveTo(p[0], yy); });
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.strokeStyle = TH.edge; ctx.lineWidth = Math.max(2, ppm * 0.03); ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    if (T.name === 'sand') drawSandDecor(ctx, T, x0, camX, ppm);
    if (T.name === 'enduro') {
      // кілометраж до фінішу
      const a = Math.floor(x0 / 100), b = Math.ceil((x0 + w / ppm) / 100);
      for (let i = Math.max(1, a); i <= b; i++) {
        const wx = i * 100; if (wx >= T.finish) continue; const px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm;
        ctx.fillStyle = '#f4f1e8'; ctx.fillRect(px - ppm * 0.18, gy - ppm * 0.62, ppm * 0.36, ppm * 0.24); ctx.fillStyle = '#4a4a4a'; ctx.fillRect(px - 1, gy - ppm * 0.38, 3, ppm * 0.38);
        ctx.fillStyle = '#c0392b'; ctx.font = `700 ${Math.round(ppm * 0.14)}px Rubik, sans-serif`; ctx.textAlign = 'center'; ctx.fillText((T.finish - wx) + ' м', px, gy - ppm * 0.45);
      }
    }
  }
  // село за дорогою: хати, паркани, дерева, стовпи з дротами
  function drawVillageBack(ctx, T, x0, camX, ppm0) {
    const w = W.W, ext = w / ppm0, ppm = ppm0 * 0.62; // декор далі від камери — менший
    // стовпи й дроти
    const P = 32, pa = Math.floor((x0 - P) / P), pb = Math.ceil((x0 + ext + P) / P);
    let prev = null;
    for (let i = pa; i <= pb; i++) {
      const wx = i * P + 9, px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm0 - ppm * 0.12, top = gy - ppm * 3.4;
      ctx.fillStyle = '#4a3b2c'; ctx.fillRect(px - ppm * 0.05, top, ppm * 0.1, gy - top); ctx.fillRect(px - ppm * 0.35, top + ppm * 0.18, ppm * 0.7, ppm * 0.06);
      if (prev) { ctx.strokeStyle = 'rgba(20,20,24,0.65)'; ctx.lineWidth = 1.2; for (const o of [-0.3, 0.3]) { ctx.beginPath(); ctx.moveTo(prev[0] + o * ppm, prev[1] + ppm * 0.2); ctx.quadraticCurveTo((prev[0] + px) / 2 + o * ppm, Math.max(prev[1], top) + ppm * 0.75, px + o * ppm, top + ppm * 0.2); ctx.stroke(); } }
      prev = [px, top];
    }
    // хати / дерева / паркани з кроком 14 м
    const S = 14, a = Math.floor((x0 - 20) / S), b = Math.ceil((x0 + ext + 20) / S);
    for (let i = a; i <= b; i++) {
      const k = hash(i * 31 + 11), wx = i * S + hash(i * 7 + 2) * 5, px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm0 - ppm * 0.15;
      if (k < 0.42) drawHut(ctx, px, gy, ppm, hash(i * 3 + 1));
      else if (k < 0.72) drawTree(ctx, px, gy, ppm, hash(i * 5 + 4));
      if (hash(i * 13 + 9) < 0.55) { // паркан-штахетник
        ctx.fillStyle = '#7a6040'; const fw = S * 0.8 * ppm, fx = px - fw * 0.1;
        ctx.fillRect(fx, gy - ppm * 0.62, fw, ppm * 0.06); ctx.fillRect(fx, gy - ppm * 0.3, fw, ppm * 0.06);
        for (let xx = fx; xx < fx + fw; xx += ppm * 0.22) ctx.fillRect(xx, gy - ppm * 0.8, ppm * 0.08, ppm * 0.8);
      }
    }
  }
  function drawHut(ctx, px, gy, ppm, v) {
    const hw = ppm * (3.4 + v * 1.4), hh = ppm * 2.1, wallC = v < 0.33 ? '#d9d2bf' : v < 0.66 ? '#c9d7dc' : '#e2cfa0';
    ctx.fillStyle = wallC; ctx.fillRect(px, gy - hh, hw, hh);
    ctx.fillStyle = v < 0.5 ? '#6b3f2a' : '#4d5b6b'; ctx.beginPath(); ctx.moveTo(px - ppm * 0.35, gy - hh); ctx.lineTo(px + hw / 2, gy - hh - ppm * 1.4); ctx.lineTo(px + hw + ppm * 0.35, gy - hh); ctx.closePath(); ctx.fill();
    const lit = v > 0.25;
    for (const f of [0.22, 0.62]) { ctx.fillStyle = lit ? '#ffcf7a' : '#2b3340'; ctx.fillRect(px + hw * f, gy - hh * 0.72, ppm * 0.7, ppm * 0.7); ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 2; ctx.strokeRect(px + hw * f, gy - hh * 0.72, ppm * 0.7, ppm * 0.7); }
    ctx.fillStyle = '#3e3a36'; ctx.fillRect(px + hw * 0.68, gy - hh - ppm * 1.1, ppm * 0.3, ppm * 0.7); // комин
  }
  function drawTree(ctx, px, gy, ppm, v) {
    const th = ppm * (2.4 + v * 1.6);
    ctx.fillStyle = '#4a3626'; ctx.fillRect(px - ppm * 0.09, gy - th * 0.55, ppm * 0.18, th * 0.55);
    ctx.fillStyle = v < 0.5 ? '#3f5a35' : '#4d6a3a';
    for (const [dx, dy, r] of [[0, 0.72, 0.36], [-0.25, 0.58, 0.28], [0.25, 0.6, 0.3], [0, 0.95, 0.26]]) { ctx.beginPath(); ctx.arc(px + dx * th, gy - dy * th, r * th, 0, TAU); ctx.fill(); }
  }
  // ендуро: стрічка-огорожа, ліс, тюки сіна, банери
  function drawEnduroBack(ctx, T, x0, camX, ppm0) {
    const ppm = ppm0 * 0.62, ext = W.W / ppm0, S = 11, a = Math.floor((x0 - 12) / S), b = Math.ceil((x0 + ext + 12) / S);
    for (let i = a; i <= b; i++) {
      const wx = i * S + hash(i * 9 + 1) * 4, px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm0 - ppm * 0.2, k = hash(i * 17 + 3);
      if (k < 0.5) drawTree(ctx, px, gy - ppm * 0.2, ppm * 1.15, hash(i * 3 + 7) * 0.4 + 0.5);
      else if (k < 0.62) { ctx.fillStyle = '#d6b45c'; ctx.fillRect(px, gy - ppm * 0.55, ppm * 1.1, ppm * 0.55); ctx.strokeStyle = 'rgba(120,90,30,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(px, gy - ppm * 0.55, ppm * 1.1, ppm * 0.55); }
      else if (k < 0.7) { ctx.fillStyle = '#e8eef0'; ctx.fillRect(px, gy - ppm * 1.3, ppm * 2.6, ppm * 0.6); ctx.fillStyle = '#2d6db5'; ctx.font = `800 ${Math.round(ppm * 0.34)}px Rubik, sans-serif`; ctx.textAlign = 'left'; ctx.fillText('ENDURO CUP', px + ppm * 0.12, gy - ppm * 0.86); ctx.fillStyle = '#555'; ctx.fillRect(px + ppm * 0.1, gy - ppm * 0.7, ppm * 0.06, ppm * 0.7); ctx.fillRect(px + ppm * 2.4, gy - ppm * 0.7, ppm * 0.06, ppm * 0.7); }
    }
    // стрічка вздовж траси
    const P = 4, pa = Math.floor(x0 / P), pb = Math.ceil((x0 + ext) / P);
    let prev = null;
    for (let i = pa; i <= pb; i++) {
      const wx = i * P, px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm0 - ppm * 0.08, top = gy - ppm * 0.75;
      ctx.fillStyle = '#dcdcdc'; ctx.fillRect(px - 1.5, top, 3, gy - top);
      if (prev) { ctx.strokeStyle = (i & 1) ? '#e23b30' : '#f4f4f4'; ctx.lineWidth = Math.max(2, ppm * 0.05); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.quadraticCurveTo((prev[0] + px) / 2, (prev[1] + top) / 2 + ppm * 0.08, px, top); ctx.stroke(); }
      prev = [px, top];
    }
  }
  function drawSandDecor(ctx, T, x0, camX, ppm) {
    const w = W.W;
    // декор: камені, кущі, кактуси; знаки перед трамплінами; кілометрові стовпчики
    const a = Math.floor(x0 / 9), bnd = Math.ceil((x0 + w / ppm) / 9);
    for (let i = a; i <= bnd; i++) {
      const r1 = hash(i * 31 + 7);
      if (r1 < 0.34) continue;
      const wx = i * 9 + hash(i * 17 + 3) * 7, px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm, k = hash(i * 13 + 5);
      if (k < 0.45) { ctx.fillStyle = '#7d5a40'; ctx.beginPath(); ctx.ellipse(px, gy, ppm * (0.12 + k * 0.2), ppm * (0.07 + k * 0.1), 0, Math.PI, 0); ctx.fill(); }
      else if (k < 0.8) { ctx.strokeStyle = '#6f6a45'; ctx.lineWidth = 2; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(px, gy); ctx.quadraticCurveTo(px + j * ppm * 0.05, gy - ppm * 0.12, px + j * ppm * 0.1, gy - ppm * (0.2 + (j & 1) * 0.06)); ctx.stroke(); } }
      else { ctx.fillStyle = '#5f7a4a'; ctx.fillRect(px - ppm * 0.04, gy - ppm * 0.55, ppm * 0.08, ppm * 0.55); ctx.fillRect(px - ppm * 0.16, gy - ppm * 0.38, ppm * 0.12, ppm * 0.05); ctx.fillRect(px - ppm * 0.16, gy - ppm * 0.38, ppm * 0.05, ppm * 0.2); ctx.fillRect(px + ppm * 0.04, gy - ppm * 0.3, ppm * 0.12, ppm * 0.05); ctx.fillRect(px + ppm * 0.11, gy - ppm * 0.3, ppm * 0.05, ppm * 0.17); }
    }
    for (const f of T.features) {
      const wx = f.x - 18; if (wx < x0 - 3 || wx > x0 + w / ppm + 3) continue;
      const px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm, sz = ppm * 0.42;
      ctx.fillStyle = '#4b3a2b'; ctx.fillRect(px - 2, gy - sz * 1.9, 4, sz * 1.9);
      ctx.fillStyle = '#e9c35a'; ctx.save(); ctx.translate(px, gy - sz * 2.2); ctx.rotate(Math.PI / 4); ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz); ctx.restore();
      ctx.fillStyle = '#2b2118'; ctx.font = `700 ${Math.round(sz * 0.62)}px Rubik, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(f.kind === 'pit' ? '▽' : f.kind === 'whoops' ? '≈' : f.kind === 'hill' ? '▲' : f.kind === 'bumps' ? '∩∩' : f.kind === 'kicker' ? '◢' : '⌒', px, gy - sz * 2.2 + sz * 0.22);
    }
    const km = Math.floor(x0 / 100), km2 = Math.ceil((x0 + w / ppm) / 100);
    for (let i = km; i <= km2; i++) {
      const wx = i * 100; if (wx < 0) continue; const px = X(wx, 1, camX), gy = W.gY - T.H(wx) * ppm;
      ctx.fillStyle = '#f3e6c8'; ctx.fillRect(px - 1, gy - ppm * 0.45, 3, ppm * 0.45);
      ctx.font = `600 ${Math.round(ppm * 0.17)}px Rubik, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(40,24,12,0.8)'; ctx.fillText(i * 100 >= 1000 ? (i / 10) + ' км' : i * 100 + ' м', px, gy - ppm * 0.52);
    }
  }
  window.World = { drawSand, addMark, endMark, drawMarks, W, resize, drawScene, spawnCars, addPart, updParts, drawParts, drawRain, beam, groundGlow, X };
})();
