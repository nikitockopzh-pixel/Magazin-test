// Малювання мотоциклів, коліс, тюнінгу та райдера.
// Локальні координати: 300 юнітів = 1 м, (0,0) — вісь заднього колеса, y вниз.
(function () {
  const TAU = Math.PI * 2;
  const OUT = '#1b1c22';
  const LW = 5;

  // ---------- кольори
  function hexRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbHex(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(hex, amt) {
    const [r, g, b] = hexRgb(hex);
    if (amt >= 0) return rgbHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
    return rgbHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  }
  function rgba(hex, a) { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    if (s === 0) return [l * 255, l * 255, l * 255];
    const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }

  // ---------- примітиви
  function trace(ctx, pts) {
    const n = pts.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = mid(pts[n - 1], pts[0]);
    ctx.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], m = mid(p, q);
      if (p[2]) { ctx.lineTo(p[0], p[1]); ctx.lineTo(m[0], m[1]); } else ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    ctx.closePath();
  }
  function bbox(pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    return [x0, y0, x1, y1];
  }
  function shape(ctx, pts, fill, o) {
    o = o || {};
    ctx.beginPath(); trace(ctx, pts);
    if (o.grad !== false && typeof fill === 'string') {
      const [, y0, , y1] = bbox(pts);
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, shade(fill, 0.22)); g.addColorStop(0.55, fill); g.addColorStop(1, shade(fill, -0.28));
      ctx.fillStyle = g;
    } else ctx.fillStyle = fill;
    ctx.fill();
    if (o.gloss) {
      ctx.save(); ctx.clip();
      const [x0, y0, x1, y1] = bbox(pts);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(4, (y1 - y0) * 0.09); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0 + (x1 - x0) * 0.18, y0 + (y1 - y0) * 0.3); ctx.lineTo(x0 + (x1 - x0) * 0.62, y0 + (y1 - y0) * 0.2); ctx.stroke();
      ctx.restore();
    }
    if (o.stroke !== false) { ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = o.lw || LW; ctx.stroke(); }
  }
  function tube(ctx, pts, w, fill, o) {
    o = o || {};
    ctx.lineCap = o.cap || 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (o.stroke !== false) { ctx.strokeStyle = OUT; ctx.lineWidth = w + LW * 2; ctx.stroke(); }
    ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
    if (o.hi !== false && w > 8) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = w * 0.25;
      ctx.save(); ctx.translate(0, -w * 0.2); ctx.stroke(); ctx.restore();
    }
  }
  function circle(ctx, x, y, r, fill, o) {
    o = o || {};
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (o.grad !== false && typeof fill === 'string' && fill[0] === '#') {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, shade(fill, 0.35)); g.addColorStop(1, shade(fill, -0.2)); ctx.fillStyle = g;
    } else ctx.fillStyle = fill;
    ctx.fill();
    if (o.stroke !== false) { ctx.strokeStyle = OUT; ctx.lineWidth = o.lw || LW; ctx.stroke(); }
  }

  let carbonPat = null;
  function carbon(ctx) {
    if (!carbonPat) {
      const c = document.createElement('canvas'); c.width = c.height = 12;
      const x = c.getContext('2d');
      x.fillStyle = '#1c1d21'; x.fillRect(0, 0, 12, 12);
      x.fillStyle = '#3a3c44'; x.fillRect(0, 0, 6, 6); x.fillRect(6, 6, 6, 6);
      x.fillStyle = '#2a2c32'; x.fillRect(0, 3, 6, 1); x.fillRect(6, 9, 6, 1);
      carbonPat = c;
    }
    return ctx.createPattern(carbonPat, 'repeat');
  }

  // ---------- колесо
  function drawWheel(ctx, R, ang, style, rim, tire, opt) {
    opt = opt || {};
    const knobby = style === 'knobby' && tire !== 'slick';
    const tireOut = knobby ? R * 0.91 : R;
    const tireIn = style === 'scooter' ? R * 0.6 : style === 'knobby' ? R * 0.64 : style === 'spoke' ? R * 0.8 : R * 0.73;
    // гума
    ctx.beginPath(); ctx.arc(0, 0, tireOut, 0, TAU); ctx.arc(0, 0, tireIn, 0, TAU, true);
    ctx.fillStyle = '#34353b'; ctx.fill('evenodd');
    if (knobby) {
      const n = tire === 'sport' ? 22 : 26, kh = R - tireOut + 2, kw = tire === 'sport' ? R * 0.11 : R * 0.15;
      ctx.fillStyle = '#34353b'; ctx.strokeStyle = OUT; ctx.lineWidth = 3.5;
      for (let i = 0; i < n; i++) {
        const a = ang + i * TAU / n;
        ctx.save(); ctx.rotate(a); ctx.translate(tireOut - 3, 0);
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, -kw / 2, kh + 3, kw, 4) : ctx.rect(0, -kw / 2, kh + 3, kw);
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, tireOut - 1, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0)';
    }
    ctx.beginPath(); ctx.arc(0, 0, tireOut, 0, TAU); ctx.strokeStyle = OUT; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, tireIn, 0, TAU); ctx.stroke();
    // відблиск на боковині
    ctx.strokeStyle = 'rgba(140,142,150,0.55)'; ctx.lineWidth = (tireOut - tireIn) * 0.22;
    ctx.beginPath(); ctx.arc(0, 0, tireIn + (tireOut - tireIn) * 0.42, 2.0, 3.5); ctx.stroke();
    // написи на спортивній гумі (видно обертання)
    if (tire === 'sport' || tire === 'slick') {
      ctx.strokeStyle = tire === 'slick' ? '#ffd400' : '#f2f2f2'; ctx.lineWidth = Math.max(2.5, (tireOut - tireIn) * 0.13);
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(0, 0, tireIn + (tireOut - tireIn) * 0.5, ang + i * Math.PI, ang + i * Math.PI + 0.55); ctx.stroke(); }
    } else {
      ctx.strokeStyle = 'rgba(90,92,100,0.8)'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const a = ang + i * TAU / 6; ctx.beginPath(); ctx.arc(0, 0, tireIn + (tireOut - tireIn) * 0.7, a, a + 0.25); ctx.stroke(); }
    }
    // обід
    ctx.beginPath(); ctx.arc(0, 0, tireIn, 0, TAU); ctx.arc(0, 0, tireIn - R * 0.06, 0, TAU, true);
    ctx.fillStyle = rim; ctx.fill('evenodd'); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke();
    const inner = tireIn - R * 0.06;
    const blur = Math.min(0.85, Math.max(0, (Math.abs(opt.spin || 0) - 20) / 70));
    if (blur > 0) { ctx.beginPath(); ctx.arc(0, 0, inner, 0, TAU); ctx.fillStyle = rgba(rim, 0.22 * blur); ctx.fill(); }
    ctx.globalAlpha = 1 - blur * 0.75;
    if (style === 'knobby' || style === 'smoto' || style === 'moto' || style === 'spoke') {
      ctx.strokeStyle = style === 'spoke' ? '#8d929c' : '#26272c'; ctx.lineWidth = style === 'spoke' ? 2.2 : 2.6;
      const hubR = R * 0.17, n = style === 'spoke' ? 18 : 16;
      for (let i = 0; i < n; i++) {
        const a = ang + i * TAU / n, d = i % 2 ? 0.42 : -0.42;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * hubR, Math.sin(a) * hubR); ctx.lineTo(Math.cos(a + d) * inner, Math.sin(a + d) * inner); ctx.stroke();
      }
    } else {
      const n = style === 'cast' ? 3 : style === 'scooter' ? 5 : 5;
      const w0 = style === 'cast' ? 0.16 : 0.12;
      for (let i = 0; i < n; i++) {
        const a = ang + i * TAU / n;
        for (const off of style === 'cast' ? [-0.2, 0.2] : [0]) {
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - w0) * R * 0.2, Math.sin(a - w0) * R * 0.2);
          ctx.lineTo(Math.cos(a + off - w0 * 0.45) * inner, Math.sin(a + off - w0 * 0.45) * inner);
          ctx.lineTo(Math.cos(a + off + w0 * 0.45) * inner, Math.sin(a + off + w0 * 0.45) * inner);
          ctx.lineTo(Math.cos(a + w0) * R * 0.2, Math.sin(a + w0) * R * 0.2);
          ctx.closePath(); ctx.fillStyle = rim; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    // гальмівний диск (дорожні)
    if (opt.disc) {
      ctx.beginPath(); ctx.arc(0, 0, R * 0.42, 0, TAU); ctx.arc(0, 0, R * 0.3, 0, TAU, true);
      ctx.fillStyle = '#b9bcc4'; ctx.fill('evenodd'); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#5c5f68';
      for (let i = 0; i < 8; i++) { const a = ang * 1 + i * TAU / 8; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.36, Math.sin(a) * R * 0.36, R * 0.025, 0, TAU); ctx.fill(); }
    }
    if (opt.led) {
      ctx.save(); ctx.shadowColor = opt.led; ctx.shadowBlur = 22; ctx.strokeStyle = opt.led; ctx.lineWidth = R * 0.05;
      ctx.beginPath(); ctx.arc(0, 0, tireIn - R * 0.1, 0, TAU); ctx.stroke(); ctx.restore();
    }
    if (opt.hub) {
      circle(ctx, 0, 0, opt.hub, '#d9dbe0', { lw: 3 });
      circle(ctx, 0, 0, opt.hub * 0.35, '#55585f', { lw: 2.5, grad: false });
    }
  }

  // ---------- обробка картинки кросача
  const IMG = { ready: false };
  function prepImage(cb) {
    const im = new Image();
    im.onload = () => {
      const W = im.width, H = im.height;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      let data;
      try { data = x.getImageData(0, 0, W, H); } catch (e) { IMG.fallback = im; IMG.ready = true; cb && cb(); return; }
      const d = data.data, N = W * H;
      const minc = i => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      // 1) прибрати білий фон заливкою від країв
      const bg = new Uint8Array(N), q = [];
      const push = i => { if (!bg[i] && minc(i) > 212) { bg[i] = 1; q.push(i); } };
      for (let xx = 0; xx < W; xx++) { push(xx); push((H - 1) * W + xx); }
      for (let yy = 0; yy < H; yy++) { push(yy * W); push(yy * W + W - 1); }
      while (q.length) {
        const i = q.pop(), px = i % W, py = (i / W) | 0;
        if (px > 0) push(i - 1); if (px < W - 1) push(i + 1); if (py > 0) push(i - W); if (py < H - 1) push(i + W);
      }
      // 2) колеса вирізаємо (малюємо свої, що крутяться), лишаємо маятник, вилку та маточини
      const segD = (px, py, ax, ay, bx, by) => {
        const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
        return Math.hypot(px - ax - vx * t, py - ay - vy * t);
      };
      const paint = new Uint8Array(N), seat = new Uint8Array(N), silencer = new Uint8Array(N);
      const inPoly = (px, py, P) => { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1]; if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins; } return ins; };
      const seatPoly = [[112, 205], [365, 205], [378, 228], [262, 268], [118, 232]];
      const silPoly = [[100, 255], [125, 245], [160, 255], [245, 295], [262, 348], [232, 358], [150, 325], [108, 300], [98, 278]];
      for (let i = 0; i < N; i++) {
        const px = i % W, py = (i / W) | 0;
        if (bg[i]) { d[i * 4 + 3] = 0; continue; }
        const rr = Math.hypot(px - 120, py - 447), rf = Math.hypot(px - 558, py - 447);
        if (rr < 123 && rr > 41 && segD(px, py, 120, 447, 305, 402) > 21) { d[i * 4 + 3] = 0; continue; }
        if (rf < 123 && rf > 29 && segD(px, py, 558, 447, 478, 310) > 23) { d[i * 4 + 3] = 0; continue; }
        const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
        const [h, s, l] = rgbToHsl(r, g, b);
        if ((h < 0.045 || h > 0.95) && s > 0.35 && l > 0.12 && l < 0.93) paint[i] = 1;
        else if (l < 0.42 && s < 0.25 && inPoly(px, py, seatPoly)) seat[i] = 1;
        if (!paint[i] && inPoly(px, py, silPoly)) silencer[i] = 1;
      }
      // м'які краї фону
      for (let i = 0; i < N; i++) {
        if (bg[i] || d[i * 4 + 3] === 0) continue;
        const px = i % W;
        if ((px > 0 && bg[i - 1]) || (px < W - 1 && bg[i + 1]) || bg[i - W] || bg[i + W]) {
          const m = minc(i); if (m > 150) d[i * 4 + 3] = Math.max(0, Math.min(255, (255 - m) * 2.4));
        }
      }
      Object.assign(IMG, { W, H, data, paint, seat, silencer, ready: true });
      const mc = document.createElement('canvas'); mc.width = W; mc.height = H;
      const mx = mc.getContext('2d'), md = mx.createImageData(W, H);
      for (let i = 0; i < N; i++) if (paint[i]) { md.data[i * 4 + 3] = 255; }
      mx.putImageData(md, 0, 0); IMG.mask = mc;
      cb && cb();
    };
    im.src = window.BIKE_IMG;
  }

  function recolorImage(tune) {
    const { W, H, data, paint, seat, silencer } = IMG;
    const out = new ImageData(new Uint8ClampedArray(data.data), W, H);
    const d = out.data;
    const [pr, pg, pb] = hexRgb(tune.eq.paint);
    const [ph, ps, pl] = rgbToHsl(pr, pg, pb);
    const [sr, sg, sb] = hexRgb(tune.eq.seat);
    const keepRed = tune.eq.paint.toLowerCase() === '#e3262b';
    const k = 1 - Math.abs(pl - 0.5) * 1.1;
    const erase = tune.eq.exhaust && tune.eq.exhaust !== 'stock';
    for (let i = 0, N = W * H; i < N; i++) {
      const o = i * 4;
      if (paint[i] && !keepRed) {
        const [, , l] = rgbToHsl(d[o], d[o + 1], d[o + 2]);
        const nl = Math.max(0, Math.min(1, pl + (l - 0.5) * k));
        const [r, g, b] = hslToRgb(ph, ps, nl);
        d[o] = r; d[o + 1] = g; d[o + 2] = b;
      } else if (seat[i]) {
        const l = (d[o] + d[o + 1] + d[o + 2]) / 3 / 70;
        d[o] = sr * l * 0.9 + 8; d[o + 1] = sg * l * 0.9 + 8; d[o + 2] = sb * l * 0.9 + 8;
      }
      if (erase && silencer[i]) d[o + 3] = 0;
    }
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').putImageData(out, 0, 0);
    return c;
  }

  // ---------- тюнінг-деталі (спільні для всіх)
  function drawExhaust(ctx, bike, tune, A, behind) {
    if (!A.can) return;
    const ex = tune.eq.exhaust || 'stock';
    const [p0, p1] = A.can;
    const big = { dirt: 22, pit: 18, moto: 22, scooter: 15, sport: 24, naked: 27, moped: 14, moped2: 14, izh: 19 }[bike.type] || 20;
    if (ex === 'stock') {
      if (bike.sprite) return;
      if (A.header) tube(ctx, A.header, big * 0.42, '#b8bcc6');
      const col = bike.type === 'scooter' ? '#7d828c' : bike.type === 'naked' ? '#2b2c31' : bike.type === 'sport' ? '#c7cbd3' : '#e9eaee';
      tube(ctx, [p0, p1], big * 2, col, { cap: 'butt' });
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      ctx.save(); ctx.translate(p1[0], p1[1]); ctx.rotate(ang);
      shape(ctx, [[-8, -big, 1], [10, -big * 0.7, 1], [10, big * 0.7, 1], [-8, big, 1]], '#6b6f78', { grad: false, lw: 4 });
      ctx.restore();
      return;
    }
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    if (A.header) tube(ctx, A.header, big * 0.45, ex === 'titan' ? '#a06bd6' : '#c9ccd4');
    if (ex === 'straight' || ex === 'titan') {
      const r = big * 0.62;
      ctx.save(); ctx.translate(p0[0], p0[1]); ctx.rotate(ang);
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 18;
      const g = ctx.createLinearGradient(0, 0, len, 0);
      if (ex === 'titan') { g.addColorStop(0, '#d9b45a'); g.addColorStop(0.4, '#5d7dff'); g.addColorStop(0.75, '#a05cff'); g.addColorStop(1, '#3a3fae'); }
      else { g.addColorStop(0, '#e2e4ea'); g.addColorStop(0.7, '#b9bcc6'); g.addColorStop(0.88, '#c58a4a'); g.addColorStop(1, '#4a5bb8'); }
      ctx.beginPath(); ctx.rect(0, -r, len, r * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(4, -r * 0.6, len - 10, r * 0.3);
      ctx.beginPath(); ctx.ellipse(len, 0, r * 0.35, r, 0, 0, TAU); ctx.fillStyle = '#0c0c0f'; ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (ex === 'carbon') {
      const r = big * 1.12;
      ctx.save(); ctx.translate(p0[0], p0[1]); ctx.rotate(ang);
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 6;
      ctx.beginPath(); ctx.moveTo(-6, -r * 0.8); ctx.lineTo(len - 14, -r); ctx.lineTo(len, -r * 0.7); ctx.lineTo(len, r * 0.7); ctx.lineTo(len - 14, r); ctx.lineTo(-6, r * 0.8); ctx.closePath();
      ctx.fillStyle = carbon(ctx); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, -r * 0.65, len - 16, r * 0.3);
      ctx.fillStyle = '#c3c7cf'; ctx.fillRect(len - 16, -r, 8, r * 2); ctx.strokeRect(len - 16, -r, 8, r * 2);
      ctx.beginPath(); ctx.ellipse(len, 0, r * 0.2, r * 0.45, 0, 0, TAU); ctx.fillStyle = '#111'; ctx.fill();
      ctx.restore();
    }
  }

  function drawEngineParts(ctx, bike, tune, A) {
    const eq = tune.eq;
    if (bike.electric) {
      // контролер / батарея
      if (eq.controller === 'c2') {
        ctx.save(); ctx.translate(A.cyl[0] + 20, A.cyl[1] + 55);
        shape(ctx, [[-38, -22, 1], [38, -22, 1], [38, 22, 1], [-38, 22, 1]], '#2d6cff', { lw: 4 });
        ctx.strokeStyle = '#9fc2ff'; ctx.lineWidth = 3; for (let i = -28; i <= 28; i += 9) { ctx.beginPath(); ctx.moveTo(i, -16); ctx.lineTo(i, 16); ctx.stroke(); }
        ctx.restore();
      }
      return;
    }
    const [cx, cy, ca] = A.cyl;
    const big = eq.bore === 'big', port = eq.head;
    if (big || port !== 'stock' || ['pit', 'moto', 'naked'].includes(bike.type)) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ca);
      const w = big ? 62 : 50, h = big ? 64 : 54;
      const col = big ? '#c4312b' : port === 'port2' ? '#e8e9ee' : port === 'port1' ? '#cfd3da' : '#7a7f88';
      shape(ctx, [[-w / 2, -h / 2, 1], [w / 2, -h / 2, 1], [w / 2, h / 2, 1], [-w / 2, h / 2, 1]], col, { lw: 4 });
      ctx.strokeStyle = big ? '#5c1210' : '#3e4249'; ctx.lineWidth = 3;
      for (let y = -h / 2 + 8; y < h / 2 - 4; y += 9) { ctx.beginPath(); ctx.moveTo(-w / 2 - 6, y); ctx.lineTo(w / 2 + 6, y); ctx.stroke(); }
      if (port !== 'stock') {
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 3, 6, h - 6);
        if (port === 'port2') { ctx.fillStyle = '#d9b45a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * w * 0.32, -h / 2 + 6, 4.5, 0, TAU); ctx.fill(); ctx.stroke(); } }
      }
      ctx.restore();
    }
    if (eq.intake && eq.intake !== 'stock' && A.filter) {
      ctx.save(); ctx.translate(A.filter[0], A.filter[1]);
      const race = eq.intake === 'pod2';
      const g = ctx.createLinearGradient(0, -24, 0, 24);
      g.addColorStop(0, race ? '#7a5cff' : '#ff3b3b'); g.addColorStop(1, race ? '#2e1d8a' : '#8a0f0f');
      ctx.beginPath(); ctx.moveTo(10, -14); ctx.lineTo(-48, -26); ctx.quadraticCurveTo(-60, 0, -48, 26); ctx.lineTo(10, 14); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
      for (let x = -42; x < 6; x += 7) { ctx.beginPath(); ctx.moveTo(x, -22 + (x + 48) * 0.15); ctx.lineTo(x, 22 - (x + 48) * 0.15); ctx.stroke(); }
      circle(ctx, -50, 0, 9, race ? '#d9dbe0' : '#1d1d22', { lw: 3 });
      shape(ctx, [[8, -16, 1], [22, -14, 1], [22, 14, 1], [8, 16, 1]], '#c9ccd4', { lw: 3.5 });
      ctx.restore();
    }
    if (eq.ecu === 'tune') {
      ctx.save(); ctx.translate(cx - 40, cy - 30);
      shape(ctx, [[-14, -10, 1], [14, -10, 1], [14, 10, 1], [-14, 10, 1]], '#1f2a1f', { lw: 3, grad: false });
      ctx.fillStyle = '#39ff14'; ctx.fillRect(4, -5, 6, 4);
      ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 2; for (let x = -10; x < 2; x += 4) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, -15); ctx.stroke(); }
      ctx.restore();
    }
    // кришка зчеплення
    if (eq.clutch && eq.clutch !== 'stock') {
      const ex = A.cyl[0] + 22, ey = A.cyl[1] + 60;
      const c = eq.clutch === 'race' ? '#e3262b' : '#1f6bff';
      circle(ctx, ex, ey, 26, c, { lw: 4 });
      ctx.fillStyle = '#e8e8ee'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 18, ey + Math.sin(a) * 18, 3, 0, TAU); ctx.fill(); }
    }
    if (eq.flywheel && eq.flywheel !== 'stock') {
      const ex = A.cyl[0] - 30, ey = A.cyl[1] + 70;
      circle(ctx, ex, ey, 17, eq.flywheel === 'heavy' ? '#ff8a00' : '#d9dbe0', { lw: 3.5 });
      if (eq.flywheel === 'light') { ctx.fillStyle = '#333'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 9, ey + Math.sin(a) * 9, 2.6, 0, TAU); ctx.fill(); } }
    }
  }

  function drawSprocket(ctx, tune, hub) {
    const sp = tune.eq.sprocket;
    if (!sp || sp === 'stock') return;
    const r = hub + (sp === 'p6' ? 14 : 8), col = sp === 'p6' ? '#ff6a00' : '#d9b45a';
    ctx.beginPath();
    const n = sp === 'p6' ? 26 : 22;
    for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r : r - 6; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.14, 0, TAU); ctx.fill(); }
    circle(ctx, 0, 0, hub * 0.55, '#d9dbe0', { lw: 3 });
    circle(ctx, 0, 0, hub * 0.2, '#55585f', { lw: 2, grad: false });
  }

  // наклейки малюються в прямокутнику A.sticker, потім обрізаються по фарбі
  function drawStickers(ctx, tune, A, paintCol) {
    const st = tune.eq.stickers || 'none';
    const [sx, sy, sw, sh, sa] = A.sticker;
    ctx.save(); ctx.translate(sx + sw / 2, sy + sh / 2); ctx.rotate(sa || 0);
    const light = rgbToHsl(...hexRgb(paintCol))[2] > 0.6;
    const ink = light ? '#15161b' : '#ffffff';
    if (st === 'flames') {
      for (let k = 0; k < 2; k++) {
        ctx.beginPath(); ctx.moveTo(sw * 0.55, -sh * 0.4);
        for (let i = 0; i < 5; i++) {
          const x = sw * 0.45 - i * sw * 0.22, y = -sh * 0.42 + i * sh * 0.2;
          ctx.quadraticCurveTo(x - sw * 0.1, y - sh * 0.3, x - sw * 0.25, y - sh * 0.05);
          ctx.quadraticCurveTo(x - sw * 0.1, y + sh * 0.05, x - sw * 0.12, y + sh * 0.12);
        }
        ctx.lineTo(sw * 0.55, sh * 0.5); ctx.closePath();
        ctx.fillStyle = k ? '#ffd400' : '#ff5a00';
        if (k) { ctx.save(); ctx.scale(0.78, 0.7); ctx.translate(sw * 0.12, sh * 0.15); }
        ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        if (k) ctx.restore();
      }
    } else if (st === 'stripes') {
      ctx.fillStyle = ink;
      for (const o of [-0.2, 0.12]) { ctx.beginPath(); ctx.moveTo(-sw, sh * o); ctx.lineTo(sw, sh * o - sh * 0.1); ctx.lineTo(sw, sh * o + sh * 0.12); ctx.lineTo(-sw, sh * o + sh * 0.2); ctx.fill(); }
      ctx.fillStyle = '#ff2bd6'; ctx.beginPath(); ctx.moveTo(-sw, sh * 0.42); ctx.lineTo(sw, sh * 0.32); ctx.lineTo(sw, sh * 0.38); ctx.lineTo(-sw, sh * 0.48); ctx.fill();
    } else if (st === 'checker') {
      const c = sh / 4;
      for (let y = 0; y < 3; y++) for (let x = 0; x < Math.ceil(sw / c) + 2; x++) {
        ctx.fillStyle = (x + y) % 2 ? ink : (light ? '#ffffff' : '#111');
        ctx.fillRect(-sw / 2 + x * c - c, -c * 1.5 + y * c, c, c);
      }
    } else if (st === 'skull') {
      ctx.fillStyle = ink; ctx.strokeStyle = light ? '#fff' : '#111'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -sh * 0.08, sh * 0.38, sh * 0.34, 0, 0, TAU); ctx.fill();
      ctx.fillRect(-sh * 0.2, sh * 0.1, sh * 0.4, sh * 0.25);
      ctx.fillStyle = light ? '#fff' : '#111';
      ctx.beginPath(); ctx.arc(-sh * 0.14, -sh * 0.1, sh * 0.1, 0, TAU); ctx.arc(sh * 0.14, -sh * 0.1, sh * 0.1, 0, TAU); ctx.fill();
      for (let i = -1; i <= 1; i++) ctx.fillRect(i * sh * 0.12 - 2, sh * 0.15, 4, sh * 0.2);
      ctx.strokeStyle = ink; ctx.lineWidth = sh * 0.09; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-sh * 0.7, -sh * 0.35); ctx.lineTo(sh * 0.7, sh * 0.4); ctx.moveTo(sh * 0.7, -sh * 0.35); ctx.lineTo(-sh * 0.7, sh * 0.4); ctx.stroke();
    } else if (st === 'sponsor') {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `italic 900 ${sh * 0.42}px "Russo One", Impact, sans-serif`;
      ctx.fillStyle = ink; ctx.fillText('NIGHT RACE', 0, -sh * 0.16);
      ctx.font = `900 ${sh * 0.26}px "Russo One", Impact, sans-serif`;
      ctx.fillStyle = '#00e5ff'; ctx.fillText('ZAPAL · OIL · 77', 0, sh * 0.26);
    } else if (st === 'lightning') {
      ctx.fillStyle = '#ffe600'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
      for (const o of [-0.25, 0.22]) {
        ctx.save(); ctx.translate(sw * o, 0);
        ctx.beginPath(); ctx.moveTo(-sh * 0.1, -sh * 0.5); ctx.lineTo(sh * 0.25, -sh * 0.5); ctx.lineTo(sh * 0.05, -sh * 0.05); ctx.lineTo(sh * 0.3, -sh * 0.05); ctx.lineTo(-sh * 0.2, sh * 0.55); ctx.lineTo(0, sh * 0.08); ctx.lineTo(-sh * 0.25, sh * 0.08); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
    } else if (st === 'text') {
      const t = (tune.text || 'NIGHT').slice(0, 14);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let fs = sh * 0.6; ctx.font = `italic 900 ${fs}px "Russo One", Impact, sans-serif`;
      const w = ctx.measureText(t).width; if (w > sw * 1.1) { fs *= sw * 1.1 / w; ctx.font = `italic 900 ${fs}px "Russo One", Impact, sans-serif`; }
      ctx.lineWidth = fs * 0.14; ctx.strokeStyle = light ? '#fff' : '#111'; ctx.strokeText(t, 0, 0);
      ctx.fillStyle = ink; ctx.fillText(t, 0, 0);
    }
    ctx.restore();
  }

  function drawPlate(ctx, tune, A) {
    if (tune.eq.plate !== 'num' || !A.plate) return;
    const [x, y] = A.plate;
    ctx.save(); ctx.translate(x, y);
    shape(ctx, [[-30, -26], [30, -26], [34, 22], [-34, 22]], '#f6f6f2', { lw: 4, grad: false });
    ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const t = String(tune.num || '77').slice(0, 3);
    ctx.font = `900 ${t.length > 2 ? 26 : 34}px "Russo One", Impact, sans-serif`; ctx.fillText(t, 0, 0);
    ctx.restore();
  }

  function drawWeightParts(ctx, tune, A) {
    if (tune.eq.weight === 'carbon') {
      ctx.save(); ctx.translate(A.cyl[0] - 10, A.cyl[1] + 95);
      shape(ctx, [[-50, -8], [55, -12], [50, 10], [-45, 12]], carbon(ctx), { lw: 4, grad: false });
      ctx.restore();
    } else if (tune.eq.weight === 'light') {
      ctx.fillStyle = '#7fd4ff'; ctx.strokeStyle = OUT; ctx.lineWidth = 2;
      const [sx, sy, sw, sh] = A.sticker;
      for (const p of [[sx + 10, sy + sh - 6], [sx + sw - 12, sy + 8], [sx + sw * 0.5, sy + sh + 4]]) { ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
  }

  function ledColor(tune) {
    const n = window.GameData.PARTS.neon.items.find(i => i.id === tune.eq.neon);
    return n && n.c ? n.c : null;
  }
  function ledLine(ctx, c, pts, w) {
    ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 25; ctx.strokeStyle = c; ctx.lineWidth = w || 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = (w || 7) * 0.3; ctx.shadowBlur = 0; ctx.stroke();
    ctx.restore();
  }
  // LED у вибраних місцях (статичні частини; колеса — у drawWheel)
  function drawNeonStrip(ctx, tune, A, bike) {
    const c = ledColor(tune); if (!c) return;
    const L = tune.led || { under: true }, wb = bike.wb / (bike.scale || 1);
    const [x0, x1, y] = A.glow;
    if (L.under) ledLine(ctx, c, [[x0 + 60, y + 10], [x1 - 90, y + 10]]);
    if (L.frame) { const [sx, sy, sw, sh, sa] = A.sticker; ctx.save(); ctx.translate(sx + sw / 2, sy + sh / 2); ctx.rotate(sa || 0); ledLine(ctx, c, [[-sw / 2, sh / 2 + 6], [sw / 2, sh / 2 + 6]], 6); ctx.restore(); }
    if (L.tail) ledLine(ctx, c, [[-0.24 * wb, -0.515 * wb], [-0.02 * wb, -0.485 * wb]], 6);
    if (L.fork) ledLine(ctx, c, [[A.light[0] - 0.02 * wb, A.light[1] + 0.09 * wb], [wb * 0.955, -0.1 * wb]], 6);
  }

  function drawLightLens(ctx, tune, A, bike) {
    const it = window.GameData.PARTS.light.items.find(i => i.id === tune.eq.light) || { c: '#fff6d8' };
    const [x, y] = A.light;
    ctx.save(); ctx.translate(x, y);
    ctx.shadowColor = it.c; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.ellipse(0, 0, bike.type === 'naked' ? 16 : 11, bike.type === 'naked' ? 20 : 14, 0, 0, TAU);
    ctx.fillStyle = it.c; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = OUT; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.restore();
  }

  // ---------- кузови процедурних мотоциклів
  // повертають масив контурів фарби (для наклейок)
  function bodyDirtStyle(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const sm = bike.type === 'moto';
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    // маятник і амортизатор
    tube(ctx, [[0, 0], [176, -44]], 32, shade(F, -0.05));
    tube(ctx, [[150, -150], [92, -62]], 12, '#ffcc00', { hi: false });
    ctx.strokeStyle = '#8a6a00'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const t = 0.15 + i * 0.13; const x = 150 - 58 * t, y = -150 + 88 * t; ctx.beginPath(); ctx.moveTo(x - 9, y - 4); ctx.lineTo(x + 9, y + 4); ctx.stroke(); }
    // рама
    tube(ctx, [[326, -196], [292, -118], [278, -58]], 20, F);
    tube(ctx, [[322, -192], [182, -146], [10, -196]], 18, F);
    // двигун
    shape(ctx, [[182, -120], [286, -122], [298, -40], [252, -10], [186, -22], [170, -68]], '#5b5f68');
    circle(ctx, 228, -62, 30, '#dadce2');
    circle(ctx, 172, -46, 24, '#e6e7eb');
    // заднє крило
    add([[-112, -240, 1], [0, -224], [118, -216], [134, -186], [20, -201], [-96, -226]]);
    // бокова панель + бак
    add([[-18, -232], [130, -219], [250, -217], [320, -185], [338, -160], [306, -92], [276, -86], [226, -140], [170, -146], [132, -96], [76, -146], [-14, -206]], true);
    // сидіння
    shape(ctx, [[-6, -238], [130, -232], [242, -236], [256, -222], [146, -186], [120, -196], [4, -218]], S, { gloss: true });
    // вилка
    tube(ctx, [[286, -300], [365, -128]], 18, '#e9eaee');
    tube(ctx, [[360, -140], [439, 0]], 28, sm ? '#d9b45a' : P);
    // номерний щит
    add([[288, -310, 1], [328, -306], [362, -222, 1], [342, -214], [306, -252]]);
    // кермо
    tube(ctx, [[300, -296], [262, -300], [242, -306]], 10, '#2a2b30', { hi: false });
    tube(ctx, [[256, -305], [226, -307]], 18, '#1d1d22', { hi: false });
    // переднє крило
    if (sm) add([[356, -128], [439, -126], [520, -108], [540, -90], [440, -110], [366, -112]]);
    else add([[348, -207], [440, -219], [525, -202], [544, -160, 1], [510, -185], [440, -192], [355, -185]]);
    // маточина
    circle(ctx, 0, 0, 34, '#d9dbe0', { lw: 4 }); circle(ctx, 0, 0, 10, '#55585f', { lw: 3 });
    circle(ctx, 439, 0, 24, '#d9dbe0', { lw: 4 }); circle(ctx, 439, 0, 8, '#55585f', { lw: 3 });
    return paintP;
  }

  function bodyScooter(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    // варіатор / двигун
    shape(ctx, [[-22, -26], [150, -62], [178, -34], [152, 6], [-12, 22]], '#8a8f98');
    circle(ctx, 132, -30, 24, '#b9bdc6');
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2.5; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(132, -30); ctx.lineTo(132 + Math.cos(a) * 20, -30 + Math.sin(a) * 20); ctx.stroke(); }
    // амортизатор
    tube(ctx, [[-30, -150], [-6, -16]], 12, '#ff3b30', { hi: false });
    // задня частина
    add([[-84, -150], [-62, -206], [60, -216], [176, -202], [204, -160], [192, -100], [140, -80], [40, -76], [-42, -96]], true);
    // підніжка
    shape(ctx, [[146, -78, 1], [262, -66, 1], [268, -42, 1], [146, -46, 1]], '#3a3c44');
    // сидіння
    shape(ctx, [[-58, -204], [-40, -238], [64, -246], [172, -232], [186, -206], [60, -212]], S, { gloss: true });
    // фара/вилка
    tube(ctx, [[318, -210], [372, 0]], 14, F);
    // передній щит
    add([[232, -52], [268, -62], [312, -150], [332, -258], [304, -292], [262, -252], [252, -160], [222, -92]], true);
    // кермо
    add([[238, -296], [306, -316], [326, -288], [290, -268], [246, -276]]);
    tube(ctx, [[256, -306], [226, -314]], 16, '#1d1d22', { hi: false });
    // переднє крило
    add([[322, -74], [372, -88], [420, -72], [432, -54], [372, -70], [326, -58]]);
    // задній ліхтар
    shape(ctx, [[-90, -160], [-72, -168], [-70, -140], [-88, -136]], '#ff2a2a', { lw: 3 });
    circle(ctx, 372, 0, 16, '#d9dbe0', { lw: 3 });
    return paintP;
  }

  function bodyEmoto(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    tube(ctx, [[0, 0], [150, -58]], 26, F);
    tube(ctx, [[140, -156], [64, -60]], 12, '#ff3b30', { hi: false });
    // ремінь
    ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(168, -88); ctx.moveTo(0, 24); ctx.lineTo(168, -32); ctx.stroke();
    // рама
    tube(ctx, [[322, -256], [150, -150], [146, -60]], 20, F);
    tube(ctx, [[322, -250], [262, -96], [156, -62]], 16, F);
    // батарея
    const v72 = tune.eq.battery === 'b72';
    shape(ctx, [[150, -214], [300, -232], [276, -104], [162, -96]], '#272a31');
    ctx.save(); ctx.shadowColor = v72 ? '#ffd400' : '#00e5ff'; ctx.shadowBlur = 16;
    tube(ctx, [[170, -170], [280, -180]], 7, v72 ? '#ffd400' : '#00e5ff', { stroke: false, hi: false });
    ctx.restore();
    if (v72) { ctx.fillStyle = '#ffd400'; ctx.font = '900 26px "Russo One", Impact, sans-serif'; ctx.fillText('72V', 196, -122); }
    // мотор
    circle(ctx, 168, -60, 32, '#8a8f98'); circle(ctx, 168, -60, 12, '#3a3c44');
    // заднє крило, панель, сидіння
    add([[-104, -214], [-8, -232], [62, -226], [40, -208], [-92, -204]]);
    add([[40, -226], [182, -228], [162, -172], [62, -180]], true);
    shape(ctx, [[18, -236], [222, -248], [228, -226], [30, -216]], S, { gloss: true });
    // вилка
    tube(ctx, [[306, -306], [352, -128]], 18, '#2a2b30');
    tube(ctx, [[348, -140], [381, 0]], 24, '#d9b45a');
    add([[240, -246], [332, -268], [326, -192], [262, -150], [230, -192]], true);
    add([[340, -122], [381, -132], [440, -116], [452, -100], [381, -114], [342, -104]]);
    tube(ctx, [[306, -306], [268, -312], [250, -318]], 9, '#2a2b30', { hi: false });
    tube(ctx, [[262, -316], [234, -320]], 16, '#1d1d22', { hi: false });
    circle(ctx, 0, 0, 26, '#d9dbe0', { lw: 4 }); circle(ctx, 381, 0, 20, '#d9dbe0', { lw: 4 });
    return paintP;
  }

  function bodySport(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    tube(ctx, [[0, 0], [188, -72]], 30, F);
    tube(ctx, [[40, -10], [150, -60]], 8, shade(F, 0.2), { hi: false });
    shape(ctx, [[170, -122], [300, -112], [322, -40], [222, -18], [168, -52]], '#3a3d45');
    tube(ctx, [[372, -262], [192, -172]], 26, F);
    add([[-56, -300, 1], [12, -284], [120, -262], [138, -234], [62, -226], [-8, -244], [-46, -282]], true);
    shape(ctx, [[94, -270], [186, -264], [202, -250], [108, -248]], S, { gloss: true });
    add([[180, -270], [252, -306], [332, -300], [356, -264], [320, -234], [198, -234]], true);
    // вітрове скло
    ctx.save(); ctx.globalAlpha = 0.75; shape(ctx, [[356, -266], [398, -322], [424, -312], [414, -286]], '#3b4a63', { lw: 4 }); ctx.restore();
    tube(ctx, [[390, -258], [420, 0]], 22, '#d9b45a');
    add([[198, -236], [322, -236], [362, -266], [418, -300], [462, -262], [488, -208], [470, -186], [440, -160], [384, -110], [330, -62], [262, -46], [204, -70], [230, -140], [192, -200]], true);
    shape(ctx, [[228, -52], [330, -62], [300, -18], [232, -14]], shade(F, -0.1));
    tube(ctx, [[350, -276], [316, -282], [300, -286]], 10, '#2a2b30', { hi: false });
    tube(ctx, [[312, -284], [290, -288]], 16, '#1d1d22', { hi: false });
    add([[370, -104], [420, -114], [470, -100], [482, -84], [420, -98], [376, -90]]);
    circle(ctx, 0, 0, 24, '#d9dbe0', { lw: 4 }); circle(ctx, 420, 0, 18, '#d9dbe0', { lw: 4 });
    return paintP;
  }

  function bodyNaked(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    tube(ctx, [[0, 0], [190, -62]], 34, F);
    // двигун V2
    shape(ctx, [[166, -150], [330, -164], [346, -60], [262, -18], [176, -40]], '#2c2e35');
    ctx.save(); ctx.translate(300, -170); ctx.rotate(-0.5);
    shape(ctx, [[-28, -40, 1], [28, -40, 1], [28, 36, 1], [-28, 36, 1]], '#3c3f48', { lw: 4 });
    ctx.restore();
    circle(ctx, 248, -76, 34, '#585c66');
    // гратчаста рама
    ctx.strokeStyle = F; ctx.lineWidth = 9; ctx.lineCap = 'round';
    tube(ctx, [[372, -278], [180, -160]], 12, F, { hi: false });
    tube(ctx, [[372, -278], [262, -110], [180, -80]], 12, F, { hi: false });
    ctx.strokeStyle = F; ctx.lineWidth = 8;
    const A = [[372, -278], [180, -160]], B = [[372, -278], [262, -110]];
    for (let i = 1; i < 6; i++) {
      const t = i / 6, u = (i + 0.5) / 6;
      ctx.beginPath(); ctx.moveTo(A[0][0] + (A[1][0] - A[0][0]) * t, A[0][1] + (A[1][1] - A[0][1]) * t);
      ctx.lineTo(B[0][0] + (B[1][0] - B[0][0]) * u, B[0][1] + (B[1][1] - B[0][1]) * u); ctx.stroke();
    }
    add([[-44, -302, 1], [72, -276], [124, -252], [40, -246], [-32, -280]]);
    shape(ctx, [[58, -272], [188, -264], [198, -250], [70, -252]], S, { gloss: true });
    add([[168, -262], [240, -312], [344, -306], [378, -270], [344, -220], [220, -212]], true);
    add([[330, -232], [384, -252], [392, -178], [342, -150]]);
    tube(ctx, [[382, -282], [404, -130]], 22, '#2a2b30');
    tube(ctx, [[402, -140], [435, 0]], 26, '#d9b45a');
    tube(ctx, [[368, -300], [330, -318], [306, -330]], 10, '#2a2b30', { hi: false });
    tube(ctx, [[318, -326], [292, -334]], 17, '#1d1d22', { hi: false });
    circle(ctx, 418, -252, 30, '#1d1d22', { lw: 4 });
    add([[392, -104], [435, -114], [484, -98], [494, -84], [435, -98], [396, -90]]);
    circle(ctx, 0, 0, 26, '#d9dbe0', { lw: 4 }); circle(ctx, 435, 0, 18, '#d9dbe0', { lw: 4 });
    return paintP;
  }


  // ---------- класичні мопеди та ІЖ: ребриста головка циліндра, хром
  const CHROME = '#d6d9e0';
  function finCyl(ctx, cx, cy, ang, w, h, col, head) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    shape(ctx, [[-w / 2, -h / 2, 1], [w / 2, -h / 2, 1], [w / 2, h / 2, 1], [-w / 2, h / 2, 1]], col, { lw: 4 });
    ctx.strokeStyle = shade(col, -0.45); ctx.lineWidth = 3;
    for (let y = -h / 2 + 7; y < h / 2 - 3; y += 8) { ctx.beginPath(); ctx.moveTo(-w / 2 - 7, y); ctx.lineTo(w / 2 + 7, y); ctx.stroke(); }
    if (head) shape(ctx, [[-w / 2 - 4, -h / 2 - 16, 1], [w / 2 + 4, -h / 2 - 16, 1], [w / 2 + 2, -h / 2 + 2, 1], [-w / 2 - 2, -h / 2 + 2, 1]], head, { lw: 4 });
    ctx.restore();
  }
  function engHeadCol(tune) { const e = tune.eq.engine || ''; return /^dt/.test(e) ? '#d0262b' : /^zs/.test(e) ? '#2a2b30' : /^yx/.test(e) ? '#e8e9ee' : '#b9bdc6'; }
  function mopedEngine(ctx, tune) {
    const e = tune.eq.engine || '', big = /^(yx|zs|dt)/.test(e);
    tube(ctx, [[0, 0], [134, -56]], 22, '#2a2b30');
    shape(ctx, [[-8, -30], [150, -84], [158, -66], [-2, -14]], '#26272c', { lw: 4 });
    shape(ctx, [[126, -98], [204, -104], [240, -84], [252, -40], [230, -6], [160, -2], [120, -40]], '#a4a9b2', { gloss: true });
    finCyl(ctx, big ? 268 : 262, -54, 1.45, big ? 56 : 48, big ? 62 : 52, '#b8bcc5', engHeadCol(tune));
    circle(ctx, 178, -52, 30, '#cfd2d9'); circle(ctx, 178, -52, 10, '#6b6f78', { lw: 3 });
    tube(ctx, [[150, -44], [130, -10]], 7, '#2a2b30', { hi: false });
    if (big) { ctx.fillStyle = '#fff'; ctx.font = '900 13px "Russo One", Impact, sans-serif'; ctx.fillText(/^dt/.test(e) ? 'DAYTONA' : /^zs/.test(e) ? 'ZS' : 'YX', 150, -26); }
  }
  function hubs(ctx, wb, r1, r2) {
    circle(ctx, 0, 0, r1, '#cfd2d9', { lw: 4 }); circle(ctx, 0, 0, r1 * 0.32, '#55585f', { lw: 3 });
    circle(ctx, wb, 0, r2, '#cfd2d9', { lw: 4 }); circle(ctx, wb, 0, r2 * 0.32, '#55585f', { lw: 3 });
  }
  function roundLight(ctx, x, y, r) {
    circle(ctx, x, y, r, CHROME, { lw: 4 });
    circle(ctx, x + 3, y, r * 0.74, '#fff3c8', { lw: 3 });
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.25, r * 0.22, 0, TAU); ctx.fill();
  }
  function bodyMoped(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat, cross = tune.eq.kit === 'cross', wb = bike.wb, alpha = bike.type === 'moped';
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    mopedEngine(ctx, tune);
    // рама-хребет
    tube(ctx, [[250, -236], [190, -160], [140, -116]], 18, F);
    tube(ctx, [[160, -150], [60, -196], [-40, -200]], 12, F, { hi: false });
    tube(ctx, [[60, -196], [10, -148]], 10, F, { hi: false });
    if (alpha) {
      // пластиковий «бак»-тунель і боковини
      add([[146, -194], [196, -224], [258, -240], [284, -216], [252, -172], [204, -146], [150, -132]], true);
      add([[30, -202], [150, -200], [162, -144], [112, -124], [50, -150]]);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(170, -196); ctx.lineTo(250, -224); ctx.stroke();
    } else {
      // класичний бак-крапля + хромована вставка
      add([[146, -214], [178, -240], [254, -248], [286, -228], [272, -200], [182, -192]], true);
      shape(ctx, [[196, -232], [250, -236], [256, -214], [200, -210]], CHROME, { lw: 3 });
      shape(ctx, [[40, -200], [132, -196], [140, -150], [62, -148]], shade(P, -0.35), { lw: 4 });
    }
    // сидіння
    if (cross) shape(ctx, [[-20, -222], [20, -232], [190, -236], [214, -224], [180, -210], [0, -210]], S, { gloss: true });
    else shape(ctx, [[-42, -208], [0, -224], [150, -224], [178, -212], [150, -198], [-20, -196]], S, { gloss: true });
    // заднє крило
    if (cross) add([[-118, -240, 1], [-10, -226], [70, -220], [78, -204], [-10, -210], [-108, -228]]);
    else if (alpha) add([[-114, -118], [-106, -150], [-44, -178], [30, -188], [40, -172], [-34, -162], [-94, -126]]);
    else shape(ctx, [[-114, -118], [-106, -150], [-44, -178], [30, -188], [40, -172], [-34, -162], [-94, -126]], CHROME);
    shape(ctx, cross ? [[-118, -240], [-104, -246], [-100, -230], [-114, -226]] : [[-116, -140], [-100, -146], [-98, -126], [-114, -122]], '#ff2a2a', { lw: 3 });
    // вилка
    const fk = 0.454, fc = 0.891, H = [wb - fk * wb * 0.74, -fc * wb * 0.74];
    tube(ctx, [H, [wb - fk * 124, -fc * 124]], 14, CHROME);
    tube(ctx, [[wb - fk * 130, -fc * 130], [wb, 0]], 22, cross ? '#d9b45a' : '#b9bdc6');
    // кермо, фара
    if (cross) {
      add([[H[0] + 10, H[1] - 6, 1], [H[0] + 52, H[1] + 2], [H[0] + 70, H[1] + 70, 1], [H[0] + 48, H[1] + 76], [H[0] + 22, H[1] + 34]]);
      tube(ctx, [[H[0] + 4, H[1] - 6], [H[0] - 26, H[1] - 54], [H[0] - 46, H[1] - 58]], 11, '#2a2b30', { hi: false });
    } else {
      tube(ctx, [[H[0] + 2, H[1] - 6], [H[0] - 18, H[1] - 46], [H[0] - 40, H[1] - 52]], 10, CHROME, { hi: false });
      roundLight(ctx, H[0] + 40, H[1] - 4, 26);
      circle(ctx, H[0] + 6, H[1] - 24, 13, '#1d1d22', { lw: 3 });
    }
    tube(ctx, [[H[0] - 30, H[1] - 54], [H[0] - 56, H[1] - 56]], 16, '#1d1d22', { hi: false });
    // переднє крило
    if (cross) add([[H[0] + 46, H[1] + 64], [wb + 10, H[1] + 50], [wb + 96, H[1] + 70], [wb + 112, H[1] + 104, 1], [wb + 80, H[1] + 86], [wb + 10, H[1] + 78], [H[0] + 52, H[1] + 84]]);
    else if (alpha) add([[wb - 64, -70], [wb - 34, -98], [wb, -104], [wb + 48, -96], [wb + 78, -70], [wb + 68, -64], [wb + 28, -84], [wb - 30, -84]]);
    else shape(ctx, [[wb - 64, -70], [wb - 34, -98], [wb, -104], [wb + 48, -96], [wb + 78, -70], [wb + 68, -64], [wb + 28, -84], [wb - 30, -84]], CHROME);
    hubs(ctx, wb, 32, 28);
    return paintP;
  }
  function bodyIzh(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat, cross = tune.eq.kit === 'cross', wb = bike.wb;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    tube(ctx, [[0, 0], [155, -64]], 24, '#2a2b30');
    shape(ctx, [[-8, -34], [168, -96], [176, -78], [-2, -16]], '#26272c', { lw: 4 });
    // рама-колиска
    tube(ctx, [[286, -276], [304, -150], [286, -40], [170, -30]], 16, '#2a2b30', { hi: false });
    tube(ctx, [[286, -270], [180, -236], [20, -222]], 14, '#2a2b30', { hi: false });
    tube(ctx, [[70, -224], [13, -172]], 11, '#2a2b30', { hi: false });
    // двигун: картер + ребристий циліндр (паралельна «двійка» — збоку видно один)
    shape(ctx, [[146, -132], [256, -142], [298, -100], [292, -40], [246, -14], [168, -18], [136, -62]], '#aeb3bb', { gloss: true });
    circle(ctx, 190, -70, 34, '#c8ccd4'); circle(ctx, 190, -70, 12, '#6b6f78', { lw: 3 });
    const e = tune.eq.engine || 'j5';
    finCyl(ctx, 246, -170, 0.32, 66, 64, '#b8bcc5', e === 'j5s' ? '#d0262b' : '#9aa0aa');
    if (e !== 'p5') { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(220, -206, 6, 60); }
    // бак з хромованими накладками
    add([[160, -252], [200, -280], [292, -288], [320, -266], [304, -232], [200, -226], [166, -236]], true);
    shape(ctx, [[210, -270], [270, -274], [278, -246], [214, -242]], CHROME, { lw: 3 });
    ctx.strokeStyle = '#3a3c44'; ctx.lineWidth = 2; for (let x = 222; x < 270; x += 9) { ctx.beginPath(); ctx.moveTo(x, -268); ctx.lineTo(x + 2, -248); ctx.stroke(); }
    // сидіння
    if (cross) shape(ctx, [[-30, -240], [20, -252], [200, -258], [220, -244], [180, -232], [0, -228]], S, { gloss: true });
    else shape(ctx, [[-34, -234], [20, -250], [170, -252], [188, -236], [150, -222], [0, -220]], S, { gloss: true });
    if (cross) {
      add([[-126, -256, 1], [-10, -244], [80, -236], [90, -218], [-10, -228], [-116, -244]]);
      add([[30, -222], [150, -224], [140, -170], [60, -176]]);
      shape(ctx, [[-126, -256], [-112, -262], [-108, -246], [-122, -242]], '#ff2a2a', { lw: 3 });
    } else {
      // глибоке заднє крило + бічний ящик
      add([[-130, -96], [-124, -160], [-62, -204], [30, -216], [36, -198], [-40, -186], [-106, -140], [-110, -94]]);
      add([[38, -212], [148, -216], [160, -152], [120, -136], [50, -140], [32, -172]], true);
      circle(ctx, 96, -176, 14, CHROME, { lw: 3 });
      shape(ctx, [[-134, -150], [-116, -158], [-112, -134], [-130, -128]], '#ff2a2a', { lw: 3 });
    }
    // вилка з кожухами
    const fk = 0.454, fc = 0.891, H = [wb - fk * wb * 0.74, -fc * wb * 0.74], up = wb * 0.74 * 0.55;
    tube(ctx, [H, [wb - fk * up, -fc * up]], 16, CHROME);
    tube(ctx, [H, [wb - fk * (up + 60), -fc * (up + 60)]], 26, cross ? '#2a2b30' : P);
    tube(ctx, [[wb - fk * (up + 6), -fc * (up + 6)], [wb, 0]], 22, cross ? '#d9b45a' : '#b9bdc6');
    if (cross) {
      add([[H[0] + 14, H[1] - 4, 1], [H[0] + 58, H[1] + 4], [H[0] + 76, H[1] + 78, 1], [H[0] + 52, H[1] + 84], [H[0] + 26, H[1] + 38]]);
      tube(ctx, [[H[0] + 4, H[1] - 6], [H[0] - 26, H[1] - 60], [H[0] - 50, H[1] - 64]], 11, '#2a2b30', { hi: false });
      add([[H[0] + 52, H[1] + 74], [wb + 10, H[1] + 60], [wb + 106, H[1] + 82], [wb + 122, H[1] + 118, 1], [wb + 88, H[1] + 98], [wb + 10, H[1] + 88], [H[0] + 58, H[1] + 94]]);
    } else {
      // фара-«корито» зі спідометром
      add([[H[0] - 10, H[1] - 8], [H[0] + 50, H[1] - 14], [H[0] + 80, H[1] + 12], [H[0] + 66, H[1] + 44], [H[0] + 10, H[1] + 46], [H[0] - 8, H[1] + 20]], true);
      roundLight(ctx, H[0] + 72, H[1] + 16, 30);
      circle(ctx, H[0] + 16, H[1] - 14, 14, '#1d1d22', { lw: 3 });
      tube(ctx, [[H[0] + 2, H[1] - 6], [H[0] - 28, H[1] - 38], [H[0] - 52, H[1] - 40]], 11, CHROME, { hi: false });
      add([[wb - 82, -64], [wb - 56, -112], [wb, -124], [wb + 64, -110], [wb + 96, -62], [wb + 82, -58], [wb + 50, -96], [wb, -104], [wb - 44, -94], [wb - 66, -58]]);
      tube(ctx, [[wb - 50, -60], [wb - 10, -100]], 5, CHROME, { hi: false });
    }
    tube(ctx, [[H[0] - 40, H[1] - 40 - (cross ? 22 : 0)], [H[0] - 66, H[1] - 42 - (cross ? 22 : 0)]], 16, '#1d1d22', { hi: false });
    hubs(ctx, wb, 38, 34);
    return paintP;
  }
  // дрібні деталі: стант-клітка, фетбар, дзеркала, багажник
  function drawExtras(ctx, bike, tune, A) {
    const eq = tune.eq;
    if (eq.cage === 'cage' && A.cyl) {
      const [cx, cy] = A.cyl, col = '#2a2b30';
      tube(ctx, [[cx - 70, cy - 60], [cx + 60, cy - 70], [cx + 82, cy + 10], [cx + 46, cy + 66], [cx - 40, cy + 60]], 11, col, { hi: false });
      tube(ctx, [[cx + 60, cy - 70], [cx + 46, cy + 66]], 9, col, { hi: false });
      circle(ctx, cx + 82, cy + 10, 10, '#d0262b', { lw: 3 });
    }
    if (eq.bars === 'fat' && A.grip) {
      tube(ctx, [[A.grip[0] + 36, A.grip[1] + 8], [A.grip[0] - 4, A.grip[1] - 2]], 13, '#c4312b', { hi: false });
      shape(ctx, [[A.grip[0] + 6, A.grip[1] - 14, 1], [A.grip[0] + 30, A.grip[1] - 10, 1], [A.grip[0] + 28, A.grip[1] + 2, 1], [A.grip[0] + 4, A.grip[1] - 2, 1]], '#1d1d22', { lw: 3 });
    }
    if (eq.mirrors === 'round' && A.grip) {
      tube(ctx, [[A.grip[0] + 22, A.grip[1]], [A.grip[0] + 12, A.grip[1] - 58]], 5, CHROME, { hi: false });
      circle(ctx, A.grip[0] + 10, A.grip[1] - 66, 13, '#9fb3c8', { lw: 3 });
    }
    if (eq.rack === 'rack' && A.hip) {
      const y = A.hip[1] + 30, x0 = A.hip[0] - 214, x1 = A.hip[0] - 126;
      tube(ctx, [[x0, y], [x1, y]], 8, CHROME, { hi: false });
      tube(ctx, [[x0 + 10, y], [x0 + 40, y + 46]], 6, CHROME, { hi: false });
      tube(ctx, [[x1 - 10, y], [x1 - 6, y + 30]], 6, CHROME, { hi: false });
      for (let x = x0 + 20; x < x1; x += 22) tube(ctx, [[x, y - 4], [x + 6, y + 4]], 4, CHROME, { hi: false, stroke: false });
    }
  }
  // бруд: коричневі плями, обрізані по силуету мотоцикла (кеш на спрайт)
  function dirtLayer(spr) {
    if (spr._dirt) return spr._dirt;
    const c = document.createElement('canvas'); c.width = spr.c.width; c.height = spr.c.height;
    const x = c.getContext('2d'), k = spr.c.width / SP.w;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    x.scale(k, k); x.translate(-SP.x0, -SP.y0);
    const g = x.createLinearGradient(0, SP.y0, 0, SP.y0 + SP.h);
    g.addColorStop(0, 'rgba(92,66,40,0.18)'); g.addColorStop(0.55, 'rgba(92,66,40,0.5)'); g.addColorStop(1, 'rgba(70,50,30,0.85)');
    x.fillStyle = g; x.fillRect(SP.x0, SP.y0, SP.w, SP.h);
    for (let i = 0; i < 520; i++) {
      const px = SP.x0 + rnd() * SP.w, py = SP.y0 + Math.pow(rnd(), 0.6) * SP.h, r = 3 + rnd() * 14;
      x.fillStyle = `rgba(${70 + rnd() * 40 | 0},${48 + rnd() * 25 | 0},${26 + rnd() * 16 | 0},${0.35 + rnd() * 0.5})`;
      x.beginPath(); x.ellipse(px, py, r, r * (0.5 + rnd() * 0.6), rnd() * 3, 0, TAU); x.fill();
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(spr.c, 0, 0);
    spr._dirt = c; return c;
  }


  // ---------- фото-мотоцикли: корпус із фото (колеса вирізані), колеса — окремі диски з того ж фото
  const PH = {};
  function loadPhotos(cb) {
    const src = window.BIKE_PHOTOS || {}; let n = 0;
    const done = () => { if (--n === 0) { cache.clear(); cb && cb(); } };
    for (const id in src) {
      n++;
      const m = src[id], im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        let data = null; try { data = x.getImageData(0, 0, c.width, c.height); } catch (e) { }
        PH[id] = { img: c, data, m, rc: {} }; done();
      };
      im.onerror = done;
      im.src = m.src;
    }
    // мультяшні мотоцикли: корпус і колесо окремими картинками
    const ts = window.BIKE_TOON || {};
    for (const id in ts) {
      const m = ts[id]; let left = 2; n++;
      const P = PH[id] = { img: null, wheel: null, data: null, m, rc: {}, toon: true };
      const fin = () => { if (--left === 0) done(); };
      const bi = new Image(), wi = new Image();
      bi.onload = () => {
        const c = document.createElement('canvas'); c.width = bi.width; c.height = bi.height;
        const x = c.getContext('2d'); x.drawImage(bi, 0, 0);
        try { P.data = x.getImageData(0, 0, c.width, c.height); } catch (e) { }
        P.img = c; fin();
      };
      wi.onload = () => { P.wheel = wi; fin(); };
      bi.onerror = fin; wi.onerror = fin;
      bi.src = m.body; wi.src = m.wheel;
    }
    if (!n && cb) cb();
  }
  // перефарбовка: міняємо тон лише «фарбованих» пікселів, близьких до базового кольору фото
  function photoCanvas(bike, tune) {
    const P = PH[bike.id]; if (!P || !P.img) return null;
    const paint = (tune.eq.paint || '').toLowerCase();
    if (!bike.paintable || !paint || paint === bike.color.toLowerCase() || !P.data) return P.img;
    if (P.rc[paint]) return P.rc[paint];
    const W = P.img.width, H = P.img.height, src = P.data.data, out = new ImageData(new Uint8ClampedArray(src), W, H), d = out.data;
    const [pr, pg, pb] = hexRgb(paint), [ph, ps, pl] = rgbToHsl(pr, pg, pb), base = P.m.hue, k = 1 - Math.abs(pl - 0.5) * 1.1;
    for (let o = 0; o < d.length; o += 4) {
      if (d[o + 3] < 8) continue;
      const [h, sat, l] = rgbToHsl(d[o], d[o + 1], d[o + 2]);
      if (sat < 0.32 || l < 0.08 || l > 0.93) continue;
      let dh = Math.abs(h - base); if (dh > 0.5) dh = 1 - dh;
      if (dh > 0.075) continue;
      const nl = Math.max(0, Math.min(1, pl + (l - 0.5) * k)), [r, g, b] = hslToRgb(ph, Math.min(1, ps * (0.6 + sat * 0.5)), nl);
      const w = Math.min(1, (0.075 - dh) / 0.03); // м'який край вікна тону
      d[o] = d[o] + (r - d[o]) * w; d[o + 1] = d[o + 1] + (g - d[o + 1]) * w; d[o + 2] = d[o + 2] + (b - d[o + 2]) * w;
    }
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(out, 0, 0);
    const keys = Object.keys(P.rc); if (keys.length > 3) delete P.rc[keys[0]];
    return (P.rc[paint] = c);
  }
  function buildPhotoSprite(bike, tune, res) {
    const P = PH[bike.id]; if (!P) return null;
    const img = photoCanvas(bike, tune), m = P.m;
    const c = document.createElement('canvas');
    c.width = Math.ceil(SP.w * res); c.height = Math.ceil(SP.h * res);
    const ctx = c.getContext('2d');
    ctx.scale(res, res); ctx.translate(-SP.x0, -SP.y0);
    const place = x => { x.rotate(-m.ang); x.scale(m.s, m.s); x.translate(-m.rx, -m.ry); x.drawImage(img, 0, 0); };
    ctx.save(); place(ctx); ctx.restore();
    const R = m.rR * m.s, Rf = m.fR * m.s, wb = bike.wb;
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath();
    if (!bike.keepRear) ctx.arc(0, 0, R + 1.5, 0, TAU);
    ctx.moveTo(wb + Rf + 1.5, 0); ctx.arc(wb, 0, Rf + 1.5, 0, TAU); ctx.fill(); ctx.restore();
    const A = bike.a;
    drawPlate(ctx, tune, A); drawNeonStrip(ctx, tune, A, bike);
    // фара: лише світіння поверх «рідної» фари з фото
    const L = window.GameData.PARTS.light.items.find(i => i.id === tune.eq.light) || { c: '#fff6d8' };
    const [lr, lg, lb] = hexRgb(L.c), gr = ctx.createRadialGradient(A.light[0], A.light[1], 0, A.light[0], A.light[1], 26);
    gr.addColorStop(0, `rgba(${lr},${lg},${lb},0.95)`); gr.addColorStop(0.35, `rgba(${lr},${lg},${lb},0.5)`); gr.addColorStop(1, `rgba(${lr},${lg},${lb},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(A.light[0], A.light[1], 26, 0, TAU); ctx.fill(); ctx.restore();
    const wheel = (cx, Rw) => {
      const D = Math.ceil((2 * Rw + 6) * res), wc = document.createElement('canvas'); wc.width = wc.height = D;
      const x = wc.getContext('2d'); x.scale(res, res); x.translate(Rw + 3 - cx, Rw + 3);
      x.save(); place(x); x.restore();
      x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.arc(cx, 0, Rw + 1.5, 0, TAU); x.fill();
      return { c: wc, r: Rw + 3, R: Rw };
    };
    return { c, res, photo: true, wr: bike.keepRear ? null : wheel(0, R), wf: wheel(wb, Rf) };
  }
  // мультяшний мотоцикл: корпус у юнітах; колесо — окрема картинка, що реально крутиться
  function buildToonSprite(bike, tune, res) {
    const P = PH[bike.id]; if (!P || !P.img || !P.wheel) return null;
    const img = photoCanvas(bike, tune), m = P.m;
    const c = document.createElement('canvas');
    c.width = Math.ceil(SP.w * res); c.height = Math.ceil(SP.h * res);
    const ctx = c.getContext('2d');
    ctx.scale(res, res); ctx.translate(-SP.x0, -SP.y0);
    ctx.save(); ctx.scale(m.s, m.s); ctx.translate(-m.rx, -m.ry); ctx.drawImage(img, m.ox, m.oy, img.width / m.sc, img.height / m.sc); ctx.restore();
    const A = bike.a;
    drawNeonStrip(ctx, tune, A, bike);
    const L = window.GameData.PARTS.light.items.find(i => i.id === tune.eq.light) || { c: '#fff6d8' };
    if (L.c && !bike.pedal) {
      const [lr, lg, lb] = hexRgb(L.c), gr = ctx.createRadialGradient(A.light[0], A.light[1], 0, A.light[0], A.light[1], 22);
      gr.addColorStop(0, `rgba(${lr},${lg},${lb},0.8)`); gr.addColorStop(1, `rgba(${lr},${lg},${lb},0)`);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(A.light[0], A.light[1], 22, 0, TAU); ctx.fill(); ctx.restore();
    }
    // колесо: квадратне полотно з центром у осі
    const Rw = bike.R, f = Rw / m.wr, D = Math.ceil((2 * Rw + 8) * res), wc = document.createElement('canvas'); wc.width = wc.height = D;
    const x = wc.getContext('2d'); x.scale(res, res); x.translate(Rw + 4, Rw + 4);
    const ww = P.wheel.width / m.sc * f, wh = P.wheel.height / m.sc * f;
    x.drawImage(P.wheel, -ww / 2, -wh / 2, ww, wh);
    const wheel = { c: wc, r: Rw + 4, R: Rw, toon: true };
    return { c, res, photo: true, toon: true, wr: wheel, wf: wheel };
  }
  function drawToonWheel(ctx, w, ang, spin, led) {
    if (!w) return;
    const sp = Math.abs(spin || 0);
    ctx.save(); ctx.rotate(ang || 0);
    ctx.drawImage(w.c, -w.r, -w.r, 2 * w.r, 2 * w.r);
    // розмиття на швидкості: кілька напівпрозорих копій, повернутих назад
    if (sp > 10) { const a = Math.min(0.35, (sp - 10) * 0.01); for (let i = 1; i <= 2; i++) { ctx.globalAlpha = a / i; ctx.rotate(-0.12); ctx.drawImage(w.c, -w.r, -w.r, 2 * w.r, 2 * w.r); } ctx.globalAlpha = 1; }
    ctx.restore();
    if (led) { ctx.save(); ctx.shadowColor = led; ctx.shadowBlur = 20; ctx.strokeStyle = led; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, w.R * 0.72, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
  // колесо з фото: сам диск нерухомий (вилка/маятник на ньому не крутяться), обертання видно по мітках протектора і розмиттю
  function drawPhotoWheel(ctx, w, ang, spin, led) {
    if (!w) return;
    ctx.drawImage(w.c, -w.r, -w.r, 2 * w.r, 2 * w.r);
    const R = w.R;
    ctx.save(); ctx.rotate(ang || 0); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(150,152,160,0.33)'; ctx.lineWidth = Math.max(2, R * 0.035); ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16, c = Math.cos(a), s = Math.sin(a); ctx.moveTo(c * R * 0.87, s * R * 0.87); ctx.lineTo(c * R * 0.95, s * R * 0.95); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = R * 0.05;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, R * 0.91, i * TAU / 3, i * TAU / 3 + 0.5); ctx.stroke(); }
    ctx.restore();
    const sp = Math.abs(spin || 0);
    if (sp > 8) {
      ctx.save(); ctx.fillStyle = `rgba(34,36,42,${Math.min(0.42, (sp - 8) * 0.012)})`;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.arc(0, 0, R * 0.22, 0, TAU, true); ctx.fill(); ctx.restore();
    }
    if (led) { ctx.save(); ctx.shadowColor = led; ctx.shadowBlur = 20; ctx.strokeStyle = led; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
  // ---------- кеш спрайтів
  const SP = { x0: -240, y0: -470, w: 1020, h: 640 };
  function spriteKey(bike, tune) { return bike.id + JSON.stringify(tune.eq) + tune.text + tune.num + JSON.stringify(tune.led || {}); }

  function buildSprite(bike, tune, res) {
    res = res || 1;
    if (bike.toon) return buildToonSprite(bike, tune, res);
    if (bike.photo) return buildPhotoSprite(bike, tune, res);
    const c = document.createElement('canvas');
    c.width = Math.ceil(SP.w * res); c.height = Math.ceil(SP.h * res);
    const ctx = c.getContext('2d');
    ctx.scale(res, res); ctx.translate(-SP.x0, -SP.y0);
    const A = bike.a;
    if (bike.sprite) {
      if (!IMG.ready) return null;
      if (IMG.fallback) { ctx.drawImage(IMG.fallback, -120, -447); return { c, res }; }
      const body = recolorImage(tune);
      ctx.drawImage(body, -120, -447);
      drawExhaust(ctx, bike, tune, A, true);
      // наклейки, обрізані по масці фарби
      if (tune.eq.stickers && tune.eq.stickers !== 'none') {
        const sc = document.createElement('canvas'); sc.width = IMG.W; sc.height = IMG.H;
        const sx = sc.getContext('2d'); sx.translate(120, 447);
        drawStickers(sx, tune, A, tune.eq.paint);
        sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(IMG.mask, 0, 0);
        ctx.globalAlpha = 0.95; ctx.drawImage(sc, -120, -447); ctx.globalAlpha = 1;
      }
      // рама/маятник у кольорі paint2, якщо не стоковий
      if (tune.eq.paint2 && tune.eq.paint2 !== '#f0f0f0') {
        tube(ctx, [[0, 0], [170, -44]], 26, tune.eq.paint2);
        circle(ctx, 0, 0, 30, tune.eq.paint2, { lw: 4 }); circle(ctx, 0, 0, 9, '#55585f', { lw: 3 });
      }
      drawSprocket(ctx, tune, 30);
    } else {
      ctx.save();
      const k = bike.scale || 1;
      ctx.scale(k, k);
      const B = bike.type === 'moped' || bike.type === 'moped2' ? bodyMoped : bike.type === 'izh' ? bodyIzh : bike.type === 'scooter' ? bodyScooter : bike.type === 'emoto' ? bodyEmoto : bike.type === 'sport' ? bodySport : bike.type === 'naked' ? bodyNaked : bodyDirtStyle;
      const kA = k === 1 ? (tune.eq.kit === 'cross' && bike.aCross ? bike.aCross : A) : window.GameData.BIKES[0].a;
      const stockEx = !tune.eq.exhaust || tune.eq.exhaust === 'stock';
      if (bike.type !== 'sport' && stockEx) drawExhaust(ctx, bike, tune, kA, true);
      const paintP = B(ctx, bike, tune);
      const lateEx = () => { if (bike.type === 'sport' || !stockEx) drawExhaust(ctx, bike, tune, kA, true); };
      if (bike.type === 'sport' || bike.type === 'naked' || bike.type === 'scooter') lateEx();
      if (tune.eq.stickers && tune.eq.stickers !== 'none') {
        ctx.save(); ctx.beginPath(); for (const p of paintP) trace(ctx, p); ctx.clip();
        drawStickers(ctx, tune, kA, tune.eq.paint); ctx.restore();
        ctx.save(); ctx.beginPath(); for (const p of paintP) trace(ctx, p); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      }
      if (!(bike.type === 'sport' || bike.type === 'naked' || bike.type === 'scooter')) lateEx();
      ctx.restore();
      ctx.save(); ctx.scale(k, k);
      drawSprocket(ctx, tune, 26);
      ctx.restore();
    }
    const k = bike.scale || 1;
    ctx.save(); ctx.scale(k, k);
    const kA = k === 1 ? A : window.GameData.BIKES[0].a;
    if (bike.sprite && tune.eq.exhaust !== 'stock' && kA.header) tube(ctx, kA.header.slice(1), 10, tune.eq.exhaust === 'titan' ? '#a06bd6' : '#c9ccd4');
    drawEngineParts(ctx, bike, tune, kA);
    drawExtras(ctx, bike, tune, kA);
    drawWeightParts(ctx, tune, kA);
    drawPlate(ctx, tune, kA);
    drawNeonStrip(ctx, tune, kA, bike);
    drawLightLens(ctx, tune, kA, bike);
    ctx.restore();
    return { c, res };
  }

  const cache = new Map();
  function getSprite(bike, tune, res) {
    const key = spriteKey(bike, tune) + '|' + res;
    let s = cache.get(key);
    if (!s) {
      s = buildSprite(bike, tune, res);
      if (!s) return null;
      if (cache.size > 24) cache.delete(cache.keys().next().value);
      cache.set(key, s);
    }
    return s;
  }

  // ---------- райдер
  function ik(a, b, l1, l2, dir) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    let d = Math.hypot(dx, dy);
    const dd = Math.min(d, l1 + l2 - 0.01);
    const ang = Math.atan2(dy, dx);
    const c = Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd)));
    const t = ang + dir * Math.acos(c);
    return [a[0] + Math.cos(t) * l1, a[1] + Math.sin(t) * l1];
  }
  function riderPose(A, theta, extraLean, pose) {
    if (pose === 'stand2' || pose === 'stand1') {
      const two = pose === 'stand2';
      const L = (two ? 0.95 : 0.8) + theta * 0.25;
      const hip = two ? [A.hip[0] - 115, A.hip[1] - 100] : [A.hip[0] - 55, A.hip[1] - 50];
      const sh = [hip[0] + Math.sin(L) * 172, hip[1] - Math.cos(L) * 172];
      const elbow = ik(sh, A.grip, 104, 100, 1);
      let foot, knee, foot2, knee2;
      const rx = A.hip[0] - 175, ry = A.hip[1] + 6;
      if (two) {
        foot = [rx, ry]; foot2 = [rx + 70, ry];
        knee = ik(hip, foot, 142, 140, -1); knee2 = ik(hip, foot2, 142, 140, -1);
      } else {
        foot = [rx, ry]; knee = ik(hip, foot, 142, 140, -1);
        foot2 = A.peg.slice(); knee2 = ik(hip, foot2, 142, 140, 1);
      }
      return { hip, sh, knee, foot, knee2, foot2, elbow, hand: A.grip.slice(), L };
    }
    const L = (A.lean || 0.3) + theta * 0.45 + (extraLean || 0);
    const hip = A.hip.slice();
    const sh = [hip[0] + Math.sin(L) * 172, hip[1] - Math.cos(L) * 172];
    const knee = ik(hip, A.peg, 142, 140, -1);
    const elbow = ik(sh, A.grip, 104, 100, 1);
    return { hip, sh, knee, foot: A.peg.slice(), elbow, hand: A.grip.slice(), L };
  }
  function drawRider(ctx, P, tune, accent) {
    const helmet = tune.eq.helmet || '#f4f4f4';
    const jacket = '#25272e', pants = '#2b3650';
    // друга нога (стоячі пози)
    if (P.foot2) {
      tube(ctx, [P.hip, P.knee2], 48, '#222a3e', { hi: false });
      tube(ctx, [P.knee2, P.foot2], 38, '#222a3e', { hi: false });
      ctx.save(); ctx.translate(P.foot2[0], P.foot2[1]);
      shape(ctx, [[-22, -26], [18, -24], [44, 4, 1], [40, 14, 1], [-22, 14, 1]], '#101114', { lw: 4, grad: false });
      ctx.restore();
    }
    // нога
    tube(ctx, [P.hip, P.knee], 50, pants, { hi: false });
    tube(ctx, [P.knee, P.foot], 40, pants, { hi: false });
    ctx.save(); ctx.translate(P.foot[0], P.foot[1]);
    shape(ctx, [[-22, -26], [18, -24], [44, 4, 1], [40, 14, 1], [-22, 14, 1]], '#15161a', { lw: 4, grad: false });
    ctx.restore();
    // тулуб
    const ang = Math.atan2(P.sh[1] - P.hip[1], P.sh[0] - P.hip[0]);
    ctx.save(); ctx.translate(P.hip[0], P.hip[1]); ctx.rotate(ang);
    shape(ctx, [[-34, -38], [60, -48], [186, -44], [204, 0], [186, 46], [60, 48], [-34, 40]], jacket, { lw: 5 });
    ctx.fillStyle = accent; ctx.fillRect(40, -10, 140, 12);
    ctx.restore();
    // голова
    const hx = P.sh[0] + Math.sin(P.L * 0.55) * 50 + 12, hy = P.sh[1] - Math.cos(P.L * 0.55) * 50;
    tube(ctx, [P.sh, [hx - 6, hy + 10]], 26, '#1a1b20', { hi: false });
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(P.L * 0.35);
    shape(ctx, [[-44, 6], [-40, -34], [0, -52], [40, -36], [54, 0], [50, 30], [10, 44], [-36, 38]], helmet, { lw: 5, gloss: true });
    shape(ctx, [[14, -16, 1], [54, -10], [52, 16, 1], [12, 14, 1]], '#151a26', { lw: 4, grad: false });
    ctx.fillStyle = 'rgba(160,200,255,0.5)'; ctx.fillRect(22, -10, 22, 5);
    ctx.fillStyle = accent; ctx.fillRect(-38, -8, 46, 9);
    ctx.restore();
    // рука
    tube(ctx, [P.sh, P.elbow], 36, jacket, { hi: false });
    tube(ctx, [P.elbow, P.hand], 30, jacket, { hi: false });
    circle(ctx, P.hand[0], P.hand[1], 17, '#111216', { lw: 4, grad: false });
  }

  // повна відмальовка мотоцикла з колесами та райдером (локальні юніти, вісь заднього колеса в 0,0)
  const RIDER_K = 0.9;
  function drawBike(ctx, bike, tune, st, opt) {
    opt = opt || {};
    const res = opt.res || 1;
    const spr = getSprite(bike, tune, res);
    const rim = tune.eq.paint2 && !(bike.sprite && tune.eq.paint2 === '#f0f0f0') ? tune.eq.paint2 : '#c9ccd4';
    const tire = tune.eq.tires || 'stock';
    const road = bike.type === 'sport' || bike.type === 'naked' || bike.type === 'moto';
    const wst = tune.eq.kit === 'cross' ? 'knobby' : bike.wheel;
    const lc = ledColor(tune), wled = lc && tune.led && tune.led.wheels ? lc : null;
    // колеса
    const fy = opt.frontY || 0;
    // фото: переднє колесо іншого радіуса — нахиляємо мотоцикл, щоб обидва колеса стояли на землі
    const tilt = bike.photo && bike.Rf ? Math.asin(Math.max(-0.2, Math.min(0.2, (bike.Rf - bike.R) / bike.wb))) : 0;
    ctx.save(); if (tilt) ctx.rotate(-tilt);
    if (bike.photo) {
      if (spr) {
        const DW = spr.toon ? drawToonWheel : drawPhotoWheel;
        ctx.save(); if (opt.flat) { ctx.translate(0, bike.R); ctx.scale(1.06, 0.84); ctx.translate(0, -bike.R); } DW(ctx, spr.wr, st.wheelAngle || 0, st.ww, wled); ctx.restore();
        ctx.save(); ctx.translate(bike.wb, fy); DW(ctx, spr.wf, st.frontAngle || 0, st.frontW, wled); ctx.restore();
      }
    } else {
    ctx.save(); if (opt.flat) { ctx.translate(0, bike.R); ctx.scale(1.06, 0.84); ctx.translate(0, -bike.R); } drawWheel(ctx, bike.R, st.wheelAngle || 0, wst, rim, tire, { spin: st.ww, disc: road, led: wled }); ctx.restore();
    ctx.save(); ctx.translate(bike.wb, fy); drawWheel(ctx, bike.R, st.frontAngle || 0, wst, rim, tire, { spin: st.frontW, disc: road || bike.type === 'emoto', led: wled }); ctx.restore();
    }
    // --- підвіска: вилка телескопічно, маятник на шарнірі, пружина амортизатора
    const sr = Math.max(-0.4, Math.min(1.2, st.sr || 0)), sf = Math.max(-0.4, Math.min(1.2, st.sf || 0));
    const g = geo(bike);
    // Модель мотоцикла НЕ деформується: корпус з райдером рухається як тверде тіло.
    // Працюють лише вилка (верхня труба ковзає по нижній вздовж осі вилки) і задній амортизатор з маятником.
    // Рух корпусу = поворот навколо точки P + зсув уздовж осі вилки, підібрані так, щоб
    // верх вилки йшов точно вздовж її осі (без зламу), а зад опускався на dr.
    const wb = bike.wb, r = g.rake, cr = Math.cos(r), srk = Math.sin(r);
    const dr = Math.max(-0.25, Math.min(1, sr - 0.2)) * g.tr * 1.3 * (bike.trR != null ? bike.trR : 1), df = Math.max(0, Math.min(1, sf - 0.1)) * wb * 0.085 * (bike.trF != null ? bike.trF : 1);
    const Hd = g.head, D = -Hd[1] / srk, Px = Hd[0] - cr * D;
    const phi = (df - dr) / (D * cr + Px), tA = df / cr - phi * D;
    const cph = Math.cos(phi), sph = Math.sin(phi), ox = tA * srk, oy = tA * cr;
    const T = ([x, y]) => { const dx = x - Px, dy = y; return [Px + dx * cph - dy * sph + ox, dx * sph + dy * cph + oy]; };
    const Pv = g.pivot, P2 = T(Pv);
    const beta = Math.atan2(P2[1], P2[0]) - Math.atan2(Pv[1], Pv[0]);
    const bentF = opt.hp ? Math.max(0, 0.75 - opt.hp.fork) / 0.75 : 0; // погнута вилка
    const needSplit = Math.abs(dr) > 0.3 || Math.abs(df) > 0.3 || bentF > 0;
    const bend = opt.bend || 0, wear = opt.wear != null ? opt.wear : (tune.wear || 0), dirt = opt.dirt != null ? opt.dirt : (tune.dirt || 0);
    // задній амортизатор позаду корпусу: від маятника вгору під пластик
    const cb = Math.cos(beta), sb = Math.sin(beta);
    const shA = T(g.sTop), shB = [g.sBot[0] * cb - g.sBot[1] * sb, g.sBot[0] * sb + g.sBot[1] * cb];
    if (!bike.twinShock && !bike.photo) drawShock(ctx, bike, tune, shA, shB);
    ctx.save();
    ctx.translate(ox, oy); ctx.translate(Px, 0); ctx.rotate(phi); ctx.translate(-Px, 0);
    if (spr) {
      if (needSplit) {
        ctx.save();
        for (const pl of g.holes) { ctx.beginPath(); ctx.rect(SP.x0 - 50, SP.y0 - 50, SP.w + 100, SP.h + 100); polyPath(ctx, pl); ctx.clip('evenodd'); }
        drawBody(ctx, bike, spr, bend, wear, dirt);
        ctx.restore();
      } else drawBody(ctx, bike, spr, bend, wear, dirt);
    }
    if (!bike.photo) drawAcc(ctx, bike, tune, 0);
    if (opt.rider !== false) {
      // райдер у реальному масштабі фото-мотоцикла (трохи менший), руки й ноги точно на кермі та підніжках
      const rk = bike.rk ? bike.rk : bike.toon ? 1 : bike.photo ? RIDER_K : 1, A0 = bike.a, hp = A0.hip, sc = p => [hp[0] + (p[0] - hp[0]) / rk, hp[1] + (p[1] - hp[1]) / rk];
      const A = rk === 1 ? A0 : Object.assign({}, A0, { grip: sc(A0.grip), peg: sc(A0.peg) });
      ctx.save(); if (rk !== 1) { ctx.translate(hp[0], hp[1]); ctx.scale(rk, rk); ctx.translate(-hp[0], -hp[1]); }
      const P = riderPose(A, st.theta || 0, opt.lean || 0, opt.pose);
      drawRider(ctx, P, tune, opt.accent || (bike.paintable ? tune.eq.paint : '#e3262b'));
      ctx.restore();
    }
    if (!bike.photo) drawAcc(ctx, bike, tune, 1);
    if (opt.hp) drawCracks(ctx, bike, opt.hp);
    ctx.restore();
    if (spr && needSplit) {
      // нижня частина вилки (перо), маточина і крило на пері — поверх рами: верхня труба ховається в перо
      if (bentF > 0) { ctx.save(); ctx.translate(wb, 0); ctx.rotate(-bentF * 0.16); ctx.translate(-wb, 0); drawPiece(ctx, spr, g.forkPoly); ctx.restore(); } else drawPiece(ctx, spr, g.forkPoly);
      if (g.hubF) drawPiece(ctx, spr, g.hubF); if (g.fender) drawPiece(ctx, spr, g.fender);
      if (g.armPoly) { ctx.save(); ctx.rotate(beta); drawPiece(ctx, spr, g.armPoly); if (g.hubR) drawPiece(ctx, spr, g.hubR); ctx.restore();
        ctx.save(); ctx.fillStyle = '#2a2c33'; ctx.beginPath(); ctx.arc(P2[0], P2[1], 7, 0, 7); ctx.fill(); ctx.restore(); }
    }
    if (bike.twinShock && !bike.photo) drawShock(ctx, bike, tune, shA, shB, true);
    ctx.restore();
  }
  // шматок спрайта в межах полігона (малюється лише його прямокутник — швидше)
  function drawPiece(ctx, spr, poly) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    x0 = Math.max(SP.x0, Math.floor(x0) - 2); y0 = Math.max(SP.y0, Math.floor(y0) - 2); x1 = Math.min(SP.x0 + SP.w, Math.ceil(x1) + 2); y1 = Math.min(SP.y0 + SP.h, Math.ceil(y1) + 2);
    if (x1 <= x0 || y1 <= y0) return;
    const k = spr.c.width / SP.w;
    ctx.save(); ctx.beginPath(); polyPath(ctx, poly); ctx.clip();
    ctx.drawImage(spr.c, (x0 - SP.x0) * k, (y0 - SP.y0) * k, (x1 - x0) * k, (y1 - y0) * k, x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
  }

  // тріщини на раме/вилці/маятнику залежно від стану (hp 1 = ціле)
  function drawCracks(ctx, bike, hp) {
    const wb = bike.wb;
    const line = (x, y, n, sz, seed) => {
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 1; i <= n; i++) { const a = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; const f = a - Math.floor(a); x += sz * (0.6 + f * 0.8); y += (i % 2 ? 1 : -1) * sz * (0.5 + f * 0.9); ctx.lineTo(x, y); }
      ctx.stroke();
    };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const draw = (v, x, y, sz, seed) => { const d = 1 - v; if (d < 0.18) return; ctx.strokeStyle = 'rgba(15,16,20,.85)'; ctx.lineWidth = 2 + d * 3; line(x, y, 3 + Math.round(d * 6), sz, seed); if (d > 0.5) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; line(x + 2, y + 2, 4, sz, seed + 1); } };
    draw(hp.frame, wb * 0.42, -wb * 0.34, wb * 0.03, 1);
    draw(hp.arm, wb * 0.12, -wb * 0.04, wb * 0.028, 2);
    draw(hp.fork, wb * 0.86, -wb * 0.2, wb * 0.026, 3);
    ctx.restore();
  }

  // видимі аксесуари: щиток двигуна, захист рук, скло, кофр
  function drawAcc(ctx, bike, tune, phase) {
    const wb = bike.wb, A = bike.a, gd = tune.eq.guards, ex = tune.eq.extras;
    ctx.save(); ctx.lineJoin = 'round';
    if (phase === 0) {
      if (gd === 'skid' || gd === 'both') {
        ctx.fillStyle = '#9ea3ad'; ctx.strokeStyle = '#2a2c33'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(wb * 0.3, -wb * 0.095); ctx.lineTo(wb * 0.62, -wb * 0.075); ctx.lineTo(wb * 0.66, -wb * 0.04); ctx.lineTo(wb * 0.34, -wb * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4b4e57'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(wb * (0.38 + i * 0.1), -wb * (0.07 - i * 0.004), 4, 0, 7); ctx.fill(); }
      }
      if ((ex === 'case' || ex === 'both') && bike.type === 'scooter') {
        const x = A.hip[0] - 205, y = A.hip[1] - 100;
        ctx.fillStyle = tune.eq.paint; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, 150, 92, 18) : ctx.rect(x, y, 150, 92); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x + 12, y + 44, 126, 6);
        ctx.fillStyle = '#d33'; ctx.fillRect(x + 6, y + 14, 8, 26);
        ctx.fillStyle = '#3a3c44'; ctx.fillRect(x + 40, y + 92, 70, 16);
      }
    } else {
      if (gd === 'hand' || gd === 'both') {
        const gx = A.grip[0], gy = A.grip[1];
        ctx.fillStyle = 'rgba(25,27,32,.82)'; ctx.strokeStyle = tune.eq.paint; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(gx - 22, gy - 40); ctx.quadraticCurveTo(gx + 40, gy - 54, gx + 66, gy - 14); ctx.lineTo(gx + 54, gy + 4); ctx.quadraticCurveTo(gx + 26, gy - 28, gx - 22, gy - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      if ((ex === 'screen' || ex === 'both') && bike.type === 'scooter') {
        const gx = A.grip[0], gy = A.grip[1];
        ctx.fillStyle = 'rgba(170,205,225,.34)'; ctx.strokeStyle = 'rgba(235,245,250,.8)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(gx - 14, gy - 4); ctx.lineTo(gx + 8, gy - 128); ctx.quadraticCurveTo(gx + 40, gy - 126, gx + 46, gy - 108); ctx.lineTo(gx + 22, gy - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function polyPath(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  function geo(bike) {
    if (bike._geo) return bike._geo;
    const wb = bike.wb, t = bike.type;
    const G = bike.g;
    const rake = G ? Math.atan2(wb - G.head[0], -G.head[1]) : (({ sport: 24, naked: 26, scooter: 29, moto: 27 })[t] || 27) * Math.PI / 180;
    const fl = wb * 0.74, hw = wb * 0.052, ux = -Math.sin(rake), uy = -Math.cos(rake), nx = Math.cos(rake), ny = -Math.sin(rake);
    const FK = G ? [Math.hypot(wb - G.head[0], G.head[1]) / fl, null] : { dirt: [0.42, null], scooter: [0.3, [0.2, 0.34]], pit: [0.52, null], emoto: [0.5, [0.35, 0.5]], moto: [0.52, [0.29, 0.45]], sport: [0.35, [0.27, 0.36]], naked: [0.46, [0.27, 0.43]], alpha: [0.45, [0.2, 0.43]], delta50: [0.45, [0.2, 0.43]], delta110: [0.45, [0.2, 0.43]], izh: [0.53, [0.2, 0.45]] }[bike.id] || [0.42, null];
    const Fx = wb, Fy = 0, up = fl * FK[0], dn = bike.R * 0.35;
    const forkPoly = [[Fx - ux * dn - nx * hw, Fy - uy * dn - ny * hw], [Fx - ux * dn + nx * hw, Fy - uy * dn + ny * hw], [Fx + ux * up + nx * hw, Fy + uy * up + ny * hw], [Fx + ux * up - nx * hw, Fy + uy * up - ny * hw]];
    const pivot = G ? G.pivot.slice() : t === 'scooter' ? [wb * 0.2, -wb * 0.12] : [wb * 0.36, -wb * 0.15];
    const L = Math.hypot(pivot[0], pivot[1]), dx = pivot[0] / L, dy = pivot[1] / L, ax = -dy, ay = dx, aw = wb * 0.05;
    const armPoly = [[-bike.R * 0.1 * dx - ax * aw, -bike.R * 0.1 * dy - ay * aw], [-bike.R * 0.1 * dx + ax * aw, -bike.R * 0.1 * dy + ay * aw], [pivot[0] + dx * wb * 0.03 + ax * aw, pivot[1] + dy * wb * 0.03 + ay * aw], [pivot[0] + dx * wb * 0.03 - ax * aw, pivot[1] + dy * wb * 0.03 - ay * aw]];
    const hb = (cx) => [[cx - wb * 0.11, -wb * 0.1], [cx + wb * 0.11, -wb * 0.1], [cx + wb * 0.11, wb * 0.16], [cx - wb * 0.11, wb * 0.16]];
    // переднє крило, що кріпиться до нижньої частини вилки (їде з колесом)
    let fender = null;
    if (FK[1]) { const ya = -fl * FK[1][1] * Math.cos(rake), yb = -fl * FK[1][0] * Math.cos(rake), xa = Fx + ux * fl * FK[1][1] - wb * 0.065; fender = [[xa, ya], [Fx + wb * 0.32, ya], [Fx + wb * 0.32, yb], [xa, yb]]; }
    bike._geo = { rake, fl, head: [Fx + ux * up, Fy + uy * up], forkPoly, fender, armPoly, hubF: hb(wb), hubR: hb(0), pivot, tr: wb * 0.1, tf: wb * 0.115,
      sTop: [pivot[0] * 0.5 + wb * 0.05, bike.a.hip[1] + (t === 'scooter' ? 60 : 20)], sBot: [pivot[0] * 0.5, pivot[1] * 0.5 - 8], seatY: bike.a.hip[1] + (t === 'scooter' ? 85 : 45) };
    if (bike.twinShock) { bike._geo.sTop = [wb * 0.03, bike.a.hip[1] + 92]; bike._geo.sBot = [pivot[0] * 0.13, pivot[1] * 0.13]; }
    bike._geo.holes = [forkPoly, bike._geo.hubF, armPoly, bike._geo.hubR].concat(fender ? [fender] : []);
    // мультяшні: точні полігони пера вилки та маятника з малюнка
    if (bike.gpU) { const G2 = bike._geo; G2.forkPoly = bike.gpU.fork; G2.armPoly = bike.gpU.arm; G2.hubF = null; G2.hubR = null; G2.fender = null; G2.holes = [G2.forkPoly].concat(G2.armPoly ? [G2.armPoly] : []); }
    return bike._geo;
  }
  const SHOCK_COL = { stock: '#9aa0aa', soft: '#d9a441', sport: '#d9d9de', race: '#e0603a' };
  function drawShock(ctx, bike, tune, A, B, chrome) {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const col = chrome && (!tune.eq.suspension || tune.eq.suspension === 'stock') ? '#e4e6ea' : SHOCK_COL[tune.eq.suspension] || SHOCK_COL.stock;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // корпус амортизатора (верх) і шток
    ctx.strokeStyle = chrome ? '#3a3c44' : '#17181c'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + ux * L * 0.4, A[1] + uy * L * 0.4); ctx.stroke();
    if (chrome) { ctx.strokeStyle = '#d6d9e0'; ctx.lineWidth = 11; ctx.stroke(); }
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(A[0] + ux * L * 0.35, A[1] + uy * L * 0.35); ctx.lineTo(B[0], B[1]); ctx.stroke();
    // пружина: витки
    const n = 9, s0 = L * 0.08, s1 = L * 0.96;
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath();
    for (let i = 0; i <= n * 2; i++) {
      const t = s0 + (s1 - s0) * i / (n * 2), o = (i % 2 ? 1 : -1) * (chrome ? 11 : 15);
      const x = A[0] + ux * t + nx * o, y = A[1] + uy * t + ny * o;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(A[0], A[1], 9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(B[0], B[1], 9, 0, 7); ctx.fill();
    ctx.restore();
  }

  // корпус; хвіст (заднє крило) окремо: гнеться від удару об асфальт і стирається
  // корпус; хвіст (заднє крило) гнеться/стирається — малюється у кеш і перемальовується лише коли змінився згин
  function drawBody(ctx, bike, spr, bend, wear, dirt) {
    if (bend < 0.004 && wear < 0.02) { ctx.drawImage(spr.c, SP.x0, SP.y0, SP.w, SP.h); if (dirt > 0.02) { ctx.globalAlpha = Math.min(1, dirt * 1.1); ctx.drawImage(dirtLayer(spr), SP.x0, SP.y0, SP.w, SP.h); ctx.globalAlpha = 1; } return; }
    const wb = bike.wb, TL = tailOf(bike), fx = TL[0], fy = TL[1];
    ctx.save(); ctx.beginPath(); ctx.rect(SP.x0, SP.y0, SP.w, SP.h); ctx.rect(SP.x0, SP.y0, fx - SP.x0, fy - SP.y0); ctx.clip('evenodd');
    ctx.drawImage(spr.c, SP.x0, SP.y0, SP.w, SP.h);
    if (dirt > 0.02) { ctx.globalAlpha = Math.min(1, dirt * 1.1); ctx.drawImage(dirtLayer(spr), SP.x0, SP.y0, SP.w, SP.h); ctx.globalAlpha = 1; }
    ctx.restore();
    const key = Math.round(bend * 30) + '|' + Math.round(wear * 20);
    let tc = spr._tail;
    const x0 = SP.x0, y0 = SP.y0 - 0.7 * wb, x1 = fx + 0.25 * wb, y1 = fy + 0.3 * wb;
    if (!tc) {
      const k = spr.c.width / SP.w, c = document.createElement('canvas');
      c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((y1 - y0) * k);
      tc = spr._tail = { c, k, key: null };
    }
    if (tc.key !== key) {
      const c2 = tc.c.getContext('2d'); c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, tc.c.width, tc.c.height);
      c2.setTransform(tc.k, 0, 0, tc.k, -x0 * tc.k, -y0 * tc.k);
      drawTail(c2, bike, spr, bend, wear); tc.key = key;
    }
    ctx.drawImage(tc.c, x0, y0, x1 - x0, y1 - y0);
  }
  function tailOf(bike) { return bike.tail || [0.03 * bike.wb, -0.47 * bike.wb, -0.3 * bike.wb]; }
  function drawTail(ctx, bike, spr, bend, wear) {
    const wb = bike.wb, TL = tailOf(bike), fx = TL[0], fy = TL[1];
    // хвіст: пластикове крило гнеться плавною дугою (кривизна росте до кінчика)
    const sc = spr.c.width / SP.w, cut = TL[2] - 4 + Math.min(1, wear) * 0.12 * wb;
    const bd = Math.min(2.3, bend * 1.35), len = Math.max(40, fx - cut), SW = 7;
    const topY = SP.y0, hh = fy - SP.y0, cs = Math.cos, sn = Math.sin;
    let px = fx, py = fy, prevH = 0;
    ctx.save();
    for (let x = fx; x > cut; x -= SW) {
      const w = Math.min(SW, x - cut), u = (fx - x + w * 0.5) / len;
      const h = bd * Math.pow(Math.min(1, u), 0.85);          // напрямок сегмента
      // сегмент: ліва межа стику, нижня точка кріплення в (px,py)
      ctx.save();
      ctx.translate(px, py); ctx.rotate(h); ctx.translate(-x, -fy);
      const jag = wear > 0.05 && x - w <= cut + 14 ? ((Math.round(x / SW) % 2) ? 7 : -3) * Math.min(1, wear * 4) : 0;
      ctx.drawImage(spr.c, (x - w - SP.x0) * sc, 0, (w + 1.2) * sc, hh * sc, x - w, topY, w + 1.2, Math.max(1, hh + jag * 0 ));
      ctx.restore();
      px -= w * Math.cos(h); py -= w * Math.sin(h); prevH = h;
    }
    if (wear > 0.05) { // подряпини на зносі
      ctx.strokeStyle = `rgba(30,30,34,${Math.min(0.6, wear)})`; ctx.lineWidth = 3;
      ctx.save(); ctx.translate(px, py); ctx.rotate(prevH);
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(4, -hh + 8 + i * 6); ctx.lineTo(30 + i * 12, -hh + 14 + i * 5); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }

  window.DrawBike = { loadPhotos, PH, tailOf, geo, drawBike, dirtLayer, buildSprite, ledColor, drawWheel, prepImage, IMG, riderPose, drawRider, shade, rgba, hexRgb, cache, SP, getSprite, tube, shape, circle };
})();
