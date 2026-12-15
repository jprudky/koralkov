// Uvolňovací tvary. Každý je seznam čar v jednotkovém rámu (šířka = ratio, výška = 1).
const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const TAU = Math.PI * 2;
// Vodorovná řada kliček, vln nebo girland přes celou šířku w
const loops = (k, w, r = .42) => line(k * 26, u => [w * (.12 + .76 * u) + r * w / k * .62 * Math.sin(TAU * k * u), .5 + .42 * Math.cos(TAU * k * u)]);
const waves = (k, w) => line(k * 20, u => [w * (.04 + .92 * u), .5 - .4 * Math.sin(TAU * k * u)]);
const bowls = (k, w) => line(k * 18, u => [w * (.04 + .92 * u), .08 + .84 * Math.abs(Math.sin(Math.PI * k * u))]);
const eight = (cx, w) => line(64, u => [cx + w * .46 * Math.sin(TAU * u), .5 - .42 * Math.sin(2 * TAU * u)]);
const spiral = (cx, r, turns) => line(turns * 30, u => [cx + r * u * Math.cos(TAU * turns * u), .5 + r * u * Math.sin(TAU * turns * u)]);
const row = (lines, dy, h) => lines.map(l => l.map(([x, y]) => [x, dy + y * h]));

export const SHAPES = {
  circle: { ratio: 1, lines: [line(60, u => [.5 - .46 * Math.sin(TAU * u), .5 - .46 * Math.cos(TAU * u)])] },
  spiral: { ratio: 1, lines: [spiral(.5, .47, 3)] },
  eight: { ratio: 1.7, lines: [eight(.85, 1.7)] },
  waves: { ratio: 1.8, lines: [waves(2, 1.8)] },
  loops: { ratio: 1.9, lines: [loops(3, 1.9)] },
  bowls: { ratio: 1.8, lines: [bowls(3, 1.8)] },
  // menší tahy: dvě řady pod sebou
  waves2: { ratio: 2, lines: [...row([waves(4, 2)], 0, .42), ...row([waves(4, 2)], .56, .42)] },
  loops2: { ratio: 2, lines: [...row([loops(6, 2)], 0, .42), ...row([loops(6, 2)], .56, .42)] },
  bowls2: { ratio: 2, lines: [...row([bowls(6, 2)], 0, .42), ...row([bowls(6, 2)], .56, .42)] },
  spiral2: { ratio: 2, lines: [0, 1, 2].map(i => spiral(.34 + i * .66, .28, 3)) },
  eight2: { ratio: 2, lines: [eight(.5, .9), eight(1.5, .9)].map(l => l.map(([x, y]) => [x, .22 + y * .56])) },
};
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
/** Čtyři tvary od nejjednoduššího pohybu a nakonec volný let. */
export const flight = (small, rnd = Math.random) => small
  ? ['waves2', pick(['bowls2', 'spiral2'], rnd), 'loops2', 'eight2', 'free']
  : [pick(['circle', 'spiral'], rnd), 'eight', pick(['waves', 'bowls'], rnd), 'loops', 'free'];

export const length = p => p.reduce((n, q, i) => i ? n + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
/** Umístí tvar do plochy w × h a vrátí čáry v pixelech. */
export function place(name, w, h, share = .84) {
  const s = SHAPES[name], k = Math.min(w * share / s.ratio, h * share);
  return s.lines.map(l => l.map(([x, y]) => [(w - s.ratio * k) / 2 + x * k, (h - k) / 2 + y * k]));
}
/** Bod na čáře ve vzdálenosti d od začátku. */
export function along(p, d) {
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= s && s) return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * d / s, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * d / s, p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]];
    d -= s;
  }
  const [a, b] = p.slice(-2);
  return [...b, b[0] - a[0], b[1] - a[1]];
}
