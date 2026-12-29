// Kdy je písmeno nebo slovo dopsané. Nehodnotí krásu, jen jestli nic nechybí. Bez DOM.
const size = l => l.reduce((n, q, i) => i ? n + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0);
const total = ls => ls.reduce((n, l) => n + size(l), 0);
const samples = l => {
  const out = [l[0]];
  let need = 5;
  for (let i = 1; i < l.length; i++) {
    const [x, y] = l[i - 1], dx = l[i][0] - x, dy = l[i][1] - y, d = Math.hypot(dx, dy);
    let at = need;
    for (; at <= d; at += 5) out.push([x + dx * at / d, y + dy * at / d]);
    need = at - d;
  }
  out.push(l.at(-1));
  return out;
};
const near = ([x, y], ink, r) => ink.some(({ line, x0, y0, x1, y1 }) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r && line.some((b, i) => {
  const a = line[i - 1] || b, dx = b[0] - a[0], dy = b[1] - a[1], n = dx * dx + dy * dy;
  const u = n ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / n)) : 0, p = a[0] + dx * u - x, q = a[1] + dy * u - y;
  return p * p + q * q <= r * r;
}));
const box = ls => { const p = ls.flat(), x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]; };

/**
 * model, ink: tahy v jednotkách písma. guided: psalo se po cestě?
 * reach: tolerance v jednotkách. Vrací { share: 0–1, whole: je vše napsané }.
 */
export function judge(model, ink, guided, reach = 15) {
  if (!ink.length) return { share: 0, whole: false };
  let mine = ink, r = reach;
  if (!guided) {
    // Bez cesty smí být písmo jinde a jinak velké: nejdřív se srovná na velikost předlohy.
    const [mx, my, mw, mh] = box(model), [ix, iy, iw, ih] = box(ink);
    const ky = Math.max(mh, 25) / Math.max(ih, 8), thin = mw < 30;      // I, l, 1: šířka nic neříká
    const kx = thin ? ky : mw / Math.max(iw, 8), skew = kx / ky;
    if (skew > 1.4 || skew < .62) return { share: Math.min(.8, total(ink) / total(model)), whole: false };
    const sx = thin ? mx + mw / 2 - (ix + iw / 2) * kx : mx - ix * kx;
    mine = ink.map(l => l.map(([x, y]) => [x * kx + sx, my + (y - iy) * ky]));
    r = 18;
  }
  // Část čar se jede dvakrát (nožička u a, d, u). Samotné pokrytí by ji přehlédlo, proto i délka.
  // Ke kterému tahu předlohy patří každý napsaný tah (podle místa a délky)
  const facts = l => { const [x, y, w, h] = box([l]); return { line: l, len: size(l), mx: x + w / 2, my: y + h / 2, x0: x, y0: y, x1: x + w, y1: y + h }; };
  const M = model.map(facts), I = mine.map(facts), gap = (a, b) => Math.hypot(a.mx - b.mx, a.my - b.my), far = (m, l) => gap(m, l) + Math.abs(m.len - l.len) / 2;
  const owner = I.map(m => M.reduce((a, l) => far(m, l) < far(m, a) ? l : a));
  let hit = 0, all = 0, whole = total(mine) > total(model) * .83;
  for (const l of M) {
    const pts = samples(l.line);
    if (l.len < 40) {                                // tečka, háček, čárka: chce vlastní tah na svém místě
      const ok = I.some((m, j) => owner[j] === l && m.len < 110 && gap(m, l) < (guided ? 28 : 36));
      all += pts.length; if (ok) hit += pts.length; else whole = false;
      continue;
    }
    const ok = pts.filter(p => near(p, I, r)).length;
    hit += ok; all += pts.length;
    if (ok / pts.length < (guided ? .93 : .88) || !pts.slice(-2).some(p => near(p, I, r * 1.2))) whole = false;
  }
  return { share: hit / all, whole };
}
