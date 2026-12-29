import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { langs, setLang, readable, detect, t } from '../js/i18n/index.js';

const shape = o => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? shape(v).map(x => `${k}.${x}`) : [k]).sort();
test('všechny jazyky mají stejné texty', () => {
  const skip = k => k !== 'groupFirst';
  for (const l of Object.values(langs)) {
    assert.deepEqual(shape(l).filter(skip), shape(langs.cs).filter(skip), l.name);
    for (const g of Object.values(l.games)) assert.equal(g.levels.length, 3);
  }
});
test('čísla slovy', () => {
  const want = {
    cs: [[14, 'čtrnáct'], [42, 'čtyřicet dva'], [100, 'sto']], en: [[42, 'forty-two'], [100, 'one hundred']],
    es: [[22, 'veintidós'], [31, 'treinta y uno'], [100, 'cien']], de: [[21, 'einundzwanzig'], [17, 'siebzehn'], [60, 'sechzig'], [42, 'zweiundvierzig']],
    uk: [[42, 'сорок два'], [90, 'дев’яносто'], [19, 'дев’ятнадцять']],
  };
  for (const id in want) for (const [n, w] of want[id]) assert.equal(langs[id].words(n), w);
  for (const l of Object.values(langs)) assert.equal(new Set(Array.from({ length: 101 }, (_, n) => l.words(n))).size, 101, l.name);
});
test('předčítaný text nemá číslice ani díry', () => {
  for (const id in langs) {
    setLang(id);
    for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++)
      for (const x of [t.correct(t.spoken.mul(a, b), a * b), t.spoken.add(a, b) + '.', t.spoken.sub(a, b) + '.', t.k.step(t.k.is(t.spoken.mul(a, b), a * b), t.spoken.mul(a, b)), t.k.stake(a % 3)]) {
        const s = readable(Array.isArray(x) ? x[1] : x);
        assert.doesNotMatch(s, /\d|undefined|NaN/, s);
      }
  }
  setLang('cs');
  assert.equal(readable('3 plus 2.'), 'tři plus dva.');
});
test('jazyk podle zařízení', () => {
  assert.equal(detect(['uk-UA']), 'uk'); assert.equal(detect(['sk-SK']), 'cs'); assert.equal(detect(['fr-FR', 'de-AT']), 'de'); assert.equal(detect(['fr-FR']), 'en');
});
test('offline režim zná všechny skripty', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of readdirSync(new URL('../js', import.meta.url), { recursive: true })) if (f.endsWith('.js')) assert.ok(sw.includes(`'${f.slice(0, -3)}'`), f);
});
