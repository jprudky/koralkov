// Písmena jako tahy ve směru psaní. Vlastní kresba, čistá logika bez DOM.
// Linky: 0 horní, 50 střední, 100 základní, 150 spodní.
const BOWL = 'M46 66 C42 54 34 49 25 49 C11 49 3 60 3 75 C3 90 11 101 25 101 C36 101 46 90 46 78';
const P_BOWL = 'C4 60 13 49 26 49 C40 49 48 60 48 75 C48 90 40 101 26 101 C14 101 6 94 4 84';
const O = 'M26 49 C12 49 3 60 3 75 C3 90 12 101 26 101 C40 101 49 90 49 75 C49 60 40 49 26 49';
const ARCH = 'L4 72 C6 58 15 49 26 49 C39 49 44 57 44 70 L44 100';
const BIG_P = 'M5 0 C38 -2 52 8 52 28 C52 48 38 57 5 55';
const BIG_O = 'M38 -1 C16 -1 3 20 3 50 C3 80 16 101 38 101 C60 101 73 80 73 50 C73 20 60 -1 38 -1';
const DOT = x => `M${x} 29 L${x} 31`;

const PRINT = {
  a: [50, BOWL + ' L46 50 L46 100'], b: [52, 'M4 0 L4 100 L4 75 ' + P_BOWL], c: [47, 'M44 60 C40 53 34 49 26 49 C12 49 3 60 3 75 C3 90 12 101 26 101 C34 101 40 97 44 90'],
  d: [50, BOWL + ' L46 0 L46 100'], e: [49, 'M4 75 L46 75 C46 59 38 49 25 49 C12 49 3 60 3 75 C3 91 12 101 26 101 C35 101 41 97 45 91'],
  f: [32, 'M32 4 C18 -3 13 6 13 18 L13 100', 'M0 50 L28 50'], g: [50, BOWL + ' L46 50 L46 122 C46 138 37 146 24 146 C15 146 8 142 4 136'],
  h: [48, 'M4 0 L4 100 ' + ARCH], i: [8, 'M4 50 L4 100', DOT(4)], j: [20, 'M16 50 L16 126 C16 140 10 146 0 143', DOT(16)], k: [42, 'M4 0 L4 100', 'M38 50 L6 78 L40 100'], l: [8, 'M4 0 L4 100'],
  m: [72, 'M4 50 L4 100 L4 70 C6 57 13 49 22 49 C32 49 36 57 36 68 L36 100 L36 70 C38 57 45 49 54 49 C64 49 68 57 68 68 L68 100'], n: [48, 'M4 50 L4 100 ' + ARCH], o: [52, O],
  p: [52, 'M4 50 L4 146 L4 75 ' + P_BOWL], q: [50, BOWL + ' L46 50 L46 146'], r: [30, 'M4 50 L4 100 L4 74 C6 58 14 48 29 50'],
  s: [42, 'M38 58 C34 51 28 49 21 49 C11 49 5 54 5 62 C5 71 13 73 22 75 C32 77 40 80 40 88 C40 96 32 101 21 101 C12 101 6 98 2 91'], t: [32, 'M13 18 L13 86 C13 97 19 102 30 99', 'M0 50 L28 50'],
  u: [48, 'M4 50 L4 78 C4 92 10 101 22 101 C34 101 43 91 44 78 L44 50 L44 100'], v: [44, 'M2 50 L22 100 L42 50'], w: [64, 'M2 50 L17 100 L32 54 L47 100 L62 50'],
  x: [44, 'M3 50 L41 100', 'M41 50 L3 100'], y: [45, 'M3 50 L23 98', 'M43 50 L16 130 C12 141 7 146 0 144'], z: [45, 'M4 50 L40 50 L3 100 L42 100'],
  ß: [52, 'M4 100 L4 26 C4 8 14 -1 26 -1 C38 -1 45 7 45 18 C45 32 28 36 28 46 C28 58 49 60 49 80 C49 94 38 102 22 99'],
  A: [68, 'M34 0 L2 100', 'M34 0 L66 100', 'M14 64 L54 64'], B: [57, 'M5 0 L5 100', 'M5 0 C35 -2 48 6 48 24 C48 42 34 48 5 48 C40 48 54 56 54 74 C54 94 38 101 5 100'],
  C: [69, 'M66 20 C59 6 49 -1 38 -1 C16 -1 3 20 3 50 C3 80 16 101 38 101 C50 101 60 94 66 80'], D: [65, 'M5 0 L5 100', 'M5 0 C44 -2 62 18 62 50 C62 82 44 102 5 100'],
  E: [52, 'M5 0 L5 100', 'M5 0 L48 0', 'M5 48 L42 48', 'M5 100 L50 100'], F: [49, 'M5 0 L5 100', 'M5 0 L48 0', 'M5 48 L42 48'], G: [70, 'M66 20 C59 6 49 -1 38 -1 C16 -1 3 20 3 50 C3 80 16 101 38 101 C56 101 67 88 67 56 L42 56'],
  H: [61, 'M5 0 L5 100', 'M56 0 L56 100', 'M5 48 L56 48'], I: [10, 'M5 0 L5 100'], J: [41, 'M36 0 L36 74 C36 92 29 101 18 101 C9 101 4 95 2 86'], K: [55, 'M5 0 L5 100', 'M50 0 L6 56 L53 100'], L: [48, 'M5 0 L5 100 L46 100'],
  M: [76, 'M5 100 L5 0 L38 62 L71 0 L71 100'], N: [63, 'M5 100 L5 0 L58 100 L58 0'], O: [76, BIG_O], P: [54, 'M5 0 L5 100', BIG_P], Q: [76, BIG_O, 'M48 76 L74 104'],
  R: [56, 'M5 0 L5 100', 'M5 0 C38 -2 52 8 52 27 C52 46 38 54 6 53 L54 100'], S: [58, 'M52 16 C46 4 38 -1 28 -1 C13 -1 4 8 4 24 C4 42 18 45 30 49 C44 53 56 58 56 75 C56 92 44 101 29 101 C16 101 7 95 2 82'],
  T: [64, 'M32 0 L32 100', 'M0 0 L64 0'], U: [62, 'M5 0 L5 66 C5 88 14 101 31 101 C48 101 57 88 57 66 L57 0'], V: [64, 'M2 0 L32 100 L62 0'], W: [92, 'M2 0 L24 100 L46 10 L68 100 L90 0'],
  X: [60, 'M3 0 L57 100', 'M57 0 L3 100'], Y: [60, 'M2 0 L30 50 L58 0', 'M30 50 L30 100'], Z: [60, 'M4 0 L56 0 L3 100 L58 100'],
  '.': [10, 'M5 98 L5 100'], ',': [12, 'M7 98 L3 112'], '!': [10, 'M5 0 L5 74', 'M5 98 L5 100'], '?': [46, 'M4 18 C8 4 16 -1 25 -1 C37 -1 44 8 44 21 C44 42 23 42 23 74', 'M23 98 L23 100'],
  '-': [30, 'M3 74 L27 74'], '’': [10, 'M6 2 L3 16'], '¡': [10, 'M5 50 L5 52', 'M5 74 L5 146'], '¿': [46, 'M23 50 L23 52', 'M23 74 C23 106 3 106 3 126 C3 138 11 146 22 146 C32 146 39 141 43 130'],
  // ukrajinské tiskací
  У: [60, 'M3 0 L31 62', 'M58 0 L28 84 C23 98 14 102 5 96'], б: [52, 'M44 4 C20 6 4 26 4 68 C4 90 12 101 26 101 C40 101 48 91 48 77 C48 62 40 52 27 52 C15 52 6 62 4 74'], в: [48, 'M5 50 L5 100', 'M5 50 C30 48 40 53 40 62 C40 72 28 74 5 74 C34 74 45 79 45 88 C45 98 32 101 5 100'],
  г: [36, 'M5 50 L5 100', 'M5 50 L34 50'], ґ: [36, 'M5 50 L5 100', 'M5 50 L34 50 L34 38'], д: [53, 'M14 50 C14 75 11 90 4 100', 'M14 50 L43 50 L43 100', 'M2 114 L2 100 L51 100 L51 114'],
  є: [47, 'M44 60 C40 53 34 49 26 49 C12 49 3 60 3 75 C3 90 12 101 26 101 C34 101 40 97 44 90', 'M4 75 L33 75'], ж: [60, 'M30 50 L30 100', 'M4 50 L29 76 L2 100', 'M56 50 L31 76 L58 100'],
  з: [44, 'M4 57 C10 50 16 49 22 49 C32 49 38 54 38 62 C38 71 30 74 18 74 C32 74 41 79 41 88 C41 97 33 101 21 101 C12 101 6 97 2 91'], и: [47, 'M5 50 L5 100 L42 50 L42 100'], к: [43, 'M5 50 L5 100', 'M38 50 L7 75 L41 100'],
  л: [47, 'M14 50 C14 80 12 100 1 100', 'M14 50 L42 50 L42 100'], м: [58, 'M5 100 L5 50 L29 92 L53 50 L53 100'], н: [47, 'M5 50 L5 100', 'M42 50 L42 100', 'M5 74 L42 74'], п: [47, 'M5 50 L5 100', 'M5 50 L42 50 L42 100'],
  т: [44, 'M22 50 L22 100', 'M0 50 L44 50'], ф: [70, 'M35 18 L35 146', 'M35 49 C14 49 3 59 3 75 C3 91 14 101 35 101 C56 101 67 91 67 75 C67 59 56 49 35 49'], ц: [50, 'M5 50 L5 100 L48 100 L48 114', 'M42 50 L42 100'],
  ч: [46, 'M5 50 L5 64 C5 80 18 82 41 76', 'M41 50 L41 100'], ш: [69, 'M5 50 L5 100 L64 100 L64 50', 'M35 50 L35 100'], щ: [73, 'M5 50 L5 100 L70 100 L70 114', 'M35 50 L35 100', 'M64 50 L64 100'],
  ь: [45, 'M5 50 L5 100 C30 102 42 96 42 86 C42 75 30 71 5 73'], ю: [72, 'M5 50 L5 100', 'M5 75 L22 75', 'M46 49 C32 49 23 60 23 75 C23 90 32 101 46 101 C60 101 69 90 69 75 C69 60 60 49 46 49'],
  я: [45, 'M40 50 L40 100', 'M40 50 C14 47 5 53 5 63 C5 74 16 78 40 76', 'M22 78 L3 100'], Б: [57, 'M5 0 L5 100', 'M5 0 L48 0', 'M5 46 C40 44 54 54 54 73 C54 94 40 101 5 100'],
};
const SAME = { а: 'a', е: 'e', і: 'i', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', А: 'A', В: 'B', Е: 'E', І: 'I', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', "'": '’', '–': '-' };

