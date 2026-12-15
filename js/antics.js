// Dračí legrácky: pohyb, zvuk, bublina a korálky.
import { el } from './beads.js';
import { headSVG } from './dragon.js';
import { state } from './store.js';
import { fx } from './audio.js';
import { t } from './i18n/index.js';

export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const MOVES = {
  sneeze: [[{ transform: 'none' }, { transform: 'rotate(-13deg) translateX(-8px)', offset: .3 }, { transform: 'rotate(-19deg) translateX(-12px)', offset: .55 }, { transform: 'rotate(17deg) translateX(16px)', offset: .66 }, { transform: 'none' }], 1050],
  burp: [[{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: .2 }, { transform: 'scale(.95,1.1)', offset: .45 }, { transform: 'none' }], 700],
  giggle: [[0, -7, 7, -7, 7, -5, 5, 0].map(r => ({ transform: `rotate(${r}deg)` })), 720],
  hop: [[{ transform: 'none' }, { transform: 'scale(1.12,.82)', offset: .18 }, { transform: 'translateY(-52px) scale(.94,1.08)', offset: .5 }, { transform: 'scale(1.12,.85)', offset: .8 }, { transform: 'none' }], 780],
  spin: [[{ transform: 'rotate(0)' }, { transform: 'rotate(380deg)', offset: .82 }, { transform: 'rotate(360deg)' }].map(k => ({ ...k, transformOrigin: '50% 50%' })), 820],
};
export function burst(x, y, n = 14, aim = 0) {
  if (calm()) return;
  for (let i = 0; i < n; i++) {
    const b = el('span', 'bead fly'), s = 8 + Math.random() * 14, dx = aim * 150 + (Math.random() - .5) * 220, up = 40 + Math.random() * 130;
    b.style.cssText = `--b:${s}px;--c:var(--c${1 + i % 10});left:${x}px;top:${y}px`;
    document.body.append(b);
    b.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(${dx * .6}px,${-up}px)`, offset: .4, easing: 'ease-in' }, { transform: `translate(${dx}px,${190 + Math.random() * 120}px)`, opacity: 0 }],
      { duration: 900 + Math.random() * 500, easing: 'ease-out' }).finished.then(() => b.remove(), () => b.remove());
  }
}
let lastMove = '';
/** Drak něco vtipného udělá. svg = kterýkoli obrázek draka. */
export function react(svg, name) {
  const body = svg?.querySelector('.wob');
  if (!body) return;
  if (!name) { const all = Object.keys(MOVES).filter(m => m !== lastMove); name = all[Math.floor(Math.random() * all.length)]; }
  lastMove = name;
  fx(name);
  const r = body.getBoundingClientRect();
  if (!calm()) body.animate(MOVES[name][0], { duration: MOVES[name][1], easing: 'ease-in-out' });
  const left = getComputedStyle(svg).transform.startsWith('matrix(-1');
  const late = name === 'sneeze' ? 640 : 60;
  setTimeout(() => {
    if (!svg.isConnected) return;
    svg.classList.add('open'); setTimeout(() => svg.classList.remove('open'), 420);
    if (name === 'sneeze' || name === 'burp') burst(left ? r.left + r.width * .1 : r.right - r.width * .1, r.top + r.height * .65, name === 'burp' ? 5 : 18, left ? -1 : 1);
    const say = el('span', 'blurb');
    say.textContent = t.antics[name];
    say.style.top = Math.max(50, r.top - 6) + 'px';
    document.body.append(say);
    const half = say.offsetWidth / 2 + 6;
    say.style.left = Math.max(half, Math.min(innerWidth - half, r.left + r.width / 2)) + 'px';
    setTimeout(() => say.remove(), 1150);
  }, late);
}
/** Po správné odpovědi drak vykoukne zpoza podložky. */
export function peek(mat) {
  const own = mat.querySelector('.eater svg');
  if (own) { react(own); return; }
  const p = el('div', 'peek', headSVG(state.worn));
  mat.append(p);
  setTimeout(() => { if (p.isConnected) react(p.firstChild); }, calm() ? 0 : 380);
}
