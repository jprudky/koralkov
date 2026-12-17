// Kamarádi v městečku: mají svůj domek, chodí na návštěvy, hrají si a vyprávějí vtipy.
import { el } from './beads.js';
import { state } from './store.js';
import { t } from './i18n/index.js';
import { tone, fx, tell, hush } from './audio.js';
import { calm, react, burst } from './antics.js';
import { artSVG } from './tales/index.js';
import { nextJoke } from './book.js';
import { FRIENDS, granted } from './purse.js';

// Domky stojí v mezerách mezi místy na věci: [kresba domku, zleva, shora]
const HOMES = { owl: ['nestbox', 66.5, 45], mouse: ['burrow', 32.5, 46], fish: ['pond', 49.8, 47], bee: ['hive', 83, 45] };
// Druhý dar stojí u domku, třetí má kamarád na sobě (kresba přes jeho obrázek 120 × 120).
const EXTRA = { owl: 'lantern', mouse: 'cake', fish: 'boat', bee: 'flower' };
const WEAR = {
  owl: '<path d="M27 70q33 18 66 0v13q-33 18-66 0z" fill="#e2382f"/><path d="M72 82h15l3 28H75z" fill="#c92d60"/>',
  mouse: '<path d="M14 48a22 24 0 0146 0z" fill="#1d66ad"/><path d="M12 48h50" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="37" cy="22" r="8" fill="#e2382f"/>',
  fish: '<path d="M36 37L50 2l20 32z" fill="#9b63c9"/><circle cx="50" cy="6" r="6" fill="#ffc629"/><circle cx="52" cy="26" r="4" fill="#ffc629"/>',
  bee: '<path d="M40 44L18 32v26zM40 44l22-12v26z" fill="#c92d60"/><circle cx="40" cy="45" r="6" fill="#e2382f"/>',
};
/** Kamarád i s tím, co už dostal na sebe. */
export const friendSVG = (f, given = state.given) => granted(given, f, 2) ? artSVG(f).replace('</svg>', WEAR[f] + '</svg>') : artSVG(f);
export const giftSVG = (f, round) => artSVG(round ? EXTRA[f] : HOMES[f][0]);
const MOVES = {
  hop: [[{ transform: 'none' }, { transform: 'translateY(-45%) scale(.95,1.06)', offset: .5 }, { transform: 'none' }], 520, 2],
  rock: [[{ transform: 'none' }, { transform: 'rotate(-14deg)', offset: .25 }, { transform: 'rotate(14deg)', offset: .75 }, { transform: 'none' }], 620, 3],
  spin: [[{ transform: 'none' }, { transform: 'translateY(-30%) rotate(360deg)' }], 800, 1],
  dive: [[{ transform: 'none' }, { transform: 'translate(20%,-95%) rotate(-50deg)', offset: .4 }, { transform: 'translate(45%,-60%) rotate(40deg)', offset: .7 }, { transform: 'none' }], 1100, 1],
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const pause = ms => new Promise(r => setTimeout(r, ms));
let introduced = false;

/** Domky kamarádů, kterým dítě pomohlo. */
export const homes = () => FRIENDS.slice(0, state.given).map(f => `<div class="nook ${f}" style="left:${HOMES[f][1]}%;top:${HOMES[f][2]}%">${artSVG(HOMES[f][0])}${granted(state.given, f, 1) ? `<span class="extra">${artSVG(EXTRA[f])}</span>` : ''}</div>`).join('');

/** Oživí městečko. Vrací { stop, wake }: při stavění si kamarádi dají přestávku. */
export function live(village, host) {
  const here = FRIENDS.slice(0, state.given), who = {};
  const layer = el('div', 'life');
  village.append(layer);
  let busy = false, still = false, turn = 0, skip = null;
  const alive = () => village.isConnected && !still;
  const at = (f, x, y, ms = 0) => { const b = who[f], far = x - b.x; if (Math.abs(far) > 1) b.node.classList.toggle('left', far < 0); Object.assign(b, { x, y }); b.node.style.cssText = `left:${x}%;top:${y}%;z-index:${100 + Math.round(y / 12)};transition-duration:${ms}ms`; };
  const go = async (f, x, y) => { const b = who[f], ms = 500 + Math.hypot(x - b.x, y - b.y) * 45; b.node.classList.add('walk'); at(f, x, y, ms); await pause(ms); b.node.classList.remove('walk'); };
  const homeward = f => go(f, HOMES[f][1] + (f === 'fish' ? 0 : 3), HOMES[f][2] + (f === 'fish' ? 0 : 2));
  const move = (f, m) => { if (!calm()) who[f].node.firstElementChild.animate(MOVES[m][0], { duration: MOVES[m][1], iterations: MOVES[m][2], easing: 'ease-in-out' }); return pause(MOVES[m][1] * MOVES[m][2]); };
  const walkers = () => here.filter(f => f !== 'fish');
  for (const f of here) {
    const b = el('button', `friend ${f}`, `<span>${friendSVG(f)}</span><i aria-hidden="true"><svg viewBox="0 0 40 34"><path d="M20 2c11 0 18 6 18 13s-7 13-18 13l-9 5 2-7C6 24 2 20 2 15 2 8 9 2 20 2z" fill="#fff"/><path d="M12 14q8 11 16 0z" fill="#c92d60"/><circle cx="14" cy="9.500" r="2" fill="#2a1b4a"/><circle cx="26" cy="9.500" r="2" fill="#2a1b4a"/></svg></i>`);
    b.dataset.friend = f; b.setAttribute('aria-label', t.m.tell);
    who[f] = { node: b, x: 50, y: 50 }; layer.append(b);
    at(f, HOMES[f][1] + (f === 'fish' ? 0 : 3), HOMES[f][2] + (f === 'fish' ? 0 : 2));
  }
  const bubble = (cls, text) => { layer.querySelector('.hintbox')?.remove(); if (!text) return; const p = el('button', `hintbox ${cls}`); p.textContent = text; layer.append(p); };

  /** Lehké hraní bez hluku, pořád jen jedno najednou. */
  const acts = {
    async visit() {                                                  // návštěva u věci, kterou dítě postavilo
      const things = [...village.querySelectorAll('.thing')].map(n => [parseFloat(n.style.left), parseFloat(n.style.top)]), f = pick(walkers());
      if (!f || !things.length) return acts.play();
      const [x, y] = pick(things); await go(f, x + (x > 50 ? -6 : 6), Math.min(98, y + 2));
      await move(f, pick(['hop', 'rock', 'spin'])); await pause(700); await homeward(f);
    },
    async ball() {                                                   // dva si házejí míčem
      const [a, b] = walkers().sort(() => Math.random() - .5);
      if (!b) return acts.visit();
      await Promise.all([go(a, 38, 70), go(b, 62, 70)]);
      const ball = el('span', 'ball', artSVG('ball')); ball.style.cssText = 'left:42%;top:68%'; layer.append(ball);
      const w = village.clientWidth * .16;
      const fly = ball.animate([{ transform: 'translate(-50%,-100%)' }, { transform: `translate(calc(-50% + ${w / 2}px),-260%) rotate(180deg)` }, { transform: `translate(calc(-50% + ${w}px),-100%) rotate(360deg)` }], { duration: 850, iterations: 6, direction: 'alternate', easing: 'linear' });
      await fly.finished.catch(() => {}); ball.remove();
      await Promise.all([move(a, 'hop'), move(b, 'hop')]); await Promise.all([homeward(a), homeward(b)]);
    },
    async play() { const f = pick(here); await move(f, f === 'fish' ? 'dive' : pick(['hop', 'rock', 'spin'])); },
    async dance() { await Promise.all(here.map(f => move(f, f === 'fish' ? 'dive' : 'rock'))); },
  };
  const invite = () => { const f = pick(here); who[f].node.classList.add('wants'); setTimeout(() => who[f].node.classList.remove('wants'), 9000); };
  const loop = async () => {
    await pause(1600);
    while (village.isConnected) {
      if (alive() && !busy && document.visibilityState === 'visible') {
        if (turn % 3 === 0) invite();
        busy = true;
        try { if (!calm()) await acts[['ball', 'visit', 'play', 'visit', 'dance'][turn % 5]](); } finally { if (busy !== 'joke') busy = false; }
        turn++;
      }
      await pause(3500 + Math.random() * 2000);
    }
  };
  /** Vtip: jeden vypráví, ostatní poslouchají a na konci se smějí. */
  async function joke(f) {
    if (busy === 'joke' || still) return;
    busy = 'joke';
    const [ask, punch] = nextJoke(), friend = who[f].node;
    const part = (text, cls) => new Promise(done => {
      const least = 1500 + text.length * 55, from = Date.now(); let over = false;
      const end = () => { if (!over) { over = true; skip = null; done(); } };
      skip = end; bubble(cls, text);
      tell([text], ok => setTimeout(end, ok ? 900 : Math.max(0, least - (Date.now() - from))));
      setTimeout(end, 14000);
    });
    friend.classList.remove('wants'); friend.classList.add('telling'); layer.classList.add('joking');
    move(f, f === 'fish' ? 'dive' : 'hop'); tone(5, .12);
    await part(ask, 'ask');
    if (alive()) {
      const told = part(punch, 'punch');
      for (const g of here) move(g, g === 'fish' ? 'dive' : 'hop');
      react(host(), 'giggle'); const r = friend.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 8);
      await told; if (alive()) { fx('giggle'); await pause(1200); }
    }
    bubble(); friend.classList.remove('telling'); layer.classList.remove('joking'); busy = false;
  }
  layer.onclick = e => {
    const f = e.target.closest('[data-friend]')?.dataset.friend;
    if (e.target.closest('.hintbox')) { hush(); if (skip) skip(); else bubble(); }
    else if (f) joke(f);
  };
  if (here.length) {
    if (!introduced && state.town.length) { introduced = true; bubble('', t.m.tap); setTimeout(() => { if (busy !== 'joke') bubble(); }, 5200); }
    loop();
  }
  return { stop() { still = true; skip?.(); bubble(); layer.classList.add('still'); }, wake() { still = false; layer.classList.remove('still'); } };
}
