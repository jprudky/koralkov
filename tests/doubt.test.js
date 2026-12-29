import test from 'node:test';
import assert from 'node:assert/strict';
import { worked, row, beads, repairs, count, verdicts } from '../js/doubt.js';
import { games } from '../js/games/index.js';
import { ART } from '../js/tales/index.js';
import { langs } from '../js/i18n/index.js';
const calc = ([x, op, y]) => op === 'add' ? x + y : op === 'sub' ? x - y : x * y;
const sound = x => { assert.equal(new Set(x.options).size, x.options.length); assert.ok(x.options.includes(x.right)); assert.ok(x.options.length >= 3); };

test('postup: chybný je právě jeden řádek a zbytek z něj poctivě počítá dál', () => {
  const S = { max: 100, tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] };
  for (const g of games) for (const [a, b] of g.candidates(3, S).filter(([a, b]) => b > 2 && a > 2)) for (const ok of [true, false]) {
    const x = worked(g.id, a, b, ok), wrong = x.parts.map((l, i) => calc(l) === l[3] ? -1 : i).filter(i => i >= 0);
    assert.deepEqual(wrong, ok ? [] : [x.bad], JSON.stringify(x));
    if (ok) assert.equal(x.parts.at(-1)[3], g.solve(a, b)); else { assert.equal(calc(x.parts[x.bad]), x.right); assert.ok(!x.options.includes(x.parts[x.bad][3])); sound(x); assert.notEqual(x.parts.at(-1)[3], g.solve(a, b)); }
  }
});
test('řady: chyba je jen jedna a oprava pravidlo vrátí', () => {
  for (let i = 0; i < 2000; i++) {
    const x = row(i % 2 === 0), even = l => l.slice(1).every((n, j) => n - l[j] === l[1] - l[0]);
    assert.equal(even(x.parts), x.ok); assert.ok(x.parts.every(n => n >= 0));
    if (!x.ok) { sound(x); assert.ok(even(x.parts.with ? x.parts.with(x.bad, x.right) : x.parts.map((n, j) => j === x.bad ? x.right : n))); assert.ok(!x.options.includes(x.parts[x.bad])); }
    const b = beads(i % 2 === 0); assert.ok(b.parts.every(a => ART[a])); if (!b.ok) { assert.notEqual(b.parts[b.bad], b.right); assert.equal(repairs(b.parts), 1, b.parts.join()); sound(b); }
    const c = count(i % 2 === 0); assert.equal(c.said === c.n, c.ok); assert.ok(c.said > 0); if (!c.ok) sound(c);
  }
});
test('v kole je vždy něco správně i špatně', () => { for (let i = 0; i < 300; i++) { const v = verdicts(6), n = v.filter(Boolean).length; assert.equal(v.length, 6); assert.ok(n >= 2 && n <= 3); } });
test('tvrzení jsou úplná ve všech jazycích', () => {
  for (const [id, t] of Object.entries(langs)) {
    assert.equal(t.z.lies.length, 10, id); assert.equal(t.z.truths.length, 6); assert.equal(t.z.little.length, 8);
    for (const [a, wrong, z, right, other] of t.z.lies) { assert.ok(a.endsWith(' ') && z, a); assert.equal(new Set([wrong, right, other]).size, 3); }
    for (const [good, bad, ...art] of t.z.little) { assert.notEqual(good, bad); assert.equal(new Set(art).size, 3); for (const a of art) assert.ok(ART[a], a); }
  }
});
