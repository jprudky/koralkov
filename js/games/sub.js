import { el, barHTML, fit, flip, flyTo } from '../beads.js';
import { headSVG } from '../dragon.js';
import { t } from '../i18n/index.js';
import { state } from '../store.js';
import { countGold } from './add.js';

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

  mount({ mat, a, b, say, ready, tone }) {
    let id = 0, need = b, shut;
    const make = n => Array.from({ length: n }, () => 'k' + id++);
    const T = make(Math.floor(a / 10)), U = make(a % 10);
    const root = el('div', 'work eat'), heap = el('div', 'pile2'), eater = el('div', 'eater');
    eater.innerHTML = `<p class="bubble">${t.want(b)}</p>${headSVG(state.worn)}`;
    root.append(heap, eater);
    mat.append(root);
    const bubble = eater.firstChild, head = eater.lastChild;
    // Na telefonu je drak nad korálky, takže jim ubírá výšku.
    const above = () => getComputedStyle(root).flexDirection !== 'row';
    const share = box => (box.clientWidth - 24) / (box.clientWidth - 64 - eater.offsetWidth);   // vedle draka zbývá méně šířky
    const off = fit(mat, box => (above() ? 8 : 8.5 * share(box)) + Math.max(T.length, 1) * 1.15 * (above() ? 1 : share(box)), 10.6, () => above() ? eater.offsetHeight + 16 : 8);

    const draw = () => {
      const short = need > 0 && need < 10 && U.length === 0;
      heap.innerHTML = `<button class="zone ${T.length && (need >= 10 || short) ? 'call' : ''}" data-z="t" aria-label="${t.tensAria(T.length)}">${T.map(x => barHTML(10, 'v').replace('<span', `<span data-k="${x}"`)).join('')}</button>
        <button class="zone units ${U.length && need > 0 && need < 10 ? 'call' : ''}" data-z="u" aria-label="${t.unitsAria(U.length)}">${U.map(x => `<span class="bead" data-k="${x}"></span>`).join('')}</button>`;
      bubble.textContent = need === b ? t.want(b) : need ? t.left(need) : t.full;
    };
    const gulp = () => { head.classList.add('open'); clearTimeout(shut); shut = setTimeout(() => head.classList.remove('open'), 480); };
    const eat = (list, worth) => {
      const k = list.at(-1);
      flyTo(heap.querySelector(`[data-k="${k}"]`), head); gulp();
      need -= worth; tone(worth === 10 ? 1 : b - need + 2);
      flip(heap, () => { list.pop(); draw(); });
      if (!need) { say(t.subDone); ready(); }
      else if (need < 10 && !U.length) say(t.noUnits);
      else if (need < 10 && worth === 10) say(t.oneByOne);
    };
    heap.onclick = e => {
      const z = e.target.closest('[data-z]')?.dataset.z;
      if (!z || !need) return;
      if (z === 'u') {
        if (U.length) eat(U, 1);
        else say(t.noUnits);
      } else if (T.length) {
        if (need >= 10) eat(T, 10);
        else if (U.length >= need) say(t.tooMuch);
        else {
          const bar = T.at(-1), fresh = make(10);
          flip(heap, () => { T.pop(); U.push(...fresh); draw(); }, Object.fromEntries(fresh.map(k => [k, bar])));
          tone(8, .3); say(t.broke);
        }
      }
    };
    draw();
    say(b >= 10 ? t.tensFirst : t.unitsFirst);
    return { off, count: show => countGold(heap, show) };
  },
};
