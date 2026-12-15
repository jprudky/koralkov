import test from 'node:test';
import assert from 'node:assert/strict';
import { words, readable } from '../js/czech.js';
import { games } from '../js/games/index.js';

test('čísla slovy', () => {
  assert.equal(words(0), 'nula'); assert.equal(words(14), 'čtrnáct'); assert.equal(words(20), 'dvacet');
  assert.equal(words(42), 'čtyřicet dva'); assert.equal(words(100), 'sto');
});
test('číslo před tečkou se nečte jako řadová číslovka', () => {
  assert.equal(readable('3 plus 2.'), 'tři plus dva.');
  for (const g of games) for (const [a, b] of g.candidates(3, { max: 100, tables: [1, 5, 10] }))
    assert.doesNotMatch(readable(`${g.spoken(a, b)} je ${g.solve(a, b)}.`), /\d|undefined/);
});
