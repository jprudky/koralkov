import test from 'node:test';
import assert from 'node:assert/strict';
import { recognize, compact, SHAPES as DIGITS } from '../js/digits.js';
import { flight, place, length, SHAPES } from '../js/shapes.js';

// Opakovatelná náhoda
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Roztřesená dětská ruka: zkosení, jiné proporce, vlnění a otočený směr tahu. */
function wobble(strokes, r, k = 1) {
  const sx = 1 + (r() - .5) * .3 * k, sy = 1 + (r() - .5) * .2 * k, sh = (r() - .5) * .3 * k, f = .03 + r() * .03, p = r() * 6, q = r() * 6;
  const out = strokes.map(s => {
    const d = [];
    for (let i = 1; i < s.length; i++) for (let j = 0; j < 8; j++) {
      const x = s[i - 1][0] + (s[i][0] - s[i - 1][0]) * j / 8, y = s[i - 1][1] + (s[i][1] - s[i - 1][1]) * j / 8;
      d.push([x * sx + y * sh + 4 * k * Math.sin(y * f + p), y * sy + 4 * k * Math.sin(x * f + q)]);
    }
    d.push(s.at(-1));
    return r() < .3 ? d.reverse() : d;
  });
  return r() < .3 ? out.reverse() : out;
}
test('číslice pozná i od roztřesené ruky', () => {
  const r = seeded(7), bad = {};
  let ok = 0, n = 0;
  for (const [d, all] of Object.entries(DIGITS)) for (const s of all) for (let i = 0; i < 30; i++) {
    const got = recognize(wobble(s, r))?.digit; n++;
    if (got === +d) ok++; else bad[`${d}→${got}`] = (bad[`${d}→${got}`] || 0) + 1;
  }
  console.log(`# číslice: ${(100 * ok / n).toFixed(1)} %`, JSON.stringify(bad));
  assert.ok(ok / n > .97, JSON.stringify(bad));
});
test('číslice pozná i z rychlého tahu o pár bodech', () => {
  for (const [d, all] of Object.entries(DIGITS)) for (const s of all) assert.equal(recognize(s)?.digit, +d);
});
test('tečka není číslice, vlastní vzor se naučí', () => {
  assert.equal(recognize([]), null);
  assert.equal(recognize([[[5, 5]]]), null);
  const odd = wobble([[[0, 0], [0, 60], [60, 60], [60, 0], [0, 0], [60, 60]]], () => .5, 0);
  const own = JSON.parse(JSON.stringify(compact(odd)));
  assert.equal(recognize(odd, [[7, own]]).digit, 7);
});
test('tvary se vejdou na plochu a let má pět částí', () => {
  for (const n of Object.keys(SHAPES)) for (const [w, h] of [[340, 300], [1090, 420], [700, 760]])
    for (const l of place(n, w, h)) { assert.ok(length(l) > 100); for (const [x, y] of l) assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, n); }
  for (const small of [true, false]) { const f = flight(small); assert.equal(f.length, 5); assert.equal(f.at(-1), 'free'); f.slice(0, 4).forEach(x => assert.ok(SHAPES[x], x)); }
});