// Psací vázané: každý tvar začíná v bodě napojení a končí výběhem do dalšího písmene.
const LOOP = 'M4 72 C18 50 26 26 26 12 C26 4 23 0 19 0 C12 0 8 14 8 34';
const ROUND = 'M38 57 C34 51 28 49 23 49 C10 49 2 62 2 77 C2 92 9 101 18 101 C29 101 38 84 40 52';
const TAIL = 'L40 126 C40 142 34 150 25 150 C16 150 10 144 10 136 C10 124 28 112 54 95';
const JOINED = {
  a: [ROUND + ' L39 88 C39 99 45 103 54 95'], b: [LOOP + ' L8 82 C8 95 14 101 22 101 C34 101 40 88 40 74 C40 66 38 60 35 55 C38 63 46 64 54 58'], c: ['M38 60 C35 52 29 49 23 49 C10 49 2 62 2 77 C2 92 10 101 21 101 C31 101 39 97 46 90'],
  d: [ROUND + ' L40 2 L39 88 C39 99 45 103 54 95'], e: ['M4 82 C20 78 32 68 32 58 C32 51 28 49 23 49 C11 49 4 62 4 78 C4 93 12 101 22 101 C31 101 38 97 45 90'],
  f: ['M8 74 C22 52 31 28 31 12 C31 4 28 0 24 0 C17 0 14 14 14 34 L14 130 C14 142 17 150 21 150 C27 150 30 140 28 128 C26 114 18 104 14 100 C24 102 34 98 44 90'], g: [ROUND + ' ' + TAIL],
  h: [LOOP + ' L8 100 C10 76 18 52 28 50 C37 49 38 58 38 68 L38 88 C38 99 44 103 53 95'], i: ['M8 50 L8 88 C8 99 14 103 23 95', DOT(8)], j: ['M12 50 L12 126 C12 142 6 150 -3 150 C-11 150 -16 144 -16 136 C-16 124 4 112 26 95', DOT(12)],
  k: [LOOP + ' L8 100 C10 78 18 54 28 51 C36 49 40 56 36 64 C32 71 22 75 12 75 C24 76 30 88 35 96 C39 102 46 101 52 94'], l: [LOOP + ' L8 86 C8 99 14 103 24 95'],
  m: ['M6 62 C10 52 14 49 18 51 C21 53 21 58 21 64 L21 100 C22 76 30 51 40 51 C47 51 48 58 48 66 L48 100 C49 76 57 51 67 51 C74 51 75 58 75 66 L75 88 C75 99 81 103 90 95'],
  n: ['M6 62 C10 52 14 49 18 51 C21 53 21 58 21 64 L21 100 C22 76 30 51 41 51 C49 51 50 58 50 66 L50 88 C50 99 56 103 65 95'], o: ['M26 49 C10 49 2 62 2 76 C2 91 9 101 20 101 C32 101 40 90 40 75 C40 60 34 50 26 49 C28 62 42 64 54 57'],
  p: ['M10 50 L10 148 L10 78 C14 60 22 50 32 50 C40 50 41 58 41 67 L41 88 C41 99 47 103 56 95'], q: [ROUND + ' L40 148 C44 130 50 110 58 95'], r: ['M8 58 C8 47 14 45 16 52 C22 60 30 56 35 53 C36 62 32 74 32 86 C32 99 38 103 47 95'],
  s: ['M20 46 C24 60 34 72 34 86 C34 97 26 102 17 101 C10 100 6 96 5 91 C14 101 34 104 48 93'], t: ['M12 14 L12 86 C12 99 18 103 28 95', 'M-1 46 L26 46'], u: ['M8 50 L8 84 C8 96 13 101 20 101 C30 101 38 84 40 52 L40 88 C40 99 46 103 55 95'],
  v: ['M6 60 C10 50 15 48 18 54 C20 62 18 101 24 101 C34 101 42 78 40 60 C39 52 34 50 34 55 C36 64 46 64 54 58'], w: ['M6 60 C10 50 15 48 18 54 C20 62 18 101 25 101 C34 101 40 76 41 52 C41 76 41 101 49 101 C60 101 67 78 65 60 C64 52 59 50 59 55 C61 64 71 64 79 58'],
  x: ['M6 60 C12 48 20 48 24 64 C28 84 32 103 48 93', 'M42 52 L4 100'], y: ['M8 50 L8 84 C8 96 13 101 20 101 C30 101 38 84 40 52 ' + TAIL], z: ['M6 56 C14 46 22 48 28 54 C33 58 36 55 36 52 C34 66 16 88 8 100 C18 90 28 104 38 101 C44 100 48 96 52 92'],
  ß: ['M4 78 C10 40 8 2 26 0 C40 0 40 22 30 40 C44 44 50 60 46 80 C43 96 32 103 22 99 C36 104 50 100 58 94'],
};

