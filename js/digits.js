// Rozpoznání ručně psané číslice přímo v zařízení. Čistá logika bez DOM.
// Porovnává tvar (polohu bodů a směr čáry) se vzory. Nezáleží na pořadí ani směru tahů.
const N = 44;
const arc = (cx, cy, rx, ry, a, b) => {
  const n = Math.max(6, Math.round(Math.abs(b - a) / 12));
  return Array.from({ length: n + 1 }, (_, i) => {
    const r = (a + (b - a) * i / n) * Math.PI / 180;
    return [cx + rx * Math.cos(r), cy + ry * Math.sin(r)];
  });
};
// Úhly: 0 vpravo, 90 dole, 180 vlevo, 270 nahoře. Plocha zhruba 100 × 140.
const SHAPES = {
  0: [[arc(50, 70, 40, 64, 0, 360)], [arc(50, 70, 27, 64, 0, 360)], [arc(50, 70, 56, 62, 0, 360)]],
  1: [[[[50, 5], [50, 135]]], [[[68, 5], [38, 135]]], [[[22, 42], [58, 5], [58, 135]]], [[[6, 72], [58, 5], [58, 135]]], [[[26, 70], [70, 5], [44, 135]]]],
  2: [[[...arc(50, 42, 36, 36, 195, 385), [12, 134], [90, 134]]], [[...arc(48, 38, 30, 33, 180, 400), [20, 128], ...arc(26, 118, 14, 12, 180, 330), [92, 134]]],
    [[...arc(44, 44, 40, 38, 215, 395), [8, 132], [94, 126]]]],
  3: [[[...arc(46, 38, 34, 33, 205, 440), ...arc(46, 102, 40, 33, 280, 515)]], [[[16, 6], [80, 6], [42, 54], ...arc(44, 95, 40, 40, 275, 510)]],
    [[...arc(42, 36, 28, 30, 190, 450), ...arc(42, 100, 44, 36, 270, 530)]]],
  4: [[[[58, 5], [10, 92], [94, 92]], [[66, 50], [66, 138]]], [[[70, 138], [70, 5], [8, 94], [96, 94]]], [[[20, 8], [16, 74], [88, 74]], [[78, 8], [74, 138]]],
    [[[36, 5], [10, 78], [88, 78]], [[66, 44], [58, 138]]]],
  5: [[[[82, 6], [26, 6], [20, 60], ...arc(44, 94, 42, 40, 235, 510)]], [[[28, 8], [24, 56], ...arc(42, 94, 38, 40, 240, 500)], [[28, 8], [90, 4]]],
    [[[88, 10], [34, 8], [22, 64], ...arc(48, 92, 32, 34, 230, 490)]]],
  6: [[[[72, 6], [40, 34], ...arc(50, 94, 36, 40, 195, -165)]], [[...arc(62, 70, 46, 64, 285, 180), ...arc(48, 98, 32, 34, 180, -180)]], [[[54, 4], [26, 60], ...arc(48, 102, 30, 32, 200, -160)]]],
  7: [[[[10, 8], [88, 8], [38, 136]]], [[[10, 8], [88, 8], [42, 136]], [[28, 72], [84, 70]]], [[[10, 26], [14, 8], [86, 10], [56, 70], [44, 136]]],
    [[[12, 10], ...arc(50, 30, 40, 22, 250, 370), [46, 136]], [[30, 76], [80, 70]]]],
  8: [[arc(50, 36, 28, 31, 0, 360), arc(50, 101, 35, 34, 0, 360)], [[...arc(50, 36, 30, 30, 320, 90), ...arc(50, 102, 34, 36, 270, 630), ...arc(50, 36, 30, 30, 90, -40)]],
    [arc(52, 38, 22, 33, 0, 360), arc(46, 102, 27, 34, 0, 360)]],
  9: [[arc(46, 42, 34, 37, 0, 360), [[80, 34], [72, 136]]], [[...arc(48, 40, 32, 35, -10, -360), [82, 60], ...arc(46, 98, 36, 38, 0, 140)]], [[...arc(50, 38, 30, 34, 0, -350), [60, 136]]]],
};

