import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOP, dreams, FRIENDS, scoop, settle, wait, buy, options, wish, granted, closed, pour, ROUNDS } from '../js/purse.js';
import { ART } from '../js/tales/index.js';
import { langs, readable, setLang } from '../js/i18n/index.js';
import { guides, TOPICS, topicName } from '../js/guide/index.js';

test('rozdělení nic neztratí a peněženka nejde do minusu', () => {
  const p = { fresh: 23, spend: 1, save: 2, give: 0, last: 0 };
  settle(p, { spend: 10, save: 8, give: 5 });
  assert.deepEqual(p, { fresh: 0, spend: 11, save: 10, give: 5, last: 8 });
  assert.equal(buy(p, 'spend', 12), false); assert.equal(p.spend, 11); assert.equal(buy(p, 'spend', 11), true); assert.equal(p.spend, 0);
  assert.equal(wait(p, 60), 7); assert.equal(wait(p, 10), 0); assert.equal(wait({ save: 0, last: 0 }, 60), null);
  let n = 23, k = 0; while (n) { n -= scoop(n); k++; } assert.equal(k, 5);
});
test('na otázku, kolik zbude, jsou tři různé možnosti a jedna správná', () => {
  for (let r = 0; r < 40; r++) for (let i = 0; i < 20; i++) { const o = options(r); assert.equal(new Set(o).size, 3, String(o)); assert.ok(o.includes(r) && o.every(n => n >= 0)); }
});
test('zboží má obrázky a sny jdou splnit', () => {
  for (const id of [...SHOP, ...dreams(), ...FRIENDS.map(id => ({ id }))].map(x => x.id)) assert.ok(ART[id], id);
  for (const little of [true, false]) for (const d of dreams(little)) assert.equal(d.price % 10, 0);
});
test('průvodce pro rodiče je úplný ve všech jazycích', () => {
  for (const id of Object.keys(langs)) {
    for (const k of [...TOPICS.school, ...TOPICS.pre]) {
      assert.ok(topicName(langs[id], k), `${id} ${k}`); assert.equal(guides[id][k].length, 2); guides[id][k].forEach(x => assert.ok(x.length > 40, `${id} ${k}`));
    }
    assert.deepEqual(Object.keys(guides[id]), Object.keys(guides.cs));
    setLang(id); for (const f of FRIENDS) assert.equal(new Set(langs[id].m.needs[f]).size, ROUNDS);
    assert.doesNotMatch(readable(langs[id].m.deal(37, 12)), /\d/);
  }
  setLang('cs');
});
test('darování má konec a hrneček jde vysypat zpět', () => {
  const seen = []; let n = 0;
  for (let w; (w = wish(n)); n++) { assert.ok(!granted(n, w.friend, w.round)); assert.ok(granted(n + 1, w.friend, w.round)); seen.push(w.friend + w.round); }
  assert.equal(n, 12); assert.equal(new Set(seen).size, 12); assert.equal(wish(40), null);
  assert.ok(closed('give', { given: 12, town: [] })); assert.ok(!closed('give', { given: 11, town: [] })); assert.ok(!closed('spend', { given: 99, town: [] }));
  assert.ok(!closed('save', { given: 0, town: [{ id: 'castle' }] })); assert.ok(closed('save', { given: 0, town: dreams().map(d => ({ id: d.id })) }));
  const p = { fresh: 3, spend: 0, save: 20, give: 7, last: 5 }; pour(p, 'save'); pour(p, 'give'); assert.deepEqual(p, { fresh: 30, spend: 0, save: 0, give: 0, last: 5 });
});
