import test from 'node:test';
import assert from 'node:assert/strict';
import { divide } from '../js/store.js';

test('starší uložení: školák si nechá všechno, školka jen své', () => {
  const d = divide({ gold: 120, fly: 9, got: ['nose'], done: { add1: 2 }, log: { '2026-12-15': 30 }, pre: { read: 2 }, names: { dragon: { text: 'Rubín' }, unicorn: { text: 'Luna' } }, settings: { world: 'pre', lang: 'cs', sound: false, max: 50, script: 2 } });
  assert.equal(d.school.gold, 120); assert.deepEqual(d.school.got, ['nose']); assert.deepEqual(Object.keys(d.school.names), ['dragon']); assert.deepEqual(d.school.settings.max, { add: 50, sub: 50 });
  assert.deepEqual(d.pre.pre, { read: 2 }); assert.equal(d.pre.names.unicorn.text, 'Luna'); assert.equal(d.pre.gold, undefined); assert.equal(d.pre.trips, 1);
  assert.deepEqual(d.app, { world: 'pre', lang: 'cs', sound: false });
});
test('kdo hrál jen školku, má v ní celý poklad', () => {
  const d = divide({ gold: 50, trips: 1, done: {}, stats: {}, pre: { syll: 1 }, settings: { world: 'pre', lang: 'de' } });
  assert.equal(d.school, null); assert.equal(d.pre.gold, 50); assert.equal(d.pre.trips, 1);
});
test('hráč z doby před školkou je školák', () => {
  const d = divide({ gold: 7, settings: { max: 20 } });
  assert.equal(d.app.world, 'school'); assert.equal(d.app.lang, 'cs'); assert.equal(d.school.gold, 7); assert.equal(d.pre, null);
});
