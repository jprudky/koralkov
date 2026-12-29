import { el, barHTML, fit, flip, flyTo } from '../beads.js';
import { headSVG } from '../dragon.js';
import { t } from '../i18n/index.js';
import { state } from '../store.js';
import { countGold, tools } from './add.js';

export default {
  id: 'sub',
  solve: (a, b) => a - b,

  // 1: jednotek je dost, 2: je potřeba rozměnit desítku, 3: obojí
  candidates(level, { max }) {
    const out = [], top = Math.min(max, 99);
    for (let a = 5; a <= top; a++) for (let b = 2; b < a; b++) {
      const borrow = a % 10 < b % 10;
      if ((level === 1 && borrow) || (level === 2 && !borrow)) continue;
      out.push([a, b]);
    }
    return out;
  },

  // Drak se nezastaví sám. Kolik má sníst, hlídá dítě podle příkladu; co je navíc, drak vrátí.
  mount({ mat, a, b, say, ready, slip, tone }) {
    let id = 0, shut, done = false;
    const make = n => Array.from({ length: n }, () => 'k' + id++), eaten = [];
    const T = make(Math.floor(a / 10)), U = make(a % 10);
    const bench = el('div', 'bench'), root = el('div', 'work eat'), heap = el('div', 'pile2'), eater = el('button', 'eater'), bar = tools(`<button data-x="break">${t.k.breakTen}</button>`);
    eater.innerHTML = `<p class="bubble">${t.want(b)}</p>${headSVG(state.worn)}`;
    eater.setAttribute('aria-label', t.k.giveBack);
    root.append(heap, eater); bench.append(root, bar); mat.append(bench);
    const bubble = eater.firstChild, head = eater.lastChild;
    // Na telefonu je drak nad korálky, takže jim ubírá výšku.
    const above = () => getComputedStyle(root).flexDirection !== 'row';
    const share = box => (box.clientWidth - 24) / (box.clientWidth - 64 - eater.offsetWidth);   // vedle draka zbývá méně šířky
    const off = fit(mat, box => (above() ? 8 : 8.5 * share(box)) + Math.max(T.length, 1) * 1.15 * (above() ? 1 : share(box)), 10.6, () => (above() ? eater.offsetHeight + 16 : 8) + bar.offsetHeight);

    const draw = () => {
      heap.innerHTML = `<button class="zone" data-z="t" aria-label="${t.tensAria(T.length)}">${T.map(x => barHTML(10, 'v').replace('<span', `<span data-k="${x}"`)).join('')}</button>
        <button class="zone units" data-z="u" aria-label="${t.unitsAria(U.length)}">${U.map(x => `<span class="bead" data-k="${x}"></span>`).join('')}</button>`;
      bar.firstChild.hidden = !T.length || U.length >= 10;
    };
    const gulp = () => { head.classList.add('open'); clearTimeout(shut); shut = setTimeout(() => head.classList.remove('open'), 480); };
    heap.onclick = e => {
      const z = e.target.closest('[data-z]')?.dataset.z, list = z === 't' ? T : U;
      if (!z || done) return;
      if (!list.length) { say(z === 'u' ? t.noUnits : t.k.subStart); return; }
      const k = list.at(-1);
      flyTo(heap.querySelector(`[data-k="${k}"]`), head); gulp();
      eaten.push(z); tone(z === 't' ? 1 : 2 + eaten.length % 10); bubble.textContent = t.k.yum;
      flip(heap, () => { list.pop(); draw(); });
    };
    eater.onclick = () => {
      if (done || !eaten.length) return;
      const z = eaten.pop();
      flip(heap, () => { (z === 't' ? T : U).push(...make(1)); draw(); }); tone(0, .1); gulp();
      if (!eaten.length) bubble.textContent = t.want(b);
    };
    bar.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (x === 'break' && T.length) {
        const old = T.at(-1), fresh = make(10);
        flip(heap, () => { T.pop(); U.push(...fresh); draw(); }, Object.fromEntries(fresh.map(k => [k, old])));
        tone(8, .3); say(t.broke);
      } else if (x === 'ok') {
        const n = eaten.reduce((s, z) => s + (z === 't' ? 10 : 1), 0);
        if (n !== b) { slip(); tone(0, .2); bubble.textContent = t.want(b); say(n < b ? t.k.hungry : t.k.tooFull); return; }
        done = true; bar.hidden = true; bubble.textContent = t.full; say(t.subDone); ready();
      }
    };
    draw();
    say(t.k.subStart);
    return { off, count: show => countGold(heap, show) };
  },
};
