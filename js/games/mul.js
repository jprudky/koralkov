import { el, barHTML, fit, wait } from '../beads.js';
import { t } from '../i18n/index.js';

export default {
  id: 'mul',
  solve: (n, k) => n * k,

  // n řad po k korálcích. 1: nejvýš 5 řad, 2: obdélník, který jde otočit, 3: vše
  candidates(level, { tables }) {
    const out = [];
    for (const k of tables) for (let n = 2; n <= (level === 1 ? 5 : 10); n++)
      if (level !== 2 || n !== k) out.push([n, k]);
    return out;
  },

  mount({ mat, a: n, b: k, level, say, ready, tone, turn }) {
    let built = 0, turned = false;
    const turns = level === 2;
    const wrap = el('div', 'mulwrap'), rows = el('button', 'rows');
    wrap.append(rows);
    mat.append(wrap);
    const wide = turns ? Math.max(n, k) : k, high = turns ? Math.max(n, k) : n;
    const off = fit(mat, wide + 2.7, high * 1.14 + .9, () => turns ? 76 : 0);

    const draw = () => {
      const R = turned ? k : n, C = turned ? n : k;
      rows.innerHTML = Array.from({ length: R }, (_, i) => {
        const here = turned || i < built;
        // Mezisoučty: všechny kromě posledního, ve druhé úrovni jen po páté řadě.
        const label = here && i < R - 1 && (turns ? i === 4 : true) ? (i + 1) * C : here && i === R - 1 ? '?' : '';
        return `<span class="row ${here ? '' : 'empty'} ${i === 4 && R > 5 ? 'five' : ''}">${barHTML(C)}<i>${label}</i></span>`;
      }).join('');
      rows.setAttribute('aria-label', t.rowsAria(turned ? R : built, C));
    };
    const pop = r => r?.animate([{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
    rows.onclick = () => {
      if (built >= n) return;
      built++; draw(); tone(built + 1);
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) pop(rows.children[built - 1]);
      if (built < n) { say(t.rowNow(built, n, k), false); return; }
      if (!turns) { say(t.mulDone); ready(); return; }
      say(t.turnFirst);
      const swap = el('button', 'big', t.turn);
      swap.onclick = () => {
        turned = !turned; const shown = turn(turned); draw(); tone(turned ? 8 : 6, .3);
        if (!matchMedia('(prefers-reduced-motion:reduce)').matches) rows.animate([{ transform: 'rotate(-90deg) scale(.8)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
        say(t.turned(...shown));
        ready();
      };
      wrap.append(swap);
    };
    draw();
    say(t.mulStart(n, k));
    return {
      off,
      async count(show) {
        const C = turned ? n : k;
        let i = 0;
        for (const r of rows.children) {
          r.firstChild.classList.add('lit'); show(++i * C);
          await wait(900);
          r.firstChild.classList.remove('lit');
        }
      },
    };
  },
};
