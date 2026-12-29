import { el, barHTML, fit, flip, wait } from '../beads.js';
import { t } from '../i18n/index.js';

export default {
  id: 'add',
  solve: (a, b) => a + b,

  // 1: bez přechodu přes desítku, 2: s přechodem, 3: obojí
  candidates(level, { max }) {
    const out = [], top = Math.min(max, 99);
    for (let a = 2; a <= top; a++) for (let b = 2; a + b <= top; b++) {
      const over = a % 10 + b % 10 >= 10;
      if (a + b < 6 || (level === 1 && over) || (level === 2 && !over)) continue;
      out.push([a, b]);
    }
    return out;
  },

  // Druhé číslo staví dítě samo ze zásoby. Kolik přidat, se dozví jen z příkladu.
  mount({ mat, a, b, say, ready, slip, tone }) {
    let id = 0, phase = 'lay', nudge = false;
    const make = n => Array.from({ length: n }, () => 'k' + id++);
    const A = { t: make(Math.floor(a / 10)), u: make(a % 10) }, B = { t: [], u: [] };
    const most = Math.min(9 - A.t.length, Math.floor(b / 10) + 2);
    const bench = el('div', 'bench'), root = el('div', 'work'), bar = tools(`<button data-x="t" aria-label="+10">+ ${barHTML(10)}</button><button data-x="u" aria-label="+1">+ <span class="bead"></span></button>`);
    bench.append(root, bar); mat.append(bench);
    const off = fit(mat, 17 + (A.t.length + most) * 1.15, 11, () => bar.offsetHeight);

    const bars = k => k.map(x => barHTML(10, 'v').replace('<span', `<span data-k="${x}"`)).join('');
    const dots = k => k.map(x => `<span class="bead" data-k="${x}"></span>`).join('');
    const draw = () => {
      root.innerHTML = `<div class="pile2"><div class="zone">${bars(A.t)}</div><button class="zone units ${nudge ? 'call' : ''}" data-z="swap" aria-label="${t.unitsAria(A.u.length)}">${dots(A.u)}</button></div>` +
        (phase === 'lay' ? `<span class="plus">+</span><div class="pile2 lay"><button class="zone" data-z="t" aria-label="${t.tensAria(B.t.length)}">${bars(B.t)}</button><button class="zone units" data-z="u" aria-label="${t.unitsAria(B.u.length)}">${dots(B.u)}</button></div>` : '');
      bar.querySelectorAll('[data-x=t],[data-x=u]').forEach(x => { x.hidden = phase !== 'lay'; });
    };
    const finished = () => { phase = 'done'; bar.hidden = true; draw(); say(t.addDone); ready(); };
    bar.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (x === 't' || x === 'u') {
        if (B[x].length >= (x === 't' ? most : 9)) { tone(0, .15); if (x === 'u') say(t.k.nine); return; }
        flip(root, () => { B[x].push(...make(1)); draw(); }); tone(x === 't' ? 2 : 4 + B.u.length);
      } else if (x === 'ok' && phase === 'lay') {
        if (B.t.length * 10 + B.u.length !== b) { slip(); tone(0, .2); say(t.k.wrongNum); return; }
        flip(root, () => { phase = 'swap'; for (const z of ['t', 'u']) A[z].push(...B[z].splice(0)); draw(); }); tone(6, .2);
        if (A.u.length >= 10) say(t.k.joined); else finished();
      } else if (x === 'ok' && phase === 'swap') {
        if (A.u.length >= 10) { slip(); nudge = true; draw(); say(t.k.swapFirst); } else finished();
      }
    };
    root.onclick = e => {
      const z = e.target.closest('[data-z]')?.dataset.z;
      if (phase === 'lay' && (z === 't' || z === 'u') && B[z].length) { flip(root, () => { B[z].pop(); draw(); }); tone(1, .08); }   // omyl jde vrátit
      else if (phase === 'swap' && z === 'swap' && A.u.length >= 10) {
        const first = A.u[0], k = make(1)[0]; nudge = false;
        flip(root, () => { A.u.splice(0, 10); A.t.push(k); draw(); }, { [k]: first });
        tone(9, .3);
      }
    };
    draw();
    say(t.k.addStart);
    return { off, count: show => countGold(root, show) };
  },
};

/** Lišta pod korálky; o tom, že je hotovo, rozhoduje dítě. */
export const tools = html => el('div', 'tools', `${html}<button class="fin" data-x="ok">${t.ok}</button>`);

/** Společné počítání zlatého materiálu: 10, 20, 30, 31, 32… Poslední krok hlásí jako poslední. */
export async function countGold(root, show) {
  let n = 0;
  const all = [...root.querySelectorAll('[data-k]')];
  for (const x of all) {
    n += x.classList.contains('bar') ? 10 : 1;
    x.classList.add('lit'); show(n, x === all.at(-1));
    await wait(x.classList.contains('bar') ? 650 : 430);
    x.classList.remove('lit');
  }
}
