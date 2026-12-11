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
    const tireIn = style === 'scooter' ? R * 0.6 : style === 'knobby' ? R * 0.64 : R * 0.73;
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
    if (style === 'knobby' || style === 'smoto' || style === 'moto') {
      ctx.strokeStyle = '#26272c'; ctx.lineWidth = 2.6;
      const hubR = R * 0.17, n = 16;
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
    const big = { dirt: 22, pit: 18, moto: 22, scooter: 15, sport: 24, naked: 27 }[bike.type] || 20;
    if (ex === 'stock') {
      if (bike.sprite) return;
      if (A.header) tube(ctx, A.header, big * 0.42, '#b8bcc6');
      const col = bike.type === 'scooter' ? '#7d828c' : bike.type === 'naked' ? '#4a4e57' : bike.type === 'sport' ? '#c7cbd3' : '#e9eaee';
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

  function drawNeonStrip(ctx, tune, A) {
    const n = window.GameData.PARTS.neon.items.find(i => i.id === tune.eq.neon);
    if (!n || !n.c) return;
    const [x0, x1, y] = A.glow;
    ctx.save();
    ctx.shadowColor = n.c; ctx.shadowBlur = 25;
    ctx.strokeStyle = n.c; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0 + 60, y + 10); ctx.lineTo(x1 - 90, y + 10); ctx.stroke();
    ctx.restore();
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

  // ---------- деталі для кузовів (ланцюг, супорт, амортизатор, дзеркало, підніжка)
  function chain(ctx, r1, p2, r2) {
    const [x2, y2] = p2, d = Math.hypot(x2, y2), a = Math.atan2(y2, x2);
    const b = Math.asin(Math.max(-1, Math.min(1, (r1 - r2) / d)));
    const t1 = a + Math.PI / 2 + b, t2 = a - Math.PI / 2 - b;
    ctx.save(); ctx.lineCap = 'round';
    for (const t of [t1, t2]) {
      const ax = Math.cos(t) * r1, ay = Math.sin(t) * r1, bx = x2 + Math.cos(t) * r2, by = y2 + Math.sin(t) * r2;
      ctx.strokeStyle = OUT; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = '#6d7079'; ctx.lineWidth = 6; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.beginPath(); ctx.arc(0, 0, r1, 0, TAU); ctx.strokeStyle = '#4a4d55'; ctx.lineWidth = 7; ctx.stroke();
    circle(ctx, x2, y2, r2, '#8a8e97', { lw: 3 });
    ctx.restore();
  }
  function caliper(ctx, x, y, ang, col, s) {
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    shape(ctx, [[-22, -14], [22, -14], [26, 0], [22, 14], [-22, 14], [-26, 0]], col || '#d23a2a', { lw: 3.5, gloss: true });
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '900 10px Rubik, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('||', 0, 1);
    ctx.restore();
  }
  function shock(ctx, a, b, spring, w) {
    w = w || 12;
    tube(ctx, [a, b], w, '#c9ccd4', { hi: false });
    const n = 7, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    ctx.save(); ctx.lineCap = 'round';
    for (const [c, lw] of [[OUT, 9], [spring, 5]]) {
      ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath();
      for (let i = 0; i <= n * 2; i++) {
        const t = 0.12 + 0.7 * i / (n * 2), s = (i % 2 ? 1 : -1) * w * 1.15;
        const px = a[0] + dx * t + nx * s, py = a[1] + dy * t + ny * s;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
    circle(ctx, a[0], a[1], w * 0.7, '#8a8e97', { lw: 3 }); circle(ctx, b[0], b[1], w * 0.7, '#8a8e97', { lw: 3 });
  }
  function mirror(ctx, base, top, r) {
    tube(ctx, [base, top], 6, '#25262b', { hi: false });
    ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(-0.2);
    shape(ctx, [[-r, -r * 0.55], [r, -r * 0.7], [r * 1.1, r * 0.4], [-r * 0.9, r * 0.55]], '#26272d', { lw: 3.5 });
    ctx.fillStyle = 'rgba(170,200,255,0.35)'; ctx.fillRect(-r * 0.6, -r * 0.35, r * 1.2, r * 0.25);
    ctx.restore();
  }
  function peg(ctx, x, y, col) {
    shape(ctx, [[x - 28, y - 26, 1], [x + 16, y - 22, 1], [x + 12, y + 6, 1], [x - 18, y + 4, 1]], col || '#a9adb6', { lw: 3.5 });
    tube(ctx, [[x - 8, y + 2], [x + 30, y + 6]], 9, '#2a2b30', { hi: false });
  }
  function vents(ctx, x, y, n, len, ang, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0);
    ctx.strokeStyle = col || 'rgba(0,0,0,0.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(i * 12, 0); ctx.lineTo(i * 12 + len * 0.35, len); ctx.stroke(); }
    ctx.restore();
  }
  function tailLight(ctx, pts) {
    ctx.save(); ctx.shadowColor = '#ff2020'; ctx.shadowBlur = 14;
    shape(ctx, pts, '#ff2a2a', { lw: 3 });
    ctx.restore();
  }

  // ---------- кузови процедурних мотоциклів
  // повертають масив контурів фарби (для наклейок)
  function bodyDirtStyle(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const sm = bike.type === 'moto';
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    // ланцюг і маятник
    chain(ctx, 36, [186, -60], 13);
    shape(ctx, [[-14, -20], [176, -66], [186, -30], [10, 22]], shade(F, -0.05), { gloss: true });
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, -10); ctx.lineTo(160, -44); ctx.stroke();
    caliper(ctx, 18, 34, 0.3, '#2c2e34', 0.8);
    shock(ctx, [150, -150], [92, -62], '#ffcc00', 11);
    // рама
    tube(ctx, [[326, -196], [292, -118], [278, -58]], 20, F);
    tube(ctx, [[322, -192], [182, -146], [10, -196]], 18, F);
    // двигун
    shape(ctx, [[182, -120], [286, -122], [298, -40], [252, -10], [186, -22], [170, -68]], '#5b5f68');
    ctx.save(); ctx.translate(232, -112); ctx.rotate(0.25);
    shape(ctx, [[-28, -44, 1], [28, -44, 1], [30, 10, 1], [-30, 10, 1]], '#7a7f88', { lw: 4 });
    ctx.strokeStyle = '#3e4249'; ctx.lineWidth = 3; for (let y = -36; y < 6; y += 8) { ctx.beginPath(); ctx.moveTo(-34, y); ctx.lineTo(34, y); ctx.stroke(); }
    ctx.restore();
    circle(ctx, 228, -62, 30, '#dadce2');
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; circle(ctx, 228 + Math.cos(a) * 22, -62 + Math.sin(a) * 22, 3, '#8a8e97', { lw: 1.5, grad: false }); }
    circle(ctx, 172, -46, 24, '#e6e7eb');
    peg(ctx, 196, -54);
    // радіатор за шраудом
    shape(ctx, [[262, -190], [312, -186], [300, -110], [256, -120]], '#2b2d33', { lw: 4, grad: false });
    ctx.strokeStyle = '#4b4f58'; ctx.lineWidth = 2; for (let y = -182; y < -118; y += 7) { ctx.beginPath(); ctx.moveTo(260, y); ctx.lineTo(306, y + 2); ctx.stroke(); }
    // заднє крило
    add([[-112, -240, 1], [0, -224], [118, -216], [134, -186], [20, -201], [-96, -226]]);
    tailLight(ctx, [[-80, -232], [-50, -226], [-52, -216], [-80, -222]]);
    // бокова панель + бак
    add([[-18, -232], [130, -219], [250, -217], [320, -185], [338, -160], [306, -92], [276, -86], [226, -140], [170, -146], [132, -96], [76, -146], [-14, -206]], true);
    vents(ctx, 270, -170, 3, 34, -0.35, 'rgba(0,0,0,0.35)');
    ctx.save(); ctx.globalAlpha = 0.55; shape(ctx, [[30, -214], [120, -206], [124, -186], [36, -196]], '#f4f4f4', { lw: 0, stroke: false, grad: false }); ctx.restore();
    // сидіння
    shape(ctx, [[-6, -238], [130, -232], [242, -236], [256, -222], [146, -186], [120, -196], [4, -218]], S, { gloss: true });
    // вилка
    tube(ctx, [[286, -300], [365, -128]], 18, '#e9eaee');
    tube(ctx, [[360, -140], [439, 0]], 28, sm ? '#d9b45a' : P);
    if (!sm) { ctx.save(); ctx.translate(405, -70); ctx.rotate(1.07); shape(ctx, [[-40, -20], [40, -18], [44, 16], [-38, 18]], shade(P, -0.15), { lw: 3.5 }); ctx.restore(); }
    if (sm) caliper(ctx, 402, -28, 1.0, '#d23a2a', 1);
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
    shape(ctx, [[-26, -30], [150, -70], [186, -40], [160, 6], [-14, 24]], '#9aa0aa', { gloss: true });
    ctx.strokeStyle = 'rgba(40,42,48,0.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 22, -14 - i * 5); ctx.lineTo(30 + i * 22, 8 - i * 4); ctx.stroke(); }
    circle(ctx, 140, -30, 26, '#c3c7cf');
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2.5; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(140 + Math.cos(a) * 6, -30 + Math.sin(a) * 6); ctx.lineTo(140 + Math.cos(a) * 22, -30 + Math.sin(a) * 22); ctx.stroke(); }
    circle(ctx, 140, -30, 7, '#55585f', { lw: 2.5 });
    shock(ctx, [-36, -150], [-8, -20], '#ff3b30', 10);
    // задня частина кузова
    add([[-96, -150], [-88, -192], [-52, -216], [60, -224], [170, -210], [206, -168], [200, -110], [160, -90], [60, -82], [-30, -96], [-82, -118]], true);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-70, -130); ctx.quadraticCurveTo(60, -100, 190, -120); ctx.stroke();
    vents(ctx, 120, -175, 4, 26, -0.2, 'rgba(0,0,0,0.4)');
    // підніжка (підлога)
    shape(ctx, [[140, -94, 1], [270, -68, 1], [278, -44, 1], [146, -42, 1]], '#2d2f36');
    ctx.strokeStyle = '#46484f'; ctx.lineWidth = 3; for (let x = 160; x < 262; x += 14) { ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x + 8, -48); ctx.stroke(); }
    // сидіння і ручка
    tube(ctx, [[-86, -214], [-34, -226]], 9, '#c9ccd4');
    shape(ctx, [[-70, -206], [-54, -240], [40, -250], [92, -240], [178, -240], [196, -212], [60, -218]], S, { gloss: true });
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-50, -225); ctx.lineTo(180, -224); ctx.stroke();
    tailLight(ctx, [[-104, -170], [-90, -194], [-82, -190], [-88, -160]]);
    // вилка
    tube(ctx, [[318, -210], [372, 0]], 14, F);
    // передній щит
    add([[222, -56], [262, -66], [302, -132], [324, -232], [314, -276], [282, -286], [262, -242], [250, -150], [216, -92]], true);
    ctx.fillStyle = '#ff9d1a'; ctx.beginPath(); ctx.ellipse(326, -206, 6, 10, 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke();
    // кермо з фарою
    add([[230, -300], [262, -324], [318, -324], [338, -300], [322, -280], [250, -282]], true);
    tube(ctx, [[256, -308], [224, -316]], 16, '#1d1d22', { hi: false });
    mirror(ctx, [272, -320], [256, -372], 16);
    // переднє крило
    add([[318, -74], [372, -92], [424, -76], [438, -52], [372, -72], [324, -58]], true);
    caliper(ctx, 344, -26, 0.9, '#2c2e34', 0.7);
    circle(ctx, 372, 0, 16, '#d9dbe0', { lw: 3 });
    return paintP;
  }

  function bodyEmoto(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    // маятник і ремінь
    shape(ctx, [[-12, -18], [152, -76], [160, -44], [8, 20]], shade(F, -0.05), { gloss: true });
    ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(168, -94); ctx.moveTo(0, 30); ctx.lineTo(168, -28); ctx.stroke();
    caliper(ctx, 16, 36, 0.3, '#2c2e34', 0.8);
    shock(ctx, [140, -160], [64, -60], '#ff3b30', 11);
    // рама — дві алюмінієві балки
    tube(ctx, [[322, -256], [220, -200], [150, -150], [146, -60]], 22, F);
    tube(ctx, [[322, -250], [262, -96], [156, -62]], 16, F);
    // батарея
    const v72 = tune.eq.battery === 'b72';
    shape(ctx, [[148, -220], [306, -240], [288, -150], [262, -100], [162, -92], [140, -150]], '#25282f', { gloss: true });
    add([[168, -206], [282, -220], [270, -160], [176, -150]], true);
    ctx.save(); ctx.shadowColor = v72 ? '#ffd400' : '#00e5ff'; ctx.shadowBlur = 16;
    tube(ctx, [[176, -134], [262, -140]], 7, v72 ? '#ffd400' : '#00e5ff', { stroke: false, hi: false });
    ctx.restore();
    ctx.fillStyle = v72 ? '#ffd400' : '#e8f6ff'; ctx.font = 'italic 900 24px "Russo One", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(v72 ? '72V' : 'VOLT', 186, -110);
    // мотор
    circle(ctx, 168, -60, 34, '#8a8f98');
    ctx.strokeStyle = '#5a5e66'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.beginPath(); ctx.moveTo(168 + Math.cos(a) * 16, -60 + Math.sin(a) * 16); ctx.lineTo(168 + Math.cos(a) * 30, -60 + Math.sin(a) * 30); ctx.stroke(); }
    circle(ctx, 168, -60, 13, '#3a3c44');
    peg(ctx, 170, -48);
    // заднє крило, сидіння
    add([[-110, -216], [-56, -228], [12, -238], [62, -232], [40, -214], [-20, -212], [-100, -204]], true);
    tailLight(ctx, [[-96, -222], [-72, -226], [-72, -214], [-94, -212]]);
    shape(ctx, [[10, -240], [150, -250], [232, -254], [240, -234], [150, -230], [22, -222]], S, { gloss: true });
    // вилка
    tube(ctx, [[302, -304], [346, -138]], 20, '#2a2b30');
    tube(ctx, [[342, -150], [381, 0]], 24, '#d9b45a');
    caliper(ctx, 360, -30, 0.9, '#d23a2a', 0.85);
    // передня маска
    add([[292, -296], [336, -318], [374, -256], [358, -206], [322, -226]], true);
    add([[340, -124], [381, -134], [442, -118], [454, -100], [381, -116], [344, -106]], true);
    tube(ctx, [[306, -306], [268, -312], [250, -318]], 9, '#2a2b30', { hi: false });
    tube(ctx, [[262, -316], [234, -320]], 16, '#1d1d22', { hi: false });
    circle(ctx, 0, 0, 26, '#d9dbe0', { lw: 4 }); circle(ctx, 381, 0, 20, '#d9dbe0', { lw: 4 });
    return paintP;
  }

  function bodySport(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    // ланцюг, маятник, амортизатор
    chain(ctx, 38, [186, -64], 15);
    shape(ctx, [[-14, -22], [186, -96], [200, -56], [12, 24]], F, { gloss: true });
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(24, -12); ctx.lineTo(176, -70); ctx.stroke();
    caliper(ctx, 22, 34, 0.35, '#2c2e34', 0.85);
    shock(ctx, [150, -190], [120, -84], '#ff3b30', 11);
    // двигун (рядна четвірка) — видно знизу з-під обтічника
    shape(ctx, [[176, -150], [300, -150], [334, -62], [304, -18], [212, -14], [170, -56]], '#2f3138', { gloss: true });
    circle(ctx, 214, -66, 32, '#c9ccd4'); circle(ctx, 214, -66, 13, '#7a7f88', { lw: 3 });
    // рама twin-spar
    shape(ctx, [[352, -296], [384, -262], [300, -186], [206, -158], [188, -196], [270, -240]], F, { gloss: true });
    // підрамник і кронштейн номера
    tube(ctx, [[70, -250], [194, -190]], 12, '#2a2b30', { hi: false });
    tube(ctx, [[-8, -262], [-42, -214]], 8, '#1d1e23', { hi: false });
    ctx.fillStyle = '#ff8a1a'; ctx.fillRect(-52, -218, 16, 8);
    // хвіст і сидіння
    add([[-72, -314, 1], [-40, -306], [40, -284], [104, -270], [202, -264], [198, -246], [104, -244], [30, -252], [-30, -278], [-66, -300]], true);
    tailLight(ctx, [[-76, -310], [-58, -304], [-60, -292], [-74, -296]]);
    shape(ctx, [[98, -276], [200, -270], [216, -252], [104, -254]], S, { gloss: true });
    // бак
    add([[196, -258], [228, -300], [300, -316], [354, -298], [362, -272], [300, -256]], true);
    // вилка USD
    tube(ctx, [[390, -280], [406, -150]], 26, '#d9b45a');
    tube(ctx, [[405, -160], [420, 0]], 18, '#c9ccd4');
    caliper(ctx, 392, -30, 0.95, '#d23a2a', 1);
    // обтічник
    add([[298, -262], [356, -292], [420, -298], [478, -260], [502, -214], [494, -196], [454, -172], [420, -132], [380, -82], [340, -42], [280, -26], [230, -34], [224, -62], [258, -112], [288, -176]], true);
    shape(ctx, [[386, -150], [440, -188], [458, -176], [404, -128]], shade(P, -0.35), { lw: 3.5, grad: false });
    vents(ctx, 300, -150, 3, 52, -0.45, 'rgba(0,0,0,0.45)');
    shape(ctx, [[230, -34], [280, -26], [340, -42], [326, -12], [250, -8]], shade(P, -0.3), { lw: 4 });
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(300, -232); ctx.quadraticCurveTo(400, -250, 470, -222); ctx.stroke();
    // вітрове скло
    ctx.save(); ctx.globalAlpha = 0.75; shape(ctx, [[370, -294], [402, -342], [436, -334], [456, -290]], '#34425a', { lw: 4 }); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(406, -330); ctx.lineTo(428, -296); ctx.stroke();
    mirror(ctx, [428, -276], [440, -304], 16);
    // кліпони
    tube(ctx, [[370, -286], [322, -290], [300, -292]], 10, '#2a2b30', { hi: false });
    tube(ctx, [[312, -290], [288, -294]], 16, '#1d1d22', { hi: false });
    peg(ctx, 150, -96, '#c9ccd4');
    // переднє крило
    add([[370, -106], [420, -118], [474, -104], [488, -86], [420, -100], [376, -92]], true);
    circle(ctx, 0, 0, 24, '#d9dbe0', { lw: 4 }); circle(ctx, 420, 0, 18, '#d9dbe0', { lw: 4 });
    return paintP;
  }

  function bodyNaked(ctx, bike, tune) {
    const P = tune.eq.paint, F = tune.eq.paint2, S = tune.eq.seat;
    const paintP = [];
    const add = (pts, gloss) => { shape(ctx, pts, P, { gloss }); paintP.push(pts); };
    chain(ctx, 38, [188, -62], 15);
    shape(ctx, [[-14, -24], [190, -92], [204, -50], [12, 26]], F, { gloss: true });
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(24, -12); ctx.lineTo(178, -66); ctx.stroke();
    caliper(ctx, 22, 36, 0.35, '#2c2e34', 0.85);
    shock(ctx, [158, -196], [124, -86], '#ff3b30', 12);
    // двигун V2
    shape(ctx, [[166, -124], [322, -136], [348, -62], [302, -14], [200, -14], [162, -60]], '#2c2e35', { gloss: true });
    for (const [x, y, a] of [[312, -168, -0.62], [208, -176, 0.32]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      shape(ctx, [[-32, -48, 1], [32, -48, 1], [34, 40, 1], [-34, 40, 1]], '#43464f', { lw: 4 });
      ctx.strokeStyle = '#25272d'; ctx.lineWidth = 3; for (let yy = -30; yy < 36; yy += 9) { ctx.beginPath(); ctx.moveTo(-38, yy); ctx.lineTo(38, yy); ctx.stroke(); }
      shape(ctx, [[-30, -62, 1], [30, -62, 1], [30, -44, 1], [-30, -44, 1]], '#c9ccd4', { lw: 3.5 });
      ctx.restore();
    }
    circle(ctx, 246, -74, 38, '#bfc3cb'); circle(ctx, 246, -74, 15, '#585c66', { lw: 3 });
    // радіатор
    shape(ctx, [[352, -226], [392, -222], [384, -140], [344, -146]], '#24262c', { lw: 4, grad: false });
    ctx.strokeStyle = '#454952'; ctx.lineWidth = 2; for (let y = -218; y < -146; y += 7) { ctx.beginPath(); ctx.moveTo(348, y); ctx.lineTo(388, y + 1); ctx.stroke(); }
    // гратчаста рама
    tube(ctx, [[372, -282], [180, -164]], 11, F, { hi: false });
    tube(ctx, [[372, -282], [262, -112], [180, -84]], 11, F, { hi: false });
    const A = [[372, -282], [180, -164]], B = [[372, -282], [262, -112]];
    ctx.lineCap = 'round';
    for (let i = 1; i < 6; i++) {
      const t = i / 6, u = (i + 0.5) / 6;
      const p = [A[0][0] + (A[1][0] - A[0][0]) * t, A[0][1] + (A[1][1] - A[0][1]) * t], q = [B[0][0] + (B[1][0] - B[0][0]) * u, B[0][1] + (B[1][1] - B[0][1]) * u];
      tube(ctx, [p, q], 6, F, { hi: false });
    }
    // підрамник, хвіст
    tube(ctx, [[60, -262], [180, -168]], 11, F, { hi: false });
    tube(ctx, [[-6, -276], [-38, -226]], 8, '#1d1e23', { hi: false });
    ctx.fillStyle = '#ff8a1a'; ctx.fillRect(-48, -230, 16, 8);
    add([[-52, -312, 1], [8, -298], [70, -284], [132, -272], [124, -256], [40, -262], [-22, -284]], true);
    tailLight(ctx, [[-56, -310], [-38, -306], [-40, -294], [-54, -296]]);
    shape(ctx, [[52, -282], [188, -274], [202, -258], [64, -262]], S, { gloss: true });
    // бак з крилами
    add([[172, -270], [214, -320], [302, -336], [362, -316], [386, -280], [350, -246], [300, -238], [198, -246]], true);
    add([[334, -252], [390, -270], [400, -206], [352, -172], [332, -214]], true);
    vents(ctx, 352, -236, 3, 40, -0.25, 'rgba(0,0,0,0.45)');
    peg(ctx, 160, -92, '#c9ccd4');
    // вилка USD
    tube(ctx, [[384, -286], [406, -142]], 28, '#d9b45a');
    tube(ctx, [[404, -150], [435, 0]], 20, '#c9ccd4');
    caliper(ctx, 404, -30, 0.95, '#d23a2a', 1);
    // кермо, дзеркала
    tube(ctx, [[372, -304], [330, -318], [304, -332]], 10, '#2a2b30', { hi: false });
    tube(ctx, [[318, -326], [292, -336]], 17, '#1d1d22', { hi: false });
    mirror(ctx, [330, -320], [318, -372], 17);
    // кругла фара
    circle(ctx, 424, -252, 34, '#1d1d22', { lw: 4 });
    ctx.beginPath(); ctx.arc(424, -252, 28, 0, TAU); ctx.strokeStyle = '#c9ccd4'; ctx.lineWidth = 5; ctx.stroke();
    add([[392, -106], [435, -118], [486, -102], [496, -86], [435, -100], [396, -92]], true);
    circle(ctx, 0, 0, 26, '#d9dbe0', { lw: 4 }); circle(ctx, 435, 0, 18, '#d9dbe0', { lw: 4 });
    return paintP;
  }

  // ---------- кеш спрайтів
  const SP = { x0: -240, y0: -470, w: 1020, h: 640 };
  function spriteKey(bike, tune) { return bike.id + JSON.stringify(tune.eq) + tune.text + tune.num; }

  function buildSprite(bike, tune, res) {
    res = res || 1;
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
      const B = bike.type === 'scooter' ? bodyScooter : bike.type === 'emoto' ? bodyEmoto : bike.type === 'sport' ? bodySport : bike.type === 'naked' ? bodyNaked : bodyDirtStyle;
      const kA = k === 1 ? A : window.GameData.BIKES[0].a;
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
    drawWeightParts(ctx, tune, kA);
    drawPlate(ctx, tune, kA);
    drawNeonStrip(ctx, tune, kA);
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
  function riderPose(A, theta, extraLean) {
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

  // ---------- LED-підсвітка (малюється наживо, анімована)
  function ledItem(tune) {
    const id = tune.eq.led;
    if (!id || id === 'none') return null;
    return window.GameData.PARTS.led.items.find(i => i.id === id) || null;
  }
  function hueHex(h) { const [r, g, b] = hslToRgb(((h % 360) + 360) % 360 / 360, 1, 0.58); return rgbHex(r, g, b); }
  function ledColor(it, now, u) { return it.rgb ? hueHex(now * 90 + (u || 0) * 300) : it.c; }
  function ledAlpha(mode, now) {
    if (mode === 'pulse') return 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(now * 5));
    if (mode === 'strobe') return (now * 7) % 1 < 0.45 ? 1 : 0.06;
    return 1;
  }
  function ledStroke(ctx, pts, it, mode, now, glow, w) {
    if (!pts || pts.length < 2) return;
    w = w || 9;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = ledAlpha(mode, now);
    if (mode === 'flow') { ctx.setLineDash([18, 14]); ctx.lineDashOffset = -now * 140; }
    const segs = it.rgb ? pts.length - 1 : 1;
    for (let i = 0; i < segs; i++) {
      const part = it.rgb ? [pts[i], pts[i + 1]] : pts;
      const col = ledColor(it, now, i / Math.max(1, pts.length - 1));
      ctx.beginPath(); ctx.moveTo(part[0][0], part[0][1]); for (let j = 1; j < part.length; j++) ctx.lineTo(part[j][0], part[j][1]);
      if (glow) { ctx.shadowColor = col; ctx.shadowBlur = 22; }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = w * 0.32; ctx.stroke();
    }
    ctx.restore();
  }
  function ledRing(ctx, x, y, r, ang, it, mode, now, glow) {
    const n = 24, pts = [];
    for (let i = 0; i <= n; i++) { const a = ang + i / n * TAU; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    ledStroke(ctx, pts, it, mode, now, glow, 7);
  }
  function ledZones(tune) { return Array.isArray(tune.ledZones) ? tune.ledZones : ['wheels', 'under']; }

  // ---------- заднє крило: згин і стирання
  function tailState(st) {
    const bend = Math.min(1.3, (st.tailBend || 0) * 3.2 + (st.tailBroken ? 1.05 : 0));
    return { bend, wear: Math.min(1, st.tailWear || 0), broken: !!st.tailBroken };
  }
  // поточний кінчик крила (з урахуванням згину і стирання) у локальних юнітах
  function tailTip(bike, st) {
    const T = bike.a && bike.a.tail; if (!T) return null;
    const { bend, wear } = tailState(st);
    const [hx, hy] = T.hinge, keep = 1 - 0.55 * wear;
    const dx = (T.tip[0] - hx) * keep, dy = (T.tip[1] - hy) * keep;
    const c = Math.cos(bend), s = Math.sin(bend);
    return [hx + dx * c - dy * s, hy + dx * s + dy * c];
  }
  function polyPath(ctx, P) { ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }
  function drawSpriteTail(ctx, spr, bike, st, led) {
    const T = bike.a && bike.a.tail;
    const ts = tailState(st);
    if (!T || (ts.bend < 0.003 && ts.wear < 0.003)) { ctx.drawImage(spr.c, SP.x0, SP.y0, SP.w, SP.h); led && led(false); return; }
    // 1) усе, крім хвоста
    ctx.save(); ctx.beginPath(); ctx.rect(SP.x0, SP.y0, SP.w, SP.h); polyPath(ctx, T.poly); ctx.clip('evenodd');
    ctx.drawImage(spr.c, SP.x0, SP.y0, SP.w, SP.h); ctx.restore();
    // 2) хвіст: повернутий навколо кріплення, кінчик стертий
    const [hx, hy] = T.hinge;
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(ts.bend); ctx.translate(-hx, -hy);
    ctx.beginPath(); polyPath(ctx, T.poly); ctx.clip();
    const dx = T.tip[0] - hx, dy = T.tip[1] - hy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const keep = L * (1 - 0.55 * ts.wear);
    if (ts.wear > 0.003) {
      // відрізаємо все, що далі від кріплення, ніж keep (вздовж напрямку крила)
      ctx.beginPath();
      const cx = hx + ux * keep, cy = hy + uy * keep, nx = -uy * 400, ny = ux * 400;
      ctx.moveTo(cx + nx, cy + ny); ctx.lineTo(cx - nx, cy - ny); ctx.lineTo(cx - nx - ux * 600, cy - ny - uy * 600); ctx.lineTo(cx + nx - ux * 600, cy + ny - uy * 600); ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(spr.c, SP.x0, SP.y0, SP.w, SP.h);
    // зім'ятість: темні складки
    if (ts.bend > 0.05) {
      ctx.strokeStyle = `rgba(0,0,0,${Math.min(0.5, ts.bend * 0.6)})`; ctx.lineWidth = 4;
      for (let i = 1; i <= 3; i++) { const t = 0.25 + i * 0.15, px = hx + dx * t, py = hy + dy * t; ctx.beginPath(); ctx.moveTo(px - uy * 26, py + ux * 26); ctx.lineTo(px + uy * 8 + ux * 6, py - ux * 8 + uy * 6); ctx.stroke(); }
    }
    if (ts.wear > 0.003) {
      // стертий край: світлий пластик/метал, гарячий під час скрейпу
      const cx = hx + ux * keep, cy = hy + uy * keep;
      ctx.save(); ctx.lineCap = 'round';
      if (st.scrape > 0) { ctx.shadowColor = '#ff9a1a'; ctx.shadowBlur = 18; }
      ctx.strokeStyle = st.scrape > 0 ? '#ffd27a' : '#c9ccd4'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx - uy * 40, cy + ux * 40); ctx.lineTo(cx + uy * 40, cy - ux * 40); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    led && led(true, ts);
  }

  // повна відмальовка мотоцикла з колесами та райдером (локальні юніти, вісь заднього колеса в 0,0)
  function drawBike(ctx, bike, tune, st, opt) {
    opt = opt || {};
    const res = opt.res || 1;
    const spr = getSprite(bike, tune, res);
    const rim = tune.eq.paint2 && !(bike.sprite && tune.eq.paint2 === '#f0f0f0') ? tune.eq.paint2 : '#c9ccd4';
    const tire = tune.eq.tires || 'stock';
    const road = bike.type === 'sport' || bike.type === 'naked' || bike.type === 'moto';
    const it = ledItem(tune), zones = it ? ledZones(tune) : [], now = opt.now != null ? opt.now : performance.now() / 1000;
    const mode = tune.ledMode || 'static', glow = opt.glow !== false;
    // колеса
    const fy = opt.frontY || 0;
    ctx.save(); drawWheel(ctx, bike.R, st.wheelAngle || 0, bike.wheel, rim, tire, { spin: st.ww, hub: 0, disc: road }); ctx.restore();
    ctx.save(); ctx.translate(bike.wb, fy); drawWheel(ctx, bike.R, st.frontAngle || 0, bike.wheel, rim, tire, { spin: st.frontW, disc: road || bike.type === 'emoto' }); ctx.restore();
    if (it && zones.includes('wheels')) {
      const rr = bike.R * (bike.wheel === 'knobby' || bike.wheel === 'scooter' ? 0.55 : 0.64);
      ledRing(ctx, 0, 0, rr, st.wheelAngle || 0, it, mode, now, glow);
      ledRing(ctx, bike.wb, fy, rr, st.frontAngle || 0, it, mode, now, glow);
    }
    const Z = it && bike.a && bike.a.led;
    const drawLed = (bent, ts) => {
      if (!Z) return;
      for (const z of zones) {
        if (z === 'wheels' || !Z[z]) continue;
        if (z === 'tail' && bent) {
          if (ts.broken) continue;
          const [hx, hy] = bike.a.tail.hinge;
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(ts.bend); ctx.translate(-hx, -hy);
          for (const pl of Z[z]) ledStroke(ctx, pl, it, mode, now, glow);
          ctx.restore();
          continue;
        }
        for (const pl of Z[z]) ledStroke(ctx, pl, it, mode, now, glow);
      }
    };
    if (spr) drawSpriteTail(ctx, spr, bike, st, drawLed); else drawLed(false);
    if (opt.rider !== false) {
      const A = bike.a;
      const P = riderPose(A, st.theta || 0, opt.lean || 0);
      drawRider(ctx, P, tune, tune.eq.paint);
    }
  }

  window.DrawBike = { drawBike, drawWheel, prepImage, IMG, riderPose, drawRider, shade, rgba, hexRgb, cache, SP, getSprite, tube, shape, circle, ledItem, ledColor, ledZones, tailTip, tailState };
})();
