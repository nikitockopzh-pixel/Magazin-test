/* Піщана карта: довгий процедурний профіль (горби, віпси, трампліни, ями, великі пагорби).
   H(x) — висота землі в метрах, dH(x) — тангенс нахилу. Профіль детермінований (однаковий щоразу). */
(function () {
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const LEN = 26000;
  const xs = [], ys = [], ty = [], features = [];
  let x = 0, y = 0;
  function pt(nx, ny, t) { xs.push(nx); ys.push(ny); ty.push(t || 0); x = nx; y = ny; }
  const r = rng(20240615);
  const rr = (a, b) => a + (r() * (b - a));
  pt(0, 0, 0); pt(90, 0, 0);

  function flat(len) { pt(x + len, y, 0); }
  function dunes(n, amp) {
    const base = y;
    for (let i = 0; i < n; i++) { pt(x + rr(22, 42), base + (i % 2 === 0 ? rr(0.6, 1) * amp : -rr(0.1, 0.4) * amp), 0); }
    pt(x + rr(20, 30), base, 0);
  }
  function whoops(n, amp) {
    features.push({ x, kind: 'whoops' });
    const base = y, p = rr(4.6, 6.6);
    for (let i = 0; i < n; i++) { pt(x + p * 0.5, base + amp * rr(0.8, 1.1), 0); pt(x + p * 0.5, base, 0); }
  }
  function table(h) {
    features.push({ x, kind: 'table' });
    const base = y, L1 = h * rr(2.6, 3.3);
    flat(rr(8, 14));
    pt(x + L1, base + h, 1);
    flat(rr(4, 9)); y = base + h; // верх
    pt(x + h * rr(2.2, 3.0), base, 1); // спуск-приземлення
    flat(rr(6, 12));
  }
  function gap(h, gapLen, depth) {
    features.push({ x, kind: 'gap' });
    const base = y, L1 = h * rr(2.4, 3.0);
    flat(rr(10, 16));
    pt(x + L1, base + h, 1);                              // трамплін
    pt(x + 0.6, base - depth, 1);                         // обрив
    pt(x + gapLen, base - depth, 1);                      // дно
    pt(x + 0.5, base + h * 0.55, 1);                      // край майданчика приземлення
    pt(x + h * 0.55 * rr(2.8, 3.6), base, 1);             // пологий спуск
    flat(rr(8, 14));
  }
  // трамплін-кікер: крутий підйом з вигнутою кромкою, далі довгий пологий спуск-приземлення
  function kicker(h, big) {
    features.push({ x, kind: 'kicker' });
    const base = y, L1 = h * rr(1.7, 2.1);
    flat(rr(12, 20));
    pt(x + L1 * 0.8, base + h * 0.7, 1);                 // крутий схил
    pt(x + L1 * 0.25, base + h, 0);                      // вигнута кромка
    pt(x + h * rr(7, 9) * (big ? 1.4 : 1), base, 0);     // довге приземлення
    flat(rr(10, 18));
  }
  // великі кочки: серія високих круглих горбів
  function bumps(n, h) {
    features.push({ x, kind: 'bumps' });
    const base = y; flat(rr(10, 16));
    for (let i = 0; i < n; i++) { pt(x + rr(5, 8), base + h * rr(0.75, 1.15), 0); pt(x + rr(5, 8), base, 0); }
    flat(rr(8, 14));
  }
  function pit(w, depth) {
    features.push({ x, kind: 'pit' });
    const base = y; flat(rr(8, 14));
    pt(x + w * 0.5, base - depth, 0); pt(x + w * 0.5, base, 0); flat(rr(4, 8));
  }
  function hill(h, up, down) {
    features.push({ x, kind: 'hill' });
    const base = y; flat(rr(10, 18));
    pt(x + up, base + h, 0); flat(rr(4, 12)); y = base + h;
    pt(x + down, base, 0); flat(rr(8, 16));
  }

  // складність росте з відстанню
  // перші ~450 м — розминка: тільки пологі дюни
  while (x < 450) { flat(rr(20, 40)); dunes((2 + r() * 2) | 0, 0.7 + r() * 0.5); }
  while (x < LEN) {
    const d = Math.min(1, (x - 450) / 9000), k = r();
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
  pt(x + 200, y, 0);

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
  window.Terrain = { H, dH, d2H, LEN, features, xs, ys };
  if (typeof module !== 'undefined') module.exports = window.Terrain;
})();
