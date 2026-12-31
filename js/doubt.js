// Najdi chybu: tvrzení, která někdy sedí a někdy ne. Čistá logika bez DOM, viz tests/doubt.test.js.
// Úloha: { kind, ok, parts, bad: místo chyby nebo -1, right: správná hodnota, options }
import { firstStep, mix } from './tasks.js';
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
const choices = (right, near, not, rnd) => mix([right, ...mix(near.filter((n, i, all) => n > 0 && n !== right && n !== not && all.indexOf(n) === i), rnd).slice(0, 3)], rnd);

/** Postup výpočtu po řádcích [x, op, y, výsledek]. Po chybě se dál počítá s chybným číslem, jako to dělají lidé. */
export function worked(id, a, b, ok, rnd = Math.random) {
  const { p, m, r } = firstStep(id, a, b), slip = v => { const all = [10, -10, 1, -1, 2].map(d => v + d).filter(n => n > 0); return pick(all, rnd); };
  const mul = id === 'mul', n = mul ? 3 : 2, bad = ok ? -1 : Math.floor(rnd() * n), calc = (x, op, y) => op === 'add' ? x + y : op === 'sub' ? x - y : x * y;
  const lines = []; let right = 0;
  for (let i = 0; i < n; i++) {
    const [x, op, y] = mul ? [[p, 'mul', b], [r, 'mul', b], [lines[0]?.[3], 'add', lines[1]?.[3]]][i] : [[a, id, p], [lines[0]?.[3], id, r]][i];
    const v = calc(x, op, y);
    if (i === bad) right = v;
    const shown = i === bad ? slip(v) : v;
    if (shown < 0) return worked(id, a, b, ok, rnd);          // chyba by dál vedla pod nulu
    lines.push([x, op, y, shown]);
  }
  const shown = ok ? 0 : lines[bad][3];
  return { kind: 'worked', ok, id, a, b, parts: lines, bad, right, options: ok ? [] : choices(right, [right + 1, right - 1, right + 10, right - 10, right + 2, right + 3], shown, rnd) };
}

/** Číselná řada s pravidlem. */
export function row(ok, rnd = Math.random) {
  const step = pick([2, 3, 4, 5, 10], rnd), up = rnd() < .65, from = Math.floor(rnd() * 9) + 1;
  const list = Array.from({ length: 6 }, (_, i) => up ? from + i * step : from + (5 - i) * step), bad = ok ? -1 : 1 + Math.floor(rnd() * 4);
  const right = ok ? 0 : list[bad];
  if (!ok) list[bad] = right + pick(step > 2 && right > 2 ? [1, -1, 2] : [1, 3], rnd);
  return { kind: 'row', ok, parts: list, bad, right, options: ok ? [] : choices(right, [right + 1, right - 1, right + 2, right + 3, right + 10], list[bad], rnd) };
}

const SETS = [['sun', 'moon', 'star'], ['bee', 'flower', 'mushroom'], ['fish', 'shell', 'boat'], ['cat', 'dog', 'mouse'], ['car', 'house', 'tree'], ['apple', 'banana', 'strawberry'], ['cow', 'pig', 'sheep'], ['bus', 'train', 'plane'], ['frog', 'snail', 'duck'], ['hat', 'shoe', 'sock'], ['lion', 'bear', 'elephant']];
/** Kolika výměnami jednoho obrázku vznikne pravidelná řada (opakují se dva, nebo tři obrázky). */
export function repairs(list) {
  let n = 0;
  for (let i = 0; i < list.length; i++) for (const x of new Set(list)) {
    if (x === list[i]) continue;
    const l = list.map((y, j) => j === i ? x : y);
    if ([2, 3].some(u => new Set(l.slice(0, u)).size > 1 && l.every((y, j) => y === l[j % u]))) n++;
  }
  return n;
}
/** Obrázková řada pro školku: sluníčko, měsíc, sluníčko, měsíc… */
export function beads(ok, rnd = Math.random) {
  const [a, b, c] = mix(pick(SETS, rnd), rnd), unit = pick([[a, b], [a, b, c], [a, a, b]], rnd), list = Array.from({ length: 6 }, (_, i) => unit[i % unit.length]);
  const bad = ok ? -1 : 2 + Math.floor(rnd() * 4), right = ok ? '' : list[bad];
  if (!ok) list[bad] = pick([a, b, c].filter(x => x !== right && unit.includes(x)), rnd);
  if (!ok && repairs(list) !== 1) return beads(ok, rnd);      // dvě možné opravy by byly nefér
  return { kind: 'beads', ok, parts: list, bad, right, options: ok ? [] : mix([a, b, c], rnd) };
}
/** Kolik jich je? Chyba je vždy v čísle, takže se neukazuje, rovnou se opravuje. */
export function count(ok, rnd = Math.random) {
  const n = 3 + Math.floor(rnd() * 6), said = ok ? n : n + pick(n > 4 ? [1, -1, 2] : [1, 2], rnd), other = [n + 1, n - 1, n + 2, n + 3].filter(x => x !== said);
  return { kind: 'count', ok, art: pick(['fish', 'flower', 'star', 'bee', 'shell', 'ball', 'apple', 'ladybird', 'duck', 'frog', 'snail', 'butterfly'], rnd), n, said, parts: [], bad: -1, right: n, options: ok ? [] : mix([n, said, pick(other, rnd)], rnd) };
}
/** V kole je vždy něco správně i špatně, ale pořadí ani počet se nedá uhodnout. */
export function verdicts(n, rnd = Math.random) { const good = rnd() < .5 ? Math.floor(n / 2) : Math.ceil(n / 2) - 1; return mix(Array.from({ length: n }, (_, i) => i < Math.max(1, good)), rnd); }
