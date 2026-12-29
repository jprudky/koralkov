import test from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, weekKey, weekSum, lastWeek, monthSum, yearSum, revealed, bonus, pickMath, today, surprise, TILES } from '../js/day.js';
import { tales, SERIAL, RIDDLES, ART, split } from '../js/tales/index.js';
import { supports, layout } from '../js/glyphs.js';
const D = (y, m, d, h = 12) => new Date(y, m - 1, d, h);

test('týden začíná pondělím, i přes přelom roku a změnu času', () => {
  assert.equal(weekKey(D(2026, 12, 20, 23)), '2026-12-14'); assert.equal(weekKey(D(2026, 12, 21, 0)), '2026-12-21');
  assert.equal(weekKey(D(2027, 1, 1)), '2026-12-28'); assert.equal(weekKey(D(2027, 3, 28)), '2027-03-22');
  const log = { '2026-12-13': 5, '2026-12-14': 10, '2026-12-20': 20, '2026-12-21': 40, '2027-01-01': 7 };
  assert.equal(weekSum(log, D(2026, 12, 16)), 30); assert.equal(weekSum(log, lastWeek(D(2026, 12, 16))), 5);
  assert.equal(monthSum(log, 2026, 11), 75); assert.equal(yearSum(log, 2026), 75); assert.equal(yearSum(log, 2027), 7);
});
test('obrázek se odkrývá po deseti a nikdy víc než celý', () => {
  assert.equal(revealed(9).size, 0); assert.equal(revealed(55).size, 5); assert.equal(revealed(300).size, TILES); assert.equal(revealed(9999).size, TILES);
});
test('nový den začne novou výpravu, stejný den ji nechá být', () => {
  const s = { retry: {}, done: {} }, ids = ['add', 'sub', 'mul'];
  const a = today(s, D(2026, 12, 15), ids); a.done.push('math');
  assert.equal(today(s, D(2026, 12, 15, 23), ids), a);
  assert.deepEqual(today(s, D(2026, 12, 16, 0), ids).done, []);
});
test('počítání dne: střídá hry a vrací se k tomu, co nešlo', () => {
  const ids = ['add', 'sub', 'mul'], seen = new Set();
  for (let i = 1; i <= 6; i++) { const m = pickMath({ retry: {}, done: {} }, D(2026, 12, i), ids); seen.add(m.game); assert.equal(m.level, 1); }
  assert.equal(seen.size, 3);
  const two = [1, 2].map(i => pickMath({ retry: { sub2: [[14, 8]], add1: [] }, done: {} }, D(2026, 12, i), ids));
  assert.ok(two.some(m => m.game === 'sub' && m.level === 2));
  const all = Object.fromEntries(ids.flatMap(g => [1, 2, 3].map(l => [g + l, 1])));
  for (let i = 1; i < 60; i++) { const m = pickMath({ retry: {}, done: all }, D(2026, 1, i), ids); assert.ok(m.level >= 1 && m.level <= 3); }
  assert.equal(bonus(D(2026, 12, 19)), 20); assert.equal(bonus(D(2026, 12, 18)), 10);
  for (let i = 1; i < 8; i++) assert.ok(['riddle', 'mission', 'joke', 'sleuth'].includes(surprise(D(2026, 12, i))) && ['riddle', 'mission', 'robot', 'sleuth'].includes(surprise(D(2026, 12, i), true)));
});
test('denní obsah je ve všech jazycích úplný a dá se napsat', () => {
  assert.equal(SERIAL.length, 28); for (const a of [...SERIAL.map(s => s[0]), ...RIDDLES]) assert.ok(ART[a], a);
  for (const [id, x] of Object.entries(tales)) {
    assert.equal(x.serial.pages.length, 28, id); assert.equal(x.serial.chapters.length, 4); assert.equal(x.missions.length, 24, id); assert.equal(x.riddles.length, RIDDLES.length, id);
    for (const p of x.serial.pages) { assert.match(p, /^[^{}]*\{[^{} ]+\}[^{}]*$/, p); const w = split(p)[1]; assert.ok(supports(w), w); for (const s of [0, 1, 2]) assert.ok(layout(w, s).w > 0); }
  }
});
test('dayKey je místní datum', () => assert.equal(dayKey(D(2026, 1, 5, 0)), '2026-01-05'));
