import test from 'node:test';
import assert from 'node:assert/strict';
import { shops } from '../js/robot/index.js';
import { MACHINES, COLOURS, IDS } from '../js/robot/machines.js';
import { step, program, trail, order, W, H } from '../js/robot/plan.js';
import { games } from '../js/games/index.js';
import { firstStep, makeRound } from '../js/tasks.js';
import { fourPairs } from '../js/games/mul.js';

test('návod: právě jeden díl odpovídá textu, v každém jazyce', () => {
  for (const [l, s] of Object.entries(shops)) for (const id of IDS) for (let i = 0; i < 60; i++) {
    const parts = Object.keys(MACHINES[id]), done = i % 2 ? { [parts[0]]: 'red', [parts[1]]: 'blue' } : {}, x = step(s, id, parts[4], done, i % 3);
    assert.equal(parts.length, 5); assert.doesNotMatch(x.text, /undefined|null|\[/, l);
    assert.equal(new Set(x.tiles.map(String)).size, 4); assert.equal(x.tiles.filter(([p, c]) => p === x.part && c === x.colour).length, 1);
    if (x.kind === 'not') for (const [p, c] of x.tiles) if (p === x.part && c !== x.colour) assert.ok(x.text.includes(s.not('', c, c, 'm').split(' ').at(-1).slice(0, 3)), x.text);
  }
});
test('program nevyjede z plochy a končí jinde, než začal', () => {
  for (let i = 0; i < 600; i++) {
    const p = program(shops.cs, i % 3), way = trail(p).flat();
    assert.deepEqual(way.at(-1), p.end); assert.notDeepEqual(p.start, p.end); assert.equal(p.lines.length, 2 + i % 3);
    for (const [x, y] of way) assert.ok(x >= 0 && y >= 0 && x < W && y < H);
  }
});
test('zakázky: čtyři různé možnosti a jedna správná, čísla sedí na text', () => {
  const S = { max: 100, tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] }, sets = Object.fromEntries(games.map(g => [g.id, g.candidates(3, S)]));
  for (const [l, s] of Object.entries(shops)) {
    assert.equal(s.orders.length, 8); assert.equal(s.diary.length, 10);
    for (const d of s.diary) { assert.equal(d.length, 5); assert.equal(new Set(d.slice(2)).size, 3); }
    for (const o of s.orders) for (let i = 0; i < 50; i++) { const x = order(s, o, sets); assert.doesNotMatch(x.text, /[{}|]|undefined/, l); assert.equal(new Set(x.options).size, 4); assert.ok(x.options.includes(x.right)); }
  }
  assert.match(order(shops.cs, shops.cs.orders[0], { add: [[3, 5]] }).text, /3 šrouby\..*5 šroubů/);
  assert.match(order(shops.uk, shops.uk.orders[0], { add: [[21, 12]] }).text, /21 болт\..*12 болтів/);
  assert.deepEqual(Object.keys(shops.cs), Object.keys(shops.en)); assert.equal(COLOURS.length, 4);
});
test('rada je první krok, ne výsledek', () => {
  for (const g of games) for (const [a, b] of g.candidates(3, { max: 100, tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] })) {
    const { p, m, r } = firstStep(g.id, a, b), full = g.solve(a, b);
    assert.ok(p > 0 && r > 0, `${g.id} ${a} ${b}`); assert.notEqual(m, full);
    assert.equal(g.id === 'add' ? m + r : g.id === 'sub' ? m - r : m + r * b, full);
  }
  assert.deepEqual(firstStep('add', 27, 5), { p: 3, m: 30, r: 2 }); assert.deepEqual(firstStep('sub', 42, 7), { p: 2, m: 40, r: 5 });
});
test('k obdélníku patří právě dva příklady', () => {
  for (let n = 2; n <= 10; n++) for (let k = 1; k <= 10; k++) if (n !== k) for (let i = 0; i < 10; i++) {
    const f = fourPairs(n, k); assert.equal(f.length, 4, `${n} ${k}`); assert.equal(new Set(f.map(String)).size, 4); assert.equal(f.filter(([x, y]) => x * y === n * k).length, 2);
  }
});
test('kdo počítá bez pomoci, dostává těžší úlohy', () => {
  const S = { max: 100, tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] };
  for (let i = 0; i < 40; i++) for (const [a, b] of makeRound(games[0], 3, S, [], Math.random, 3)) assert.ok(a + b > 50);
});
