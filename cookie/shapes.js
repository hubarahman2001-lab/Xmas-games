/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// The 5 cookie shapes on a 0-100 grid, each resampled to 160 evenly spaced outline points.
(() => {
  const ring = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const RAW = {
    Snowball: ring(50, 50, 36, 0, Math.PI * 2, 40),
    Star: Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 42; return [50 + Math.cos(a) * r, 54 + Math.sin(a) * r]; }),
    Tree: [[50, 8], [64, 30], [58, 30], [72, 52], [64, 52], [80, 76], [56, 76], [56, 92], [44, 92], [44, 76], [20, 76], [36, 52], [28, 52], [42, 30], [36, 30]],
    Bell: [[46, 8], [54, 8], [54, 15], [62, 18], [69, 27], [72, 42], [74, 58], [79, 70], [86, 78], [86, 84], [14, 84], [14, 78], [21, 70], [26, 58], [28, 42], [31, 27], [38, 18], [46, 15]],
    Heart: Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2; return [50 + 16 * Math.sin(t) ** 3 * 2.5, 44 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.5]; }),
    Mitten: [[28, 92], [28, 44], [36, 16], [46, 10], [56, 14], [62, 30], [62, 46], [74, 40], [84, 46], [82, 58], [70, 70], [70, 92]],
    Present: [[18, 40], [18, 90], [82, 90], [82, 40], [56, 40], [72, 26], [64, 14], [50, 32], [36, 14], [28, 26], [44, 40]],
    Gingerbread: [...ring(50, 20, 12, Math.PI * .62, Math.PI * 2.38, 16), [60, 30], [84, 34], [86, 43], [62, 44], [64, 62], [76, 86], [66, 92], [50, 72], [34, 92], [24, 86], [36, 62], [38, 44], [14, 43], [16, 34], [40, 30]],
  };
  function resample(pts, n = 160) {
    const P = [...pts, pts[0]], seg = []; let total = 0;
    for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seg.push(l); total += l; }
    const out = []; let k = 0, acc = 0;
    for (let j = 0; j < n; j++) { const d = j * total / n; while (acc + seg[k] < d) acc += seg[k++]; const t = (d - acc) / seg[k]; out.push([P[k][0] + (P[k + 1][0] - P[k][0]) * t, P[k][1] + (P[k + 1][1] - P[k][1]) * t]); }
    return out;
  }
  window.SHAPES = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, { raw: v, pts: resample(v) }]));
  window.SHAPE_NAMES = Object.keys(RAW);
  window.shapePath = name => 'M' + SHAPES[name].raw.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
})();
