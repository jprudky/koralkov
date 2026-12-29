import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS, SHAPES, melody, mix, matches, lacking, recipes, starters, copies, PIGMENT } from '../js/arts.js';
import { ART } from '../js/tales/index.js';
import { langs } from '../js/i18n/index.js';

test('písničky mají platné tóny, obrázek a název ve všech jazycích', () => {
  for (const s of SONGS) { assert.ok(ART[s.art], s.art); for (const [n, l] of s.notes) assert.ok(n >= 0 && n < 8 && l > 0, s.id); }
  for (const [id, t] of Object.entries(langs)) { assert.equal(t.y.songs.length, SONGS.length, id); assert.equal(t.y.notes.length, 8); assert.equal(t.y.shapes.length, 4); assert.equal(t.y.prompts.length, starters(600).length); }
});
test('melodie má slíbený tvar a vejde se na zvonky', () => {
  for (const little of [true, false]) for (const k of little ? SHAPES.slice(0, 2) : SHAPES) for (let i = 0; i < 200; i++) {
    const m = melody(k, little), d = m.slice(1).map((n, j) => Math.sign(n - m[j])).join();
    assert.ok(m.every(n => n >= 0 && n < 8), String(m));
    assert.match(d, { up: /^1(,1)+$/, down: /^-1(,-1)+$/, hill: /^1,-1$/, valley: /^-1,1$/ }[k]);
  }
});
test('barvy: poměr rozhoduje, žlutá s modrou dá zelenou a recepty se nepletou', () => {
  assert.ok(matches({ y: 2, b: 2 }, { y: 1, b: 1 })); assert.ok(!matches({ y: 2, b: 1 }, { y: 1, b: 1 }));
  const [r, g, b] = mix({ y: 1, b: 1 }); assert.ok(g > r && g > b);
  assert.equal(lacking({ y: 1 }, { y: 1, b: 1 }), 'b'); assert.equal(mix({}), null);
  for (let i = 0; i < 100; i++) for (const little of [true, false]) {
    const list = recipes(little); assert.equal(list.length, little ? 3 : 5);
    for (const [j, a] of list.entries()) { assert.ok(Object.values(a).reduce((x, y) => x + y, 0) <= 6 && Object.keys(a).every(k => PIGMENT[k])); for (const c of list.slice(j + 1)) assert.ok(Math.hypot(...mix(a).map((v, q) => v - mix(c)[q])) > 15, JSON.stringify([a, c])); }
  }
});
test('zrcadlení a předkreslené začátky zůstanou na papíře', () => {
  assert.equal(copies(0, 600).length, 1); assert.deepEqual(copies(1, 600)[1](100, 50), [900, 50]); assert.equal(copies(6, 600).length, 12);
  for (const h of [500, 800, 1300]) for (const lines of starters(h)) for (const p of lines) for (let i = 0; i < p.length; i += 2) assert.ok(p[i] >= 0 && p[i] <= 1000 && p[i + 1] >= 0 && p[i + 1] <= h, `${h} ${p[i]} ${p[i + 1]}`);
});
