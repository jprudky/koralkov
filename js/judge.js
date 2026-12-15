// Kdy je písmeno nebo slovo dopsané. Nehodnotí krásu, jen jestli nic nechybí. Bez DOM.
const size = l => l.reduce((n, q, i) => i ? n + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0);
const total = ls => ls.reduce((n, l) => n + size(l), 0);
const middle = l => { const [x, y, w, h] = box([l]); return [x + w / 2, y + h / 2]; };
const gap = (a, b) => Math.hypot(middle(a)[0] - middle(b)[0], middle(a)[1] - middle(b)[1]);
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
const near = ([x, y], ink, r) => ink.some(l => l.some((b, i) => {
  const a = l[i - 1] || b, dx = b[0] - a[0], dy = b[1] - a[1], n = dx * dx + dy * dy;
  const u = n ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / n)) : 0;
  return Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y) <= r;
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
  const owner = mine.map(m => model.reduce((a, l) => gap(m, l) + Math.abs(size(m) - size(l)) / 2 < gap(m, a) + Math.abs(size(m) - size(a)) / 2 ? l : a));
  let hit = 0, all = 0, whole = total(mine) > total(model) * .83;
  for (const l of model) {
    const pts = samples(l);
    if (size(l) < 40) {                                // tečka, háček, čárka: chce vlastní tah na svém místě
      const ok = mine.some((m, j) => owner[j] === l && size(m) < 110 && gap(m, l) < (guided ? 28 : 36));
      all += pts.length; if (ok) hit += pts.length; else whole = false;
      continue;
    }
    const ok = pts.filter(p => near(p, mine, r)).length;
    hit += ok; all += pts.length;
    if (ok / pts.length < (guided ? .93 : .88) || !pts.slice(-2).some(p => near(p, mine, r * 1.2))) whole = false;
  }
  return { share: hit / all, whole };
}
