// Robotova dílna: číst se vyplatí, protože podle textu se staví, jezdí a počítá.
import { el, goldHTML } from '../beads.js';
import { state, save, earn } from '../store.js';
import { t, langId } from '../i18n/index.js';
import { tone, fanfare, fx, speak, hush } from '../audio.js';
import { burst, calm } from '../antics.js';
import { show, home, claim } from '../write.js';
import { take, joke, hubPage } from '../book.js';
import { artSVG } from '../tales/index.js';
import { music } from '../music.js';
import { art } from '../art.js';
import { sleuth } from '../sleuth.js';
import { town } from '../town.js';
import { games } from '../games/index.js';
import { mix } from '../tasks.js';
import { shops } from './index.js';
import { MACHINES, IDS, DEMO, machineSVG } from './machines.js';
import { step, program, trail, order, W, H } from './plan.js';

const shop = () => shops[langId];
const EAR = '<svg viewBox="0 0 34 34"><path fill="currentColor" d="M4 13h6l8-7v22l-8-7H4z"/><path d="M23 12q4 5 0 10M27 8q7 9 0 18"/></svg>';
const KINDS = ['machine', 'program', 'order', 'diary'];
const garage = () => IDS.filter(id => state.town.some(x => x.id === id)).length;
const skill = () => state.built < 1 ? 0 : state.built < 3 ? 1 : 2;
export const robotSVG = () => machineSVG('robot', DEMO.robot);

const ICON = () => ({ machine: machineSVG('racer', DEMO.racer), program: robotSVG(), order: artSVG('chest'), diary: artSVG('map') });
/** Rozcestník dílny. */
export function workshop() {
  hubPage(shop().name, `<p>${shop().about} ${shop().garage}: ${garage()} / ${IDS.length}</p><div class="tiles">${KINDS.map(k => `<button data-go="${k}">${ICON()[k]}<span>${shop().kinds[k]}</span></button>`).join('')}</div>`, k => work(k), 'shopfloor');
}
/** Druhá řada na úvodní obrazovce školy: dílna, hledání chyb, hudba, výtvarka. */
export const rooms = () => `<nav class="rooms">${[['robot', robotSVG(), shop().name, shop().about], ['sleuth', artSVG('lens'), t.z.name, t.z.about], ['music', artSVG('note'), t.y.music, t.y.musicAbout], ['art', artSVG('palette'), t.y.art, t.y.artAbout]].map(([k, pic, name, about]) => `<button data-room="${k}">${pic}<span><b>${name}</b><small>${about}</small></span></button>`).join('')}</nav>`;
export function roomClick(e) {
  const k = e.target.closest('[data-room]')?.dataset.room;
  if (k) ({ robot: workshop, sleuth: () => sleuth(), music, art })[k]();
  return !!k;
}
/** Část denní výpravy: druhy práce se střídají. */
export const robotDaily = after => work(KINDS[take('robotkind', KINDS, 1)[0]], after);