const cache = {};
/** Převede zápis M/L/C na body s rozestupem zhruba 3 jednotky. */
export function trace(d) {
  return cache[d] ||= (() => {
    const out = [];
    for (const [, c, args] of d.matchAll(/([MLC])([^MLC]*)/g)) {
      const n = args.trim().split(/\s+/).map(Number);
      if (c === 'M') { out.push([n[0], n[1]]); continue; }
      const [x, y] = out.at(-1), end = n.slice(-2), steps = Math.max(2, Math.ceil((Math.hypot(end[0] - x, end[1] - y) * (c === 'C' ? 1.25 : 1)) / 3));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        out.push(c === 'L' ? [x + (n[0] - x) * t, y + (n[1] - y) * t]
          : [u ** 3 * x + 3 * u * u * t * n[0] + 3 * u * t * t * n[2] + t ** 3 * n[4], u ** 3 * y + 3 * u * u * t * n[1] + 3 * u * t * t * n[3] + t ** 3 * n[5]]);
      }
    }
    return out;
  })();
}
const move = (p, dx, dy = 0) => p.map(([x, y]) => [x + dx, y + dy]);
const cubic = (a, b, c, d) => trace(`M${a.join(' ')} C${b.join(' ')} ${c.join(' ')} ${d.join(' ')}`);

