// Hudba a výtvarka: písničky, míchání barev, předkreslené začátky. Čistá logika bez DOM, viz tests/arts.test.js.

/* ---------- Hudba ---------- */
export const BELLS = ['#e2382f', '#f07f1f', '#ffc629', '#2faa4c', '#2bb3b8', '#1d66ad', '#8a56c9', '#e2382f'];
const tune = s => s.trim().split(/\s+/).map(x => { const [n, l] = x.split(':'); return [+n, +(l || 1)]; });
/** Lidové a dávno volné melodie. Číslo = zvonek 0–7 (c až c), za dvojtečkou délka v dobách. */
export const SONGS = [
  { id: 'cat', art: 'cat', notes: tune('0 1 2 3 4 4 5 5 4:2 5 5 4:2 3 3 3 3 2 2 1 1 4:2 3 3 3 3 2 2 1 1 0:2') },
  { id: 'star', art: 'star', notes: tune('0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2 4 4 3 3 2 2 1:2 4 4 3 3 2 2 1:2 0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2') },
  { id: 'jacob', art: 'moon', notes: tune('0 1 2 0 0 1 2 0 2 3 4:2 2 3 4:2 4:.5 5:.5 4:.5 3:.5 2 0 4:.5 5:.5 4:.5 3:.5 2 0 0 4 0:2 0 4 0:2') },
  { id: 'bells', art: 'bell', notes: tune('2 2 2:2 2 2 2:2 2 4 0:1.5 1:.5 2:4 3 3 3:1.5 3:.5 3 2 2 2:.5 2:.5 2 1 1 2 1:2 4:2') },
  { id: 'joy', art: 'sun', notes: tune('2 2 3 4 4 3 2 1 0 0 1 2 2:1.5 1:.5 1:2 2 2 3 4 4 3 2 1 0 0 1 2 1:1.5 0:.5 0:2') },
];
export const SHAPES = ['up', 'down', 'hill', 'valley'];
/** Krátká melodie daného tvaru. */
export function melody(shape, little, rnd = Math.random) {
  const pick = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  if (little) { const a = pick(0, 1), up = [a, a + 2, a + 4, a + 6]; return shape === 'up' ? up : up.reverse(); }
  const gap = pick(1, 2), a = pick(0, 7 - gap * 2);
  if (shape === 'up' || shape === 'down') { const up = [a, a + gap, a + 2 * gap]; return shape === 'up' ? up : up.reverse(); }
  const low = pick(0, 7 - gap - 1), high = low + gap + 1;
  return shape === 'hill' ? [low, high, low] : [high, low, high];
}
export const PENTA = [0, 1, 2, 4, 5];

/* ---------- Barvy ---------- */
export const PIGMENT = { y: [255, 215, 30], r: [240, 50, 90], b: [45, 110, 200], w: [255, 255, 255] };
/** Míchání jako u temper: žlutá a modrá dá zelenou. drops = { y: 2, b: 1 } */
export function mix(drops) {
  const n = Object.values(drops).reduce((a, b) => a + b, 0);
  if (!n) return null;
  return [0, 1, 2].map(i => Math.round(Math.exp(Object.entries(drops).reduce((s, [k, d]) => s + Math.log(PIGMENT[k][i]) * d / n, 0))));
}
export const hex = rgb => '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('');
const share = d => { const n = Object.values(d).reduce((a, b) => a + b, 0); return k => (d[k] || 0) / n; };
/** Stejný poměr = stejná barva, i když je kapek dvakrát tolik. */
export const matches = (a, b) => { const p = share(a), q = share(b); return Object.keys(PIGMENT).every(k => Math.abs(p(k) - q(k)) < .001); };
/** Které barvy je proti cíli nejvíc málo. */
export const lacking = (mine, goal) => { const p = share(mine), q = share(goal); return Object.keys(PIGMENT).sort((a, b) => (q(b) - p(b)) - (q(a) - p(a)))[0]; };
const EASY = [{ y: 1, r: 1 }, { y: 1, b: 1 }, { r: 1, b: 1 }];
const MORE = [{ y: 2, r: 1 }, { y: 1, r: 2 }, { y: 2, b: 1 }, { y: 1, b: 2 }, { r: 2, b: 1 }, { r: 1, b: 2 }, { r: 1, w: 2 }, { b: 1, w: 2 }, { y: 1, r: 1, w: 1 }, { y: 1, b: 1, w: 2 }, { r: 1, b: 1, w: 2 }, { y: 1, r: 1, b: 1 }, { y: 3, r: 1 }, { y: 3, b: 1 }];
const some = (list, n, rnd) => { const a = [...list], out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };
export const recipes = (little, rnd = Math.random) => little ? some(EASY, 3, rnd) : [...some(EASY, 1, rnd), ...some(MORE, 4, rnd)];

/* ---------- Kresba ---------- */
const ring = (x, y, r, a = 0, b = 360) => Array.from({ length: 41 }, (_, i) => { const q = (a + (b - a) * i / 40) * Math.PI / 180; return [x + r * Math.cos(q), y + r * Math.sin(q)]; });
/** Začátky k dokreslení na papíře 1000 × h. Pořadí odpovídá textům v t.a.prompts. */
export const starters = h => [
  [ring(330, h * .66, 95), ring(670, h * .66, 95)],
  [ring(500, h * .5, 170)],
  [[[310, h * .46], [500, h * .2], [690, h * .46], [310, h * .46]]],
  [Array.from({ length: 41 }, (_, i) => [100 + i * 20, h * .36 + 45 * Math.sin(i / 3.2)])],
  [[[240, h * .45], [305, h * .57], [370, h * .45], [435, h * .57], [500, h * .45], [565, h * .57], [630, h * .45], [695, h * .57], [760, h * .45]]],
  [Array.from({ length: 81 }, (_, i) => [500 + (12 + i * 1.6) * Math.cos(i / 5), h * .5 + (12 + i * 1.6) * Math.sin(i / 5)])],
  [[[400, h * .2], [600, h * .2], [600, h * .2 + 180], [400, h * .2 + 180], [400, h * .2]]],
  [ring(500, h * .68, 260, 180, 360)],
].map(lines => lines.map(l => l.flat().map(Math.round)));
/** Kopie bodu při zrcadlení: 0 žádná, 1 motýl, 6 mandala. Vrací funkce [x, y] → [x, y]. */
export function copies(n, h) {
  const cx = 500, cy = h / 2;
  if (!n) return [(x, y) => [x, y]];
  if (n === 1) return [(x, y) => [x, y], (x, y) => [1000 - x, y]];
  return Array.from({ length: n * 2 }, (_, i) => { const a = Math.floor(i / 2) * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), m = i % 2 ? -1 : 1; return (x, y) => { const u = (x - cx) * m, v = y - cy; return [cx + u * c - v * s, cy + u * s + v * c]; }; });
}
