import { el, barHTML, fit, flip, wait } from '../beads.js';

export default {
  id: 'add', name: 'Sčítání', about: 'Sesyp dvě hromádky na jednu.',
  levels: ['Sesypáváme', 'Vyměňujeme', 'Z hlavy'],
  sign: '+', spoken: (a, b) => `${a} plus ${b}`,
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

  mount({ mat, a, b, say, ready, tone }) {
    let id = 0;
    const make = n => Array.from({ length: n }, () => 'k' + id++);
    const A = { t: make(Math.floor(a / 10)), u: make(a % 10) }, B = { t: make(Math.floor(b / 10)), u: make(b % 10) };
    const root = el('div', 'work');
    mat.append(root);
    const off = fit(mat, 17 + (A.t.length + B.t.length) * 1.15, 11);

    const bars = k => k.map(x => barHTML(10, 'v').replace('<span', `<span data-k="${x}"`)).join('');
    const dots = k => k.map(x => `<span class="bead" data-k="${x}"></span>`).join('');
    const draw = () => {
      const left = B.t.length || B.u.length;
      const swap = !left && A.u.length >= 10;
      root.innerHTML = `<div class="pile2"><div class="zone">${bars(A.t)}</div><button class="zone units ${swap ? 'call' : ''}" data-z="swap" aria-label="${A.u.length} jednotek">${dots(A.u)}</button></div>` +
        (left ? `<span class="plus">+</span><div class="pile2">${B.t.length ? `<button class="zone call" data-z="t" aria-label="Přesypat desítky">${bars(B.t)}</button>` : ''}${B.u.length ? `<button class="zone units call" data-z="u" aria-label="Přesypat jednotky">${dots(B.u)}</button>` : ''}</div>` : '');
    };
    const after = () => {
      if (B.t.length || B.u.length) return;
      if (A.u.length >= 10) say('Máš aspoň deset jednotek. Ťukni na ně a vyměň je za desítku.');
      else { say('Hotovo. Kolik korálků je to dohromady?'); ready(); }
    };
    root.onclick = e => {
      const z = e.target.closest('[data-z]')?.dataset.z;
      if (z === 't' || z === 'u') { flip(root, () => { A[z].push(...B[z].splice(0)); draw(); }); tone(z === 't' ? 2 : 5); after(); }
      else if (z === 'swap' && !B.t.length && !B.u.length && A.u.length >= 10) {
        const first = A.u[0], k = make(1)[0];
        flip(root, () => { A.u.splice(0, 10); A.t.push(k); draw(); }, { [k]: first });
        tone(9, .3); after();
      }
    };
    draw();
    say('Ťukni na druhou hromádku a přesyp ji k první.');
    return { off, count: show => countGold(root, show) };
  },
};

/** Společné počítání zlatého materiálu: 10, 20, 30, 31, 32… */
export async function countGold(root, show) {
  let n = 0;
  for (const x of root.querySelectorAll('[data-k]')) {
    n += x.classList.contains('bar') ? 10 : 1;
    x.classList.add('lit'); show(n);
    await wait(x.classList.contains('bar') ? 650 : 430);
    x.classList.remove('lit');
  }
}