// Znaménka; střed v nule, spodek na y = 0
const MARKS = { '́': ['M-4 0 L7 -14'], '̌': ['M-9 -13 L0 -1 L9 -13'], '̊': ['M0 -15 C-8 -15 -8 -2 0 -2 C8 -2 8 -15 0 -15'], '̈': ['M-8 -8 L-8 -6', 'M8 -8 L8 -6'], '̃': ['M-12 -4 C-8 -14 -2 -12 0 -8 C3 -3 8 -3 12 -12'], '̆': ['M-10 -13 C-8 -2 8 -2 10 -13'] };
const STRETCH = 'гґджийлпфцчшщьюязє';

function lookup(ch) {
  const c = SAME[ch] || ch;
  if (PRINT[c]) return PRINT[c].map((s, i) => i ? trace(s) : s);
  const low = c.toLowerCase();
  if (STRETCH.includes(low) && PRINT[low]) { const [w, ...s] = PRINT[low]; return [w * 1.35, ...s.map(d => trace(d).map(([x, y]) => [x * 1.35, y > 100 ? Math.min(y, 114) : Math.max((y - 50) * 2, -12)]))]; }
  return null;
}
/** Umí písmo tento znak? */
export const supports = text => [...text.normalize('NFD')].every(c => c === ' ' || MARKS[c] || lookup(c));

