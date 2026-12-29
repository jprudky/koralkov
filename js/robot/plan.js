// Zadání robotovy dílny. Čistá logika bez DOM, viz tests/robot.test.js.
import { COLOURS, MACHINES } from './machines.js';
import { mix } from '../tasks.js';
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];

/** Jeden krok návodu. done = už namontované díly { díl: barva }. skill 0: barva a díl, 1: i zápor, 2: i odkaz na jiný díl. */
export function step(shop, id, part, done, skill, rnd = Math.random) {
  const rest = Object.keys(MACHINES[id]).filter(p => p !== part), have = Object.keys(done), [name, g] = shop.parts[part];
  const kinds = ['add', ...(skill > 0 ? ['not'] : []), ...(skill > 1 && have.length ? ['same', 'same'] : [])], kind = pick(kinds, rnd);
  const from = kind === 'same' ? pick(have, rnd) : null, colour = from ? done[from] : pick(COLOURS, rnd);
  const others = mix(COLOURS.filter(c => c !== colour), rnd), other = pick(rest, rnd);
  const text = kind === 'add' ? shop.add(shop.colour(colour, g), name)
    : kind === 'not' ? shop.not(name, others[0], others[1], g)
    : shop.same(name, shop.parts[from][0], g, shop.parts[from][1]);
  // U záporu se nabízí jen jedna barva, která vyhovuje.
  const tiles = kind === 'add' ? [[part, colour], [part, others[0]], [other, colour], [other, others[1]]] : [[part, colour], [part, others[0]], [part, others[1]], [other, colour]];
  return { part, colour, text, kind, tiles: mix(tiles, rnd) };
}

export const W = 5, H = 5;
const MOVE = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] };
/** Program pro robota: { start, lines: [{ text, moves }], end }. skill přidá řádek, opakování a návrat. */
export function program(shop, skill, rnd = Math.random) {
  for (;;) {
    const start = [Math.floor(rnd() * W), Math.floor(rnd() * H)], lines = [];
    let [x, y] = start, flat = rnd() < .5, ok = true;
    const inside = () => x >= 0 && y >= 0 && x < W && y < H;
    const run = moves => moves.every(m => { x += MOVE[m][0]; y += MOVE[m][1]; return inside(); });
    const kinds = ['go', 'go', ...(skill > 0 ? [pick(['go', 'loop'], rnd)] : []), ...(skill > 1 ? [pick(['back', 'loop'], rnd)] : [])];
    for (const k of kinds) {
      const d = pick(flat ? ['r', 'l'] : ['u', 'd'], rnd), e = pick(flat ? ['u', 'd'] : ['r', 'l'], rnd), n = 1 + Math.floor(rnd() * 3);
      const last = lines.at(-1)?.moves.at(-1), moves = k === 'go' ? Array(n).fill(d) : k === 'loop' ? [d, e, d, e] : [{ r: 'l', l: 'r', u: 'd', d: 'u' }[last]];
      if (!run(moves)) { ok = false; break; }
      lines.push({ moves, text: k === 'go' ? shop.go(n, d) : k === 'loop' ? shop.loop(d, e) : shop.back }); flat = !flat;
    }
    if (ok && (x !== start[0] || y !== start[1])) return { start, lines, end: [x, y] };
  }
}
/** Zastávky robota po jednotlivých řádcích programu. */
export function trail(p) {
  let [x, y] = p.start;
  return p.lines.map(l => l.moves.map(m => [x += MOVE[m][0], y += MOVE[m][1]]));
}

/** Doplní čísla do slovní úlohy. sets = { add, sub, mul: seznam dvojic }. Vrací { text, right, options, op }. */
export function order(shop, [op, text], sets, rnd = Math.random) {
  const kind = op.slice(0, 3); let [a, b] = pick(sets[kind], rnd);
  if (op === 'mul4') b = 4;
  const right = kind === 'add' ? a + b : kind === 'sub' ? a - b : a * b;
  const fill = text.replace(/\{([ab])((?:\|[^}|]+)*)\}/g, (_, k, forms) => { const n = k === 'a' ? a : b, f = forms.split('|').slice(1); return f.length ? `${n} ${f[Math.min(shop.plural(n), f.length - 1)]}` : n; });
  // Mezi možnostmi je i výsledek špatně zvolené operace.
  const wrong = [kind === 'add' ? Math.abs(a - b) : a + b, right + 1, right - 1, right + 10, right + 2, right + 3].filter((n, i, all) => n > 0 && n !== right && all.indexOf(n) === i);
  return { text: fill, right, op: kind, options: mix([right, ...wrong.slice(0, 3)], rnd) };
}
