import test from 'node:test';
import assert from 'node:assert/strict';
import { tales, split, SCENES, ART } from '../js/tales/index.js';
import { langs } from '../js/i18n/index.js';
import { layout, supports, alphabet } from '../js/glyphs.js';

test('každý jazyk má stejně slov, vět, knížek a vtipů', () => {
  assert.deepEqual(Object.keys(tales), Object.keys(langs));
  for (const [id, x] of Object.entries(tales)) {
    assert.equal(x.words.length, 16, id); assert.equal(x.sentences.length, 8, id); assert.equal(x.jokes.length, 10, id); assert.equal(x.stories.length, SCENES.length, id);
    x.jokes.forEach(j => assert.equal(j.length, 2));
    assert.equal(x.unicornJokes.length, 10, id); x.unicornJokes.forEach(j => { assert.equal(j.length, 2); assert.doesNotMatch(j.join(' '), /dra[kč]|dragon|drach|дракон/i); });
    x.stories.forEach(([name, pages]) => { assert.ok(name); assert.equal(pages.length, 5); pages.forEach(p => assert.match(p, /^[^{}]*\{[^{} ]+\}[^{}]*$/, p)); });
  }
  for (const s of SCENES) for (const [pic] of s.pages) assert.ok(ART[pic], pic);
});
test('vše, co se má psát, umí všechna písma', () => {
  for (const [id, x] of Object.entries(tales)) {
    const abc = alphabet(id);
    for (const w of [...x.words, ...x.sentences, ...abc, ...abc.map(c => c === 'ß' ? c : c.toUpperCase()), ...x.stories.flatMap(s => s[1].map(p => split(p)[1]))]) {
      assert.ok(supports(w), `${id}: ${w}`);
      for (const s of [0, 1, 2]) { const g = layout(w, s); assert.ok(g.w > 0 && g.strokes.length); assert.ok(g.strokes.flat(2).every(Number.isFinite), w); }
    }
  }
});
test('psací písmo drží slovo v jednom tahu, háčky až po něm', () => {
  assert.equal(layout('les', 2).strokes.length, 1);
  assert.equal(layout('míč', 2).strokes.length, 3);
  assert.equal(layout('i', 0).strokes.length, 2);
  assert.equal(layout('í', 0).strokes.length, 2);
});