/** Doplní výběh dole: nespojované písmo. */
function hook(p) {
  const [x, y] = p.at(-1), [x0, y0] = p.at(-4) || p[0];
  if (Math.abs(x - x0) > .5 || y < 99 || y0 > y) return p;
  return [...p.filter(q => !(q[0] === x && q[1] > 87 && p.indexOf(q) > p.length - 8)), ...cubic([x, 87], [x, 99], [x + 5, 103], [x + 14, 95])];
}
const HOOKED = 'adhiklmnu';

/**
 * Rozloží text na tahy. style: 0 tiskací, 1 nespojované, 2 psací vázané.
 * Vrací { strokes: [[x, y], …][], w }. Znaménka a tečky se píší až po slově.
 */
export function layout(text, style = 0) {
  const strokes = [], late = [], lean = [0, .1, .2][style];
  let x = 0, run = null;       // run = rozepsaný spojený tah
  const flush = () => { if (run) strokes.push(run); run = null; strokes.push(...late.splice(0)); };
  let last = null;             // poslední základní písmeno kvůli znaménkům
  for (const c of text.normalize('NFD')) {
    if (c === ' ') { flush(); x += 38; last = null; continue; }
    if (MARKS[c]) {
      if (!last) continue;
      const low = last.ch === last.ch.toLowerCase();
      if (c === '̌' && 'dt'.includes(last.ch)) { late.push(move(trace('M0 2 L-4 18'), last.right + 6)); if (!run) x += 7; continue; }
      if (last.dot) late.splice(late.indexOf(last.dot), 1);
      for (const d of MARKS[c]) late.push(move(trace(d), last.mid, low ? 39 : -9));
      continue;
    }
    if (style === 2 && JOINED[c]) {
      const [core, ...rest] = JOINED[c].map(trace), min = Math.min(...core.filter(p => p[1] < 110).map(p => p[0])), S = core[0];
      const from = run ? run.at(-1) : [x, 100];
      const over = 'acdgoq'.includes(c);
      const ox = Math.max(from[0] + (run ? 13 : 16) - S[0], from[0] + (over ? 12 : 7) - min);
      const body = move(core, ox), goal = over ? [ox + (c === 'o' ? 26 : 21), 49] : body[0];
      const dx = goal[0] - from[0], dy = goal[1] - from[1];
      const join = cubic(from, dy < -20 ? [from[0] + dx * .45, from[1] - 4] : [from[0] + dx * .4, from[1] + 4], dy < -20 ? [goal[0] - dx * (over ? .5 : .12), goal[1] - dy * (over ? .02 : .3)] : [goal[0] - dx * .4, goal[1] - dy * .2], goal);
      run = [...(run || []), ...join.slice(run ? 1 : 0), ...body.slice(over && c === 'o' ? 1 : 0)];
      const extra = rest.map(r => move(r, ox));
      late.push(...extra);
      x = run.at(-1)[0] + 5;
      const tops = body.filter(p => p[1] < 80);
      last = { ch: c, mid: c === 'i' || c === 'j' ? body[0][0] : (Math.min(...tops.map(p => p[0])) + Math.max(...tops.map(p => p[0]))) / 2, right: ox + (c === 'd' ? 40 : 14), dot: 'ij'.includes(c) ? extra[0] : null };
      continue;
    }
    const g = lookup(c);
    if (!g) continue;
    flush();
    const [w, ...parts] = g, placed = parts.map((p, i) => move(style === 1 && !i && HOOKED.includes(c) ? hook(p) : p, x));
    strokes.push(...placed.slice(0, 'iі'.includes(c) || c === 'j' ? 1 : undefined));
    const dot = 'іij'.includes(c) ? placed[1] : null;
    if (dot) late.push(dot);
    last = { ch: c, mid: c === 'j' ? x + 16 : x + w / 2, right: x + w, dot };
    x += w + (style === 2 ? 2 : 16) + (style === 1 && HOOKED.includes(c) ? 5 : 0);
  }
  flush();
  const all = strokes.map(p => p.map(([a, b]) => [a + (100 - b) * lean, b]));
  const xs = all.flat().map(p => p[0]), min = Math.min(...xs), w = Math.max(...xs) - min;
  return { strokes: all.map(p => move(p, -min)), w: Math.max(w, 10) };
}
/** Pořadí písmen podle podobného pohybu ruky. */
export const FAMILIES = {
  latin: ['l', 'i', 't', 'j', 'u', 'c', 'o', 'a', 'd', 'g', 'q', 'e', 's', 'n', 'm', 'h', 'r', 'b', 'p', 'v', 'w', 'y', 'x', 'z', 'k', 'f'],
  uk: ['і', 'ї', 'г', 'ґ', 'т', 'п', 'н', 'и', 'й', 'ц', 'ш', 'щ', 'ч', 'л', 'м', 'д', 'с', 'о', 'а', 'е', 'є', 'б', 'р', 'ф', 'в', 'ь', 'з', 'ю', 'я', 'у', 'х', 'к', 'ж'],
};
export const EXTRA = { cs: ['á', 'č', 'ď', 'é', 'ě', 'í', 'ň', 'ó', 'ř', 'š', 'ť', 'ú', 'ů', 'ý', 'ž'], es: ['á', 'é', 'í', 'ñ', 'ó', 'ú', 'ü'], de: ['ä', 'ö', 'ü', 'ß'], en: [] };
export const alphabet = id => id === 'uk' ? FAMILIES.uk : [...FAMILIES.latin, ...EXTRA[id]];
