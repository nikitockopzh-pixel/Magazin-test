/* Рельєф: процедурні профілі (піщані дюни, сільська дорога, ендуро-траса). Terrain.use(name) перемикає профіль. */
(function () {
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // спільний конструктор профілю: точки (x, y, тип сегмента: 0 — плавний косинус, 1 — пряма)
  function builder(seed) {
    const B = { xs: [], ys: [], ty: [], features: [], x: 0, y: 0 };
    const r = rng(seed); B.r = r; B.rr = (a, b) => a + (r() * (b - a));
    B.pt = (nx, ny, t) => { B.xs.push(nx); B.ys.push(ny); B.ty.push(t || 0); B.x = nx; B.y = ny; };
    B.flat = len => B.pt(B.x + len, B.y, 0);
    return B;
  }
  // ---------- піщані дюни (стант)
  function genSand() {
    const B = builder(20240615), r = B.r, rr = B.rr, pt = B.pt, flat = B.flat, features = B.features;
    const LEN = 26000;
    pt(0, 0, 0); pt(90, 0, 0);
    function dunes(n, amp) {
      const base = B.y;
      for (let i = 0; i < n; i++) { pt(B.x + rr(22, 42), base + (i % 2 === 0 ? rr(0.6, 1) * amp : -rr(0.1, 0.4) * amp), 0); }
      pt(B.x + rr(20, 30), base, 0);
    }
    function whoops(n, amp) {
      features.push({ x: B.x, kind: 'whoops' });
      const base = B.y, p = rr(4.6, 6.6);
      for (let i = 0; i < n; i++) { pt(B.x + p * 0.5, base + amp * rr(0.8, 1.1), 0); pt(B.x + p * 0.5, base, 0); }
    }
    function table(h) {
      features.push({ x: B.x, kind: 'table' });
      const base = B.y, L1 = h * rr(2.6, 3.3);
      flat(rr(8, 14));
      pt(B.x + L1, base + h, 1);
      flat(rr(4, 9)); B.y = base + h;
      pt(B.x + h * rr(2.2, 3.0), base, 1);
      flat(rr(6, 12));
    }
    function gap(h, gapLen, depth) {
      features.push({ x: B.x, kind: 'gap' });
      const base = B.y, L1 = h * rr(2.4, 3.0);
      flat(rr(10, 16));
      pt(B.x + L1, base + h, 1);
      pt(B.x + 0.6, base - depth, 1);
      pt(B.x + gapLen, base - depth, 1);
      pt(B.x + 0.5, base + h * 0.55, 1);
      pt(B.x + h * 0.55 * rr(2.8, 3.6), base, 1);
      flat(rr(8, 14));
    }
    function kicker(h, big) {
      features.push({ x: B.x, kind: 'kicker' });
      const base = B.y, L1 = h * rr(1.7, 2.1);
      flat(rr(12, 20));
      pt(B.x + L1 * 0.8, base + h * 0.7, 1);
      pt(B.x + L1 * 0.25, base + h, 0);
      pt(B.x + h * rr(7, 9) * (big ? 1.4 : 1), base, 0);
      flat(rr(10, 18));
    }
    function bumps(n, h) {
      features.push({ x: B.x, kind: 'bumps' });
      const base = B.y; flat(rr(10, 16));
      for (let i = 0; i < n; i++) { pt(B.x + rr(5, 8), base + h * rr(0.75, 1.15), 0); pt(B.x + rr(5, 8), base, 0); }
      flat(rr(8, 14));
    }
    function pit(w, depth) {
      features.push({ x: B.x, kind: 'pit' });
      const base = B.y; flat(rr(8, 14));
      pt(B.x + w * 0.5, base - depth, 0); pt(B.x + w * 0.5, base, 0); flat(rr(4, 8));
    }
    function hill(h, up, down) {
      features.push({ x: B.x, kind: 'hill' });
      const base = B.y; flat(rr(10, 18));
      pt(B.x + up, base + h, 0); flat(rr(4, 12)); B.y = base + h;
      pt(B.x + down, base, 0); flat(rr(8, 16));
    }
    while (B.x < 450) { flat(rr(20, 40)); dunes((2 + r() * 2) | 0, 0.7 + r() * 0.5); }
    while (B.x < LEN) {
      const d = Math.min(1, (B.x - 450) / 9000), k = r();
      flat(rr(25, 60));
      if (k < 0.14) dunes((3 + r() * 4) | 0, 0.9 + 1.5 * d);
      else if (k < 0.27) whoops((5 + r() * 5) | 0, 0.28 + 0.22 * d);
      else if (k < 0.38) table(0.8 + rr(0.1, 0.9) + 1.1 * d);
      else if (k < 0.49) gap(1.0 + rr(0.1, 0.7) + 0.9 * d, 7 + rr(0, 5) + 4 * d, 0.5 + rr(0.1, 0.5));
      else if (k < 0.66) kicker(1.1 + rr(0.1, 0.8) + 1.3 * d, r() < 0.35);
      else if (k < 0.8) bumps((3 + r() * 3) | 0, 0.9 + rr(0, 0.5) + 0.8 * d);
      else if (k < 0.88) pit(7 + r() * 8, 0.6 + r() * (0.9 + 0.8 * d));
      else hill(2.5 + r() * 2.5 + 2 * d, 38 + r() * 30, 18 + r() * 22);
    }
    pt(B.x + 200, B.y, 0);
    return { name: 'sand', xs: B.xs, ys: B.ys, ty: B.ty, features, LEN };
  }
  // ---------- сільська дорога (кур'єр): ґрунтовка з великими кочками, ямами, «лежачими», пагорбами
  function genVillage() {
    const B = builder(7731), r = B.r, rr = B.rr, pt = B.pt, flat = B.flat, features = B.features;
    const LEN = 2600;
    pt(0, 0, 0); pt(60, 0, 0);
    while (B.x < LEN) {
      const k = r(), base = B.y;
      flat(rr(12, 34));
      if (k < 0.3) { // серія кочок — підкидає
        features.push({ x: B.x, kind: 'bumps' });
        const n = 2 + (r() * 4 | 0);
        for (let i = 0; i < n; i++) { pt(B.x + rr(2.6, 4.2), base + rr(0.16, 0.42), 0); pt(B.x + rr(2.6, 4.2), base, 0); }
      } else if (k < 0.48) { // яма
        features.push({ x: B.x, kind: 'pit' });
        const w = rr(2.8, 5); pt(B.x + w / 2, base - rr(0.18, 0.38), 0); pt(B.x + w / 2, base, 0);
      } else if (k < 0.6) { // лежачий поліцейський біля хат
        features.push({ x: B.x, kind: 'hump' });
        pt(B.x + 0.9, base + 0.16, 0); pt(B.x + 0.9, base, 0);
      } else if (k < 0.78) { // пагорб
        const h = rr(1.2, 3.2) * (r() < 0.5 ? 1 : -0.6); pt(B.x + rr(25, 45), base + h, 0); flat(rr(6, 20)); pt(B.x + rr(25, 45), base, 0);
      } else if (k < 0.9) { // горб-трамплін на переїзді через трубу
        features.push({ x: B.x, kind: 'kicker' });
        const h = rr(0.4, 0.7); pt(B.x + h * 4, base + h, 0); pt(B.x + h * 6, base, 0);
      } else { // колії / хвилі
        features.push({ x: B.x, kind: 'whoops' });
        const n = 4 + (r() * 4 | 0); for (let i = 0; i < n; i++) { pt(B.x + 1.6, base + rr(0.1, 0.22), 0); pt(B.x + 1.6, base, 0); }
      }
    }
    pt(B.x + 300, B.y, 0);
    return { name: 'village', xs: B.xs, ys: B.ys, ty: B.ty, features, LEN };
  }
  // ---------- ендуро-траса (гонка): кочки, столи, трампліни, підйоми — на 1200 м
  function genEnduro() {
    const B = builder(5150), r = B.r, rr = B.rr, pt = B.pt, flat = B.flat, features = B.features;
    const LEN = 1200;
    pt(0, 0, 0); pt(70, 0, 0);
    while (B.x < LEN - 60) {
      const k = r(), base = B.y;
      flat(rr(14, 30));
      if (k < 0.2) { features.push({ x: B.x, kind: 'whoops' }); const n = 5 + (r() * 5 | 0); for (let i = 0; i < n; i++) { pt(B.x + 2.6, base + rr(0.3, 0.5), 0); pt(B.x + 2.6, base, 0); } }
      else if (k < 0.38) { features.push({ x: B.x, kind: 'table' }); const h = rr(0.9, 1.6); pt(B.x + h * 2.8, base + h, 1); flat(rr(5, 9)); pt(B.x + h * 2.6, base, 1); }
      else if (k < 0.56) { features.push({ x: B.x, kind: 'kicker' }); const h = rr(1, 1.7); pt(B.x + h * 1.5, base + h * 0.7, 1); pt(B.x + h * 0.5, base + h, 0); pt(B.x + h * 8, base, 0); }
      else if (k < 0.72) { features.push({ x: B.x, kind: 'bumps' }); const n = 2 + (r() * 3 | 0); for (let i = 0; i < n; i++) { pt(B.x + rr(4, 6), base + rr(0.7, 1.2), 0); pt(B.x + rr(4, 6), base, 0); } }
      else if (k < 0.86) { features.push({ x: B.x, kind: 'hill' }); const h = rr(3, 6); pt(B.x + rr(22, 32), base + h, 0); flat(rr(3, 8)); pt(B.x + rr(16, 26), base, 0); }
      else { features.push({ x: B.x, kind: 'pit' }); const w = rr(5, 8); pt(B.x + w / 2, base - rr(0.5, 1), 0); pt(B.x + w / 2, base, 0); }
    }
    // фініш на рівному
    const fy = B.y; flat(LEN - B.x + 2); B.y = fy; flat(260);
    return { name: 'enduro', xs: B.xs, ys: B.ys, ty: B.ty, features, LEN, finish: LEN };
  }
  const PROF = {}, GEN = { sand: genSand, village: genVillage, enduro: genEnduro };
  let cur = null, xs, ys, ty;
  function use(name) {
    if (!GEN[name]) name = 'sand';
    cur = PROF[name] || (PROF[name] = GEN[name]());
    xs = cur.xs; ys = cur.ys; ty = cur.ty; li = 0;
    T.name = cur.name; T.features = cur.features; T.LEN = cur.LEN; T.xs = xs; T.ys = ys; T.finish = cur.finish;
    return T;
  }
  let li = 0;
  function seg(px) {
    if (px < xs[0]) return 0;
    if (px >= xs[xs.length - 1]) return xs.length - 2;
    if (li >= xs.length - 1) li = 0;
    if (px >= xs[li] && px < xs[li + 1]) return li;
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= px) lo = m; else hi = m; }
    li = lo; return lo;
  }
  function H(px) {
    if (px <= 0) return 0;
    if (px >= xs[xs.length - 1]) return ys[ys.length - 1];
    const i = seg(px), d = xs[i + 1] - xs[i];
    if (d < 1e-6) return ys[i + 1];
    const t = (px - xs[i]) / d, u = ty[i + 1] === 1 ? t : (1 - Math.cos(Math.PI * t)) / 2;
    return ys[i] + (ys[i + 1] - ys[i]) * u;
  }
  function dH(px) {
    if (px <= 0 || px >= xs[xs.length - 1]) return 0;
    const i = seg(px), d = xs[i + 1] - xs[i];
    if (d < 1e-6) return 0;
    const t = (px - xs[i]) / d, dy = ys[i + 1] - ys[i];
    return ty[i + 1] === 1 ? dy / d : dy * Math.PI / 2 * Math.sin(Math.PI * t) / d;
  }
  function d2H(px) { const e = 0.6; return (dH(px + e) - dH(px - e)) / (2 * e); }
  const T = { H, dH, d2H, use };
  use('sand');
  window.Terrain = T;
  if (typeof module !== 'undefined') module.exports = T;
})();
