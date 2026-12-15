import { el, barHTML, fit, wait } from '../beads.js';

const TIMES = ['', 'jednou', 'dvakrát', 'třikrát', 'čtyřikrát', 'pětkrát', 'šestkrát', 'sedmkrát', 'osmkrát', 'devětkrát', 'desetkrát'];
const WORD = ['', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset'];

export default {
  id: 'mul', name: 'Násobení', about: 'Stav řady ze stejných tyčinek.',
  levels: ['Stavíme', 'Otáčíme', 'Z hlavy'],
  sign: '×', spoken: (n, k) => `${TIMES[n]} ${WORD[k]}`,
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
    const off = fit(mat, wide + 2.7, high * 1.14 + .9 + (turns ? 1.8 : 0));

    const draw = () => {
      const R = turned ? k : n, C = turned ? n : k;
      rows.innerHTML = Array.from({ length: R }, (_, i) => {
        const here = turned || i < built;
        // Mezisoučty: všechny kromě posledního, ve druhé úrovni jen po páté řadě.
        const label = here && i < R - 1 && (turns ? i === 4 : true) ? (i + 1) * C : here && i === R - 1 ? '?' : '';
        return `<span class="row ${here ? '' : 'empty'} ${i === 4 && R > 5 ? 'five' : ''}">${barHTML(C)}<i>${label}</i></span>`;
      }).join('');
      rows.setAttribute('aria-label', `${turned ? R : built} řad po ${C}`);
    };
    const pop = r => r?.animate([{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
    rows.onclick = () => {
      if (built >= n) return;
      built++; draw(); tone(built + 1);
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) pop(rows.children[built - 1]);
      if (built < n) { say(`${built}. řada po ${k}. Postav jich ${n}.`, false); return; }
      if (!turns) { say('Řady stojí. Kolik korálků je v nich dohromady?'); ready(); return; }
      say('Obdélník stojí. Otoč ho a podívej se, co se změní.');
      const t = el('button', 'big', 'Otočit');
      t.onclick = () => {
        turned = !turned; turn(turned); draw(); tone(turned ? 8 : 6, .3);
        if (!matchMedia('(prefers-reduced-motion:reduce)').matches) rows.animate([{ transform: 'rotate(-90deg) scale(.8)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
        say(turned ? `Teď je to ${k} krát ${n}. Korálků je pořád stejně. Kolik?` : `Zpátky ${n} krát ${k}. Kolik korálků to je?`);
        ready();
      };
      wrap.append(t);
    };
    draw();
    say(`Ťukej a postav ${n} řad${n < 5 ? 'y' : ''} po ${k}.`);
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
