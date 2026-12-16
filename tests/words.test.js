import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, round, starters, letters } from '../js/words.js';
import { tales, ART } from '../js/tales/index.js';
import { langs, setLang, t } from '../js/i18n/index.js';
import { supports, layout, alphabet } from '../js/glyphs.js';

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
test('předškolní slova mají obrázky a hry jsou vždy řešitelné', () => {
  for (const [id, x] of Object.entries(tales)) {
    const all = parse(x.pics), r = rnd(5);
    assert.equal(all.length >= 28, true, id);
    for (const w of all) { assert.ok(ART[w.id], w.id); assert.ok(supports(w.word), w.word); }
    for (let n = 0; n < 60; n++) for (let level = 0; level < 4; level++) {
      const s = round('sounds', all, level, r);
      assert.equal(s.length, 5, id);
      for (const q of s) { assert.equal(q.choices.length, 3); assert.equal(q.choices.filter(c => c.sound === q.w.sound).length, 1, `${id} ${q.w.word}`); assert.ok(!q.choices.includes(q.w)); assert.equal(new Set(q.choices).size, 3); }
      const y = round('syll', all, level, r);
      assert.equal(y.length, 5); for (const q of y) { assert.ok(q.w, id); if (q.mode === 'order') assert.ok(q.w.parts.length > 1); }
      assert.equal(new Set(y.map(q => q.w)).size, 5, id);
      for (const q of round('build', all, level, r)) { const left = [...q.tiles]; for (const c of letters(q.w.word)) { const i = left.indexOf(c); assert.ok(i >= 0); left.splice(i, 1); } }
      const b = round('read', all, level, r); assert.equal(b.length, 5);
      for (const q of b) assert.equal(new Set(q.choices.map(c => c.id)).size, 3);
    }
    assert.ok(starters(all).length >= 8, id); for (const { c } of starters(all)) assert.ok(layout(c, 2).w > 0);
    for (const n of [...x.names.dragon, ...x.names.unicorn]) { assert.ok(n.length <= 10, n); assert.ok(supports(n), n); }
    for (const c of alphabet(id)) assert.ok(supports(c));
  }
});
test('začíná se krátkými slovy a délka roste', () => {
  const all = parse(tales.cs.pics), r = rnd(9), top = (k, l) => Math.max(...Array.from({ length: 80 }, () => round(k, all, l, r)).flat().map(q => letters(q.w.word).length));
  assert.ok(top('read', 0) <= 4); assert.ok(top('build', 0) <= 4); assert.ok(top('build', 3) > top('build', 0)); assert.ok(top('read', 3) > top('read', 0));
  for (let i = 0; i < 80; i++) for (const q of round('syll', all, 0, r)) assert.ok(q.w.parts.length <= 2);
});
test('v textech s jednorožcem nezůstal drak', () => {
  const dragon = /dra[kč]|drag|drach|дракон/i;
  for (const id of Object.keys(langs)) {
    setLang(id, 'unicorn');
    for (const s of [t.treasure, t.toDragon, t.d.doneToday, t.d.sleep, t.d.hoard, t.d.yawn, t.d.year, t.w.wardrobe, t.w.got('x'), ...t.w.praise, ...Object.values(t.w.paths), t.w.free, t.n.ask, t.n.locked]) assert.doesNotMatch(s, dragon, s);
    assert.equal(t.d.finished, langs[id].d.finished);
  }
  setLang('cs');
});
