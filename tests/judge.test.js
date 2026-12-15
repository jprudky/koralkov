import test from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../js/judge.js';
import { layout, alphabet } from '../js/glyphs.js';
import { tales, split } from '../js/tales/index.js';

const len = l => l.reduce((n, q, i) => i ? n + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0);
/** Jen první část psaní (podíl délky všech tahů). */
function part(strokes, share) {
  let rest = strokes.reduce((n, l) => n + len(l), 0) * share;
  const out = [];
  for (const l of strokes) {
    if (rest <= 0) break;
    const p = [l[0]];
    for (let i = 1; i < l.length && rest > 0; i++) { p.push(l[i]); rest -= Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); }
    out.push(p);
  }
  return out;
}
const wobble = (s, a) => s.map(l => l.map(([x, y]) => [x + a * Math.sin(y / 13 + 1), y + a * Math.sin(x / 17)]));
const jobs = Object.entries(tales).flatMap(([id, x]) => [...alphabet(id).map(c => c === 'ß' ? c : `${c.toUpperCase()} ${c}`), ...x.words, ...x.stories.flatMap(s => s[1].map(p => split(p)[1])), ...x.sentences.flatMap(s => s.split(' '))]);

test('celé písmeno i slovo uzná, i roztřesené; po cestě i bez ní', () => {
  const miss = [];
  let n = 0;
  for (const w of new Set(jobs)) for (const s of [0, 1, 2]) {
    const m = layout(w, s).strokes;
    n++;
    assert.ok(judge(m, wobble(m, 6), true).whole, `cesta ${w} ${s}`);
    if (!judge(m, wobble(m, 5).map(l => l.map(([x, y]) => [x * .6 + 80, y * .7 + 20])), false).whole) miss.push(`${w}/${s}`);
  }
  console.log(`# volně neuznáno ${miss.length} z ${n}`, miss.slice(0, 15).join(' '));
  assert.ok(miss.length / n < .02);
});
test('nedopsané neuzná', () => {
  const early = { true: [], false: [] };
  let n = 0;
  for (const w of new Set(jobs)) for (const s of [0, 1, 2]) for (const share of [.3, .5, .7, .8]) {
    const m = layout(w, s).strokes, p = part(m, share);
    n++;
    for (const g of [true, false]) if (judge(m, p, g, 17).whole) early[g].push(`${w}/${s}/${share}`);
  }
  console.log(`# předčasně: cesta ${early.true.length}, volně ${early.false.length} z ${n}`, early.true.slice(0, 12).join(' '), '|', early.false.slice(0, 20).join(' '));
  assert.equal(early.true.length, 0);
  assert.ok(early.false.length / n < .03);
});
test('chybějící příčka se pozná', () => {
  for (const w of ['t', 'н', 'сон', 'Bett', 'A', 'H', 'f', 'E']) { const m = layout(w, 0).strokes; assert.ok(!judge(m, m.slice(0, -1), true, 17).whole, w); }
});
test('chybějící háček, čárka nebo tečka se pozná', () => {
  for (const w of ['míč', 'loď', 'strom i', 'já', 'kůň']) for (const s of [0, 1, 2]) {
    const m = layout(w, s).strokes, i = m.findLastIndex(l => len(l) < 40);
    if (i < 0) continue;
    assert.ok(!judge(m, m.filter((_, j) => j !== i), true, 17).whole, `${w} ${s}`);
  }
});