function work(kind, after) {
  const s = shop(), v = el('main', `robot ${kind}`, `<div class="top"><button class="round" data-x="home">${t.home}</button><div class="steps" role="img"></div><div class="stake" role="img"></div><button class="round icon" data-x="listen" aria-label="${s.help}">${EAR}</button></div>
    <div class="sheet"></div><div class="floor"></div><p class="hint" role="status"></p><div class="btns"><button class="big" data-x="next" hidden>${t.next}</button></div>`);
  const $ = q => v.querySelector(q);
  let i = 0, total = { machine: 5, program: 3, order: 3, diary: 2 }[kind], stake = 2, misses = 0, busy = false, won = false, gained = 0, extra = 0, text = '', it;

  const setStake = n => { stake = n; $('.stake').innerHTML = [0, 1].map(j => `<span class="bead ${j < n ? '' : 'todo'}"></span>`).join(''); $('.stake').setAttribute('aria-label', t.k.stake(n)); };
  const steps = () => { $('.steps').innerHTML = Array.from({ length: total }, (_, j) => `<span class="bead ${j < i + (won ? 1 : 0) ? '' : 'todo'}"></span>`).join(''); $('.steps').setAttribute('aria-label', t.stepAria(i + 1, total)); };
  const hint = x => { $('.hint').textContent = x; };
  const begin = (n = 2) => { misses = 0; won = false; busy = false; hint(''); setStake(n); steps(); $('[data-x=next]').hidden = true; };
  const win = node => {
    won = true; earn(stake); gained += stake; save(); fanfare(); steps();
    const r = node.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 14);
    $('[data-x=next]').hidden = false; hint('');
  };
  /** Chyba: chvilka klidu na nové čtení. Podruhé přijde nové zadání, takže zkoušet všechny možnosti nemá smysl. */
  const miss = (node, again, renew) => {
    misses++; setStake(misses > 1 ? 0 : 1); tone(1, .2); busy = true;
    if (!calm()) node?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 260 });
    hint(misses > 1 ? s.fresh : again); v.classList.add('pause');
    setTimeout(() => { if (!v.isConnected) return; busy = false; v.classList.remove('pause'); if (misses > 1) { renew(); } }, misses > 1 ? 2200 : 1500);
  };

  /* --- Stroj --- */
  const id = kind === 'machine' ? IDS[take('machine', IDS, 1)[0]] : '', order5 = id ? mix(Object.keys(MACHINES[id])) : [], done = {};
  const crop = () => v.querySelectorAll('.pieces .art').forEach(a => { const b = a.getBBox(), m = 7, z = Math.max(b.width, b.height) + 2 * m; a.setAttribute('viewBox', `${b.x + b.width / 2 - z / 2} ${b.y + b.height / 2 - z / 2} ${z} ${z}`); });
  const machine = (n = 2) => {
    it = step(s, id, order5[i], done, skill()); begin(n); text = it.text;
    $('.sheet').textContent = text;
    $('.floor').innerHTML = `<div class="stand">${ghost()}${machineSVG(id, done)}</div><div class="pieces">${it.tiles.map(([p, c], j) => `<button data-c="${j}" aria-label="${j + 1}">${machineSVG(id, { [p]: c })}</button>`).join('')}</div>`;
    crop();
  };
  const ghost = () => `<div class="shade">${machineSVG(id, Object.fromEntries(Object.keys(MACHINES[id]).map(p => [p, 'blue'])))}</div>`;

  /* --- Program --- */
  const cell = ([x, y]) => `left:${x * 100 / W}%;top:${y * 100 / H}%`;
  const place = p => { $('.rover').style.cssText = cell(p); };
  const programme = (n = 2) => {
    it = program(s, Math.min(2, Math.floor((state.next.programs || 0) / 3))); begin(n); text = it.lines.map(l => l.text).join(' ');
    $('.sheet').innerHTML = `<ol>${it.lines.map(l => `<li>${l.text}</li>`).join('')}</ol>`;
    $('.floor').innerHTML = `<div class="grid" style="--w:${W};--h:${H}">${Array.from({ length: W * H }, (_, j) => `<button data-p="${j}" aria-label="${j % W + 1}, ${Math.floor(j / W) + 1}"></button>`).join('')}<div class="rover">${robotSVG()}</div></div>`;
    place(it.start); hint(s.where);
  };
  const drive = async lines => {
    const lis = [...v.querySelectorAll('.sheet li')], way = trail(it); busy = true;
    for (let l = 0; l < lines; l++) {
      lis[l].classList.add('now');
      for (const p of way[l]) { place(p); tone(4 + l, .07); await new Promise(r => setTimeout(r, calm() ? 60 : 420)); if (!v.isConnected) return; }
      lis[l].classList.remove('now');
    }
    busy = false;
  };

  /* --- Zakázka a deník --- */
  const orders = (n = 2) => {
    const set = { ...state.settings }, sets = Object.fromEntries(games.map(g => [g.id, g.candidates(3, { ...set, max: set.max[g.id] })]));
    it = order(s, s.orders[take('orders', s.orders, 1)[0]], sets); begin(n); text = it.text;
    $('.sheet').textContent = text;
    $('.floor').innerHTML = `<div class="nums">${it.options.map(o => `<button data-n="${o}">${o}</button>`).join('')}</div>`;
  };
  const diary = (n = 2) => {
    const [a, q, ...answers] = s.diary[take('diary', s.diary, 1)[0]]; it = { right: answers[0] }; begin(n); text = `${a} ${q}`;
    $('.sheet').innerHTML = `<p>${a}</p><p><b>${q}</b></p>`;
    $('.floor').innerHTML = `<div class="lines">${mix(answers).map(x => `<button data-n="${x}">${x}</button>`).join('')}</div>`;
  };
  const start = { machine, program: programme, order: orders, diary }[kind];

  v.onclick = e => {
    const b = e.target.closest('button'), x = b?.dataset.x;
    if (!b) return;
    if (x === 'home') { hush(); home(); return; }
    if (x === 'listen') { if (!won && stake > 1) setStake(1); speak(text); return; }     // předčítání je pomoc, stojí jeden korálek
    if (x === 'next') { hush(); if (++i < total) start(); else end(); return; }
    if (busy || won) return;
    if (b.dataset.c) {
      const [p, c] = it.tiles[+b.dataset.c];
      if (p === it.part && c === it.colour) { done[p] = c; $('.stand').innerHTML = ghost() + machineSVG(id, done); v.querySelectorAll('.pieces button').forEach(q => { q.disabled = q !== b; }); win($('.stand')); }
      else miss(b, s.again, () => machine(1));
    } else if (b.dataset.p) {
      const j = +b.dataset.p, hit = j % W === it.end[0] && Math.floor(j / W) === it.end[1];
      if (hit) { b.classList.add('goal'); hint(''); drive(it.lines.length).then(() => { if (v.isConnected) win(b); }); return; }
      misses++; setStake(misses > 1 ? 0 : 1); tone(1, .2);
      if (misses === 1) { hint(s.finger); return; }
      if (misses === 2) { drive(1); return; }                                            // robot popojede jen první řádek
      drive(it.lines.length).then(() => setTimeout(() => { if (!v.isConnected) return; if (extra < 2) { extra++; total++; } if (++i < total) programme(1); else end(); }, 1400));
    } else if (b.dataset.n) {
      if (b.dataset.n === String(it.right)) { b.classList.add('yes'); win(b); }
      else miss(b, kind === 'order' ? s.think : s.again, () => (kind === 'order' ? orders : diary)(1));
    }
  };

  function end() {
    let title = s.well, fresh = false;
    if (id) {
      const mine = state.town.find(x => x.id === id);
      state.built++; title = mine ? s.paint : s.ready; fresh = !mine;
      if (mine) mine.c = { ...done };
    } else if (kind === 'program') state.next.programs = (state.next.programs || 0) + 1;
    claim(); save();
    const f = el('main', 'finish', `<h2>${title}</h2><div class="cheer machine">${id ? machineSVG(id, done) : robotSVG()}</div><div class="prize">${gained ? goldHTML(gained) : ''}</div>
      <div class="btns">${after ? `<button class="big" data-x="after">${t.next}</button>` : `<button class="big" data-x="${fresh ? 'town' : 'joke'}">${fresh ? s.put : t.s.prize}</button><button class="round tall" data-x="home">${t.toDragon}</button><button class="round tall" data-x="again">${t.again}</button>`}</div>`);
    // Nový stroj patří dítěti hned; když ho teď neumístí, čeká ve skladu.
    if (fresh) { state.town.push({ id, at: null, c: { ...done } }); save(); }
    f.onclick = e => { const x = e.target.closest('[data-x]')?.dataset.x; if (x) { hush(); ({ after, joke: () => joke(), home, town: () => town(state.town.length - 1), again: () => work(kind) })[x](); } };
    show(f); fanfare(); fx('spin'); speak(title);
  }
  show(v); start();
}
