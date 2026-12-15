import test from 'node:test';
import assert from 'node:assert/strict';
import { games } from '../js/games/index.js';
import { makeRound, ROUND } from '../js/tasks.js';
const [add, sub, mul] = games;
const S = (max = 100, tables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) => ({ max, tables });

test('sčítání: přechod přes desítku odpovídá úrovni a součet oboru', () => {
  for (const max of [20, 50, 100]) {
    for (const [a, b] of add.candidates(1, S(max))) assert.ok(a % 10 + b % 10 < 10 && a + b <= max);
    for (const [a, b] of add.candidates(2, S(max))) assert.ok(a % 10 + b % 10 >= 10 && a + b <= max);
  }
});
test('odčítání: rozměňování odpovídá úrovni, výsledek je aspoň 1', () => {
  for (const max of [20, 50, 100]) {
    for (const [a, b] of sub.candidates(1, S(max))) assert.ok(a % 10 >= b % 10 && a - b >= 1 && a <= max);
    for (const [a, b] of sub.candidates(2, S(max))) assert.ok(a % 10 < b % 10 && a - b >= 1 && a <= max);
  }
});
test('násobení: jen zvolené násobilky', () => {
  for (const l of [1, 2, 3]) for (const [n, k] of mul.candidates(l, S(20, [3, 7]))) assert.ok([3, 7].includes(k) && n <= 10);
});
test('každé nastavení dá plné kolo, i s jedinou násobilkou', () => {
  for (const g of games) for (const l of [1, 2, 3]) for (const max of [20, 50, 100]) for (let t = 1; t <= 10; t++)
    for (let i = 0; i < 20; i++) {
      const r = makeRound(g, l, S(max, [t]));
      assert.equal(r.length, ROUND);
      r.forEach((x, j) => { assert.ok(x); if (j) assert.notDeepEqual(x, r[j - 1]); });
    }
});
test('úlohy s chybou se vrací na začátek dalšího kola', () => {
  assert.deepEqual(makeRound(sub, 2, S(20), [[14, 8]])[0], [14, 8]);
  assert.ok(!makeRound(sub, 2, S(20), [[94, 8]]).some(x => x[0] === 94), 'mimo zvolený obor se nevrací');
});
