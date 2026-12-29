import { el, barHTML, fit, wait } from '../beads.js';
import { t } from '../i18n/index.js';
import { tools } from './add.js';
import { mix } from '../tasks.js';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const near = (x, y) => [x + 1, x - 1, y, x + 2, x - 2, x + 3].filter((v, i, all) => v >= 2 && v <= 10 && v !== x && all.indexOf(v) === i);

/** Čtyři příklady k obdélníku: dva správné (oba směry) a dva, které k němu nepatří. */
export function fourPairs(n, k, rnd = Math.random) {
  const no = mix([[n + 1, k], [n, k + 1], [n - 1, k], [n, k - 1], [n, n], [k, k]].filter(([x, y]) => x > 0 && y > 0 && x <= 10 && y <= 10 && x * y !== n * k), rnd)
    .filter(([x, y], i, all) => all.findIndex(([p, q]) => p * q === x * y) === i).slice(0, 2).map(p => rnd() < .5 ? p : [p[1], p[0]]);
  return mix([[n, k], [k, n], ...no], rnd);
}

export default {
  id: 'mul',
  solve: (n, k) => n * k,

  // n řad po k korálcích. 1: nejvýš 5 řad, 2: obdélník a jeho dva příklady, 3: vše
  candidates(level, { tables }) {
    const out = [];
    for (const k of tables) for (let n = 2; n <= (level === 1 ? 5 : 10); n++)
      if (level !== 2 || n !== k) out.push([n, k]);
    return out;
  },

  mount(kit) { return kit.level === 2 ? pairs(kit) : build(kit); },
};

/** Dítě vybírá tyčinku i počet řad podle příkladu. Nic mu nenapoví, kdy přestat. */
function build({ mat, a: n, b: k, say, ready, slip, tone }) {
  const rows = [], bench = el('div', 'bench'), box = el('div', 'rows'), picks = mix([k, ...near(k, n).slice(0, 2)]);
  const bar = tools(picks.map(c => `<button class="stick" data-c="${c}" aria-label="${c}">${barHTML(c)}</button>`).join(''));
  let done = false, sums = false;
  bench.append(box, bar); mat.append(bench);
  const most = Math.min(n + 3, 12), off = fit(mat, Math.max(...picks) + 2.7, () => (done ? n : Math.max(6, rows.length + 1)) * 1.14 + .9, () => bar.offsetHeight + 6);
  const draw = () => {
    box.innerHTML = rows.map((c, i) => `<button class="row ${i === 4 && rows.length > 5 ? 'five' : ''}" data-i="${i}" aria-label="${c}">${barHTML(c)}<i>${sums ? i < rows.length - 1 ? (i + 1) * k : '?' : ''}</i></button>`).join('');
    box.setAttribute('aria-label', t.rowsAria(rows.length, k)); dispatchFit(mat);
  };
  bar.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.c) {
      if (rows.length >= most) { tone(0, .15); return; }
      rows.push(+b.dataset.c); draw(); tone(rows.length + 1);
      if (!calm()) box.lastChild.animate([{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
      return;
    }
    const size = rows.every(c => c === k);
    if (!rows.length || !size || rows.length !== n) { slip(); tone(0, .2); say(!rows.length ? t.k.mulStart : size ? t.k.rowCount : t.k.rowSize); return; }
    done = true; bar.hidden = true; draw(); say(t.mulDone); ready();
  };
  box.onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i !== undefined && !done) { rows.splice(+i, 1); draw(); tone(1, .08); } };   // omyl jde vrátit
  draw(); say(t.k.mulStart);
  return { off, count: show => countRows(box, k, show, () => { sums = true; draw(); }) };
}
const dispatchFit = mat => mat.refit?.();

/** Jeden obdélník, dva příklady: dítě hledá oba a otočení je jen potvrdí. */
function pairs({ mat, a: n, b: k, say, ready, slip, tone, turn, veil, write }) {
  const four = fourPairs(n, k), bench = el('div', 'bench'), box = el('div', 'rows'), bar = el('div', 'tools four', four.map((p, i) => `<button data-i="${i}">${write(...p)}</button>`).join(''));
  let turned = false, found = 0, sums = false;
  bench.append(box, bar); mat.append(bench);
  const big = Math.max(n, k), off = fit(mat, big + 2.7, big * 1.14 + .9, () => bar.offsetHeight + 6);
  const draw = () => {
    const R = turned ? k : n, C = turned ? n : k;
    box.innerHTML = Array.from({ length: R }, (_, i) => `<span class="row ${i === 4 && R > 5 ? 'five' : ''}">${barHTML(C)}<i>${sums ? i < R - 1 ? (i + 1) * C : '?' : ''}</i></span>`).join('');
    box.setAttribute('aria-label', t.rowsAria(R, C));
  };
  bar.onclick = e => {
    const b = e.target.closest('[data-i]:not(.yes)');
    if (!b || found > 1) return;
    const p = four[+b.dataset.i];
    if (p[0] * p[1] !== n * k) { slip(); tone(0, .2); b.disabled = true; say(t.k.pairNo); return; }
    b.classList.add('yes'); found++;
    const want = p[0] !== n;
    if (want !== turned) {
      turned = want; draw();
      if (!calm()) box.animate([{ transform: 'rotate(-90deg) scale(.8)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    }
    turn(turned); tone(found * 3 + 3, .3);
    if (found < 2) { say(t.k.pairOne); return; }
    veil(false); bar.querySelectorAll('button').forEach(x => { x.disabled = !x.classList.contains('yes'); });
    say(t.k.pairBoth); ready();
  };
  veil(true); draw(); say(t.k.pairs);
  return { off, count: show => countRows(box, () => turned ? n : k, show, () => { sums = true; draw(); }) };
}
async function countRows(box, size, show, label) {
  label();
  const C = typeof size === 'function' ? size() : size, all = [...box.children];
  let i = 0;
  for (const r of all) {
    r.firstChild.classList.add('lit'); show(++i * C, i === all.length);
    await wait(900);
    r.firstChild.classList.remove('lit');
  }
}