/** Převede tahy na N bodů [x, y, směr], vystředěných a s jednotnou velikostí. */
function cloud(strokes, tilt = 0) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const ink = strokes.map(p => p.map(([x, y]) => [x * c - y * s, x * s + y * c]));
  const len = ink.map(p => p.reduce((n, q, i) => i ? n + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0));
  const total = len.reduce((a, b) => a + b, 0);
  if (!total) return null;
  const pts = [];
  const step = total / N;
  let need = step / 2;
  for (const p of ink) for (let i = 1; i < p.length; i++) {
    const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], d = Math.hypot(dx, dy);
    if (!d) continue;
    let at = need;
    for (; at <= d; at += step) pts.push([p[i - 1][0] + dx * at / d, p[i - 1][1] + dy * at / d, dx / d, dy / d]);
    need = at - d;
  }
  // Směr čáry vyhlazený ze sousedů, aby ho nerušilo chvění ruky.
  const x = pts.map(p => p[0]), y = pts.map(p => p[1]);
  const x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
  const size = Math.max(x1 - x0, y1 - y0) || 1;
  return pts.map(p => [(p[0] - (x0 + x1) / 2) / size, (p[1] - (y0 + y1) / 2) / size, p[2], p[3]]);
}
const TURN = .07;
function half(A, B, cut) {
  let sum = 0;
  for (const a of A) {
    let best = 9;
    for (const b of B) {
      const dx = a[0] - b[0], dy = a[1] - b[1], cos = a[2] * b[2] + a[3] * b[3];
      const d = dx * dx + dy * dy + TURN * (1 - cos * cos);
      if (d < best) best = d;
    }
    sum += best;
    if (sum > cut) return 9;
  }
  return sum / A.length;
}
const LIBRARY = Object.entries(SHAPES).flatMap(([d, all]) => all.flatMap(s => [-.16, 0, .16].map(a => [+d, cloud(s, a)])));

// Rychlý tah má jen pár bodů. Před vyhlazením se proto zahustí, jinak by zmizely rohy.
const dense = strokes => {
  const all = strokes.flat(), span = k => Math.max(...all.map(p => p[k])) - Math.min(...all.map(p => p[k]));
  const step = Math.max(span(0), span(1)) / 50 || 1;
  return strokes.map(p => {
    const out = [p[0]];
    for (let i = 1; i < p.length; i++) {
      const n = Math.max(1, Math.round(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / step));
      for (let j = 1; j <= n; j++) out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * j / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * j / n]);
    }
    return out;
  });
};
const smooth = p => p.length < 5 ? p : p.map((q, i) => {
  const a = p[Math.max(0, i - 2)], b = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)], d = p[Math.min(p.length - 1, i + 2)];
  return [(a[0] + b[0] + q[0] + c[0] + d[0]) / 5, (a[1] + b[1] + q[1] + c[1] + d[1]) / 5];
});

/**
 * strokes: [[[x, y], …], …], own: vzory dítěte [[číslice, tahy], …]
 * Vrací { digit, score } (menší skóre = větší jistota), nebo null u tečky či prázdna.
 */
export function recognize(strokes, own = []) {
  const ink = strokes.filter(p => p.length > 1);
  if (!ink.length) return null;
  const me = cloud(dense(ink).map(smooth));
  if (!me || me.length < 8) return null;
  const score = {};
  for (const [d, t] of [...LIBRARY, ...own.map(([d, s]) => [d, cloud(s)])]) {
    if (!t) continue;
    const v = half(me, t, 9) + half(t, me, 9);
    if (!(score[d] <= v)) score[d] = v;
  }
  const [digit, s] = Object.entries(score).sort((a, b) => a[1] - b[1])[0];
  return { digit: +digit, score: s };
}
/** Úsporná podoba tahů k uložení. */
export const compact = strokes => strokes.filter(p => p.length > 1).map(p => {
  const n = Math.min(p.length, 18);
  return Array.from({ length: n }, (_, i) => p[Math.round(i * (p.length - 1) / (n - 1))].map(Math.round));
});
export { SHAPES };
