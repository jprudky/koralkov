// Městečko: tři hrnečky, obchod, sen a pomoc kamarádům.
import { el } from './beads.js';
import { state, save, pre } from './store.js';
import { t } from './i18n/index.js';
import { tone, fanfare, fx, speak, hush } from './audio.js';
import { flyerSVG } from './dragon.js';
import { homes, live, friendSVG, giftSVG } from './folk.js';
import { trialBar } from './trial.js';
import { react, burst } from './antics.js';
import { show, home } from './write.js';
import { artSVG } from './tales/index.js';
import { machineSVG } from './robot/machines.js';
import { POTS, SHOP, dreams, isBig, GIVE, scoop, settle, wait, buy, options, wish, owned, closed, pour } from './purse.js';

const ICON = { spend: 'basket', save: 'treehouse', give: 'heart' };
// Místa v městečku v procentech plochy: [zleva, shora (spodek věci)]
const SPOTS = [[9, 58], [24, 52], [41, 55], [58, 51], [75, 55], [91, 59], [15, 79], [33, 75], [51, 78], [69, 74], [86, 80], [8, 99], [27, 98], [46, 99], [65, 97], [83, 99]];
const beads = (n, cut = 0) => `<span class="row5">${Array.from({ length: n }, (_, i) => `<span class="bead ${i >= n - cut ? 'cut' : ''}"></span>`).join('')}</span>`;
const price = n => `<b class="price"><span class="bead"></span>${n}</b>`;
const purse = () => state.purse;
const page = (cls, html, back = town) => {
  const v = el('main', `money ${cls}`, `<div class="top"><button class="round" data-x="back">${back === home ? t.home : t.m.title}</button></div>${html}`);
  v.addEventListener('click', e => {
    const p = e.target.closest('[data-pour]')?.dataset.pour;
    if (p) { pour(purse(), p); save(); hush(); tone(2, .2); share(); return; }
    if (e.target.closest('[data-x=back]')) { hush(); placing = null; back(); }
  });
  return v;
};
/** Korálky z hrnečku jdou kdykoli vysypat zpátky a rozdělit jinak. */
const pourButton = p => `<button class="round pour" data-pour="${p}" ${purse()[p] ? '' : 'hidden'}>${t.m.pour}</button>`;
/** Tlačítko na úvodní obrazovce. */
export const townButton = () => `<button class="hoard townie" data-q="town">${artSVG('house')}<span>${t.m.title}</span>${purse().fresh ? `<b class="badge">${purse().fresh}</b>` : ''}</button>`;

const TICK = '<svg class="came" viewBox="0 0 34 34" aria-hidden="true"><path d="M6 18l8 8L28 9"/></svg>';

/* ---------- Městečko ---------- */
let placing = null;
/** Věc z obchodu, nebo stroj z dílny v barvách, které mu dítě dalo. */
const thing = it => it.c ? machineSVG(it.id, it.c) : artSVG(it.id);
export function town(hold) {
  if (Number.isInteger(hold)) placing = hold;
  const v = page('town', `${trialBar()}<h2>${t.m.title}</h2><div class="village"><div class="plot"></div></div><div class="shed"></div><div class="potbar"></div>`, home);
  const $ = q => v.querySelector(q);
  const draw = () => {
    const items = state.town, taken = new Set(items.filter(x => x.at !== null).map(x => x.at)), stored = items.filter(x => x.at === null);
    $('.plot').innerHTML = `<div class="lane"></div>${SPOTS.map(([x, y], i) => taken.has(i) || placing === null ? '' : `<button class="spot" data-spot="${i}" aria-label="${i + 1}" style="left:${x}%;top:${y}%"></button>`).join('')}
      ${items.map((it, k) => it.at === null ? '' : `<button class="thing ${isBig(it.id) ? 'large' : ''}" data-thing="${k}" style="left:${SPOTS[it.at][0]}%;top:${SPOTS[it.at][1]}%;z-index:${SPOTS[it.at][1]}">${thing(it)}</button>`).join('')}
      ${homes()}<div class="host">${flyerSVG(state.worn)}</div>
      ${placing !== null || items.length || state.given ? '' : `<p class="hintbox">${t.m.empty}</p>`}${placing === null ? '' : `<p class="hintbox">${t.m.place}</p>`}`;
    $('.shed').innerHTML = stored.length && placing === null ? `<span>${t.m.shed}</span>${items.map((it, k) => it.at === null ? `<button data-thing="${k}">${thing(it)}</button>` : '').join('')}` : '';
    $('.potbar').innerHTML = (purse().fresh ? `<button class="big share" data-go="share">${t.m.share} <b>${purse().fresh}</b></button>` : '') +
      POTS.map(p => `<button class="pot ${p}" data-go="${p}">${artSVG(p === 'save' && state.dream ? state.dream : ICON[p])}<span>${{ spend: t.m.shop, save: t.m.dream, give: t.m.help }[p]}</span><b>${purse()[p]}</b></button>`).join('');
  };
  v.onclick = e => {
    const spot = e.target.closest('[data-spot]'), thing = e.target.closest('[data-thing]'), go = e.target.closest('[data-go]')?.dataset.go;
    if (spot && placing !== null) {
      state.town[placing].at = +spot.dataset.spot; placing = null; save(); tone(6, .2); draw(); folk.wake();
      const r = v.getBoundingClientRect(); burst(r.width * .5, 200, 8); react($('.host .dragon'), 'hop');
    } else if (thing && placing !== null) {                          // výměna: stará věc jde do skladu
      const old = state.town[+thing.dataset.thing];
      state.town[placing].at = old.at; old.at = null; placing = null; save(); tone(6, .2); draw(); folk.wake();
    } else if (thing) { placing = +thing.dataset.thing; state.town[placing].at = null; tone(3, .1); folk.stop(); draw(); speak(t.m.place); }
    else if (go) { placing = null; hush(); ({ share, spend: shop, save: dream, give: help })[go](); }
    else if (e.target.closest('.host')) react($('.host .dragon'));
  };
  draw(); show(v);
  const folk = live($('.village'), () => $('.host .dragon'));
  if (placing !== null) folk.stop();
  speak(placing !== null ? t.m.place : state.town.length ? t.m.title : t.m.empty);
}
/** Nová věc jde rovnou do ruky, dítě ukáže, kam patří. */
function own(id) {
  state.town.push({ id, at: null }); placing = state.town.length - 1;
  save(); town();
}

/* ---------- Tři hrnečky ---------- */
export function share() {
  if (!purse().fresh) { town(); return; }
  let draft = { spend: 0, save: 0, give: 0 };
  const shut = p => closed(p, state), why = { give: t.m.allGiven, save: t.m.allDreams };
  const v = page('share', `<h2>${t.m.share}</h2><p>${t.m.how}</p><div class="tray"></div>
    <div class="jars">${POTS.map(p => `<button class="jar ${p} ${shut(p) ? 'shut' : ''}" data-p="${p}"><span class="glass"></span>${artSVG(ICON[p])}<span>${t.m.pots[p]}</span><b></b></button>`).join('')}</div>
    <div class="btns"><button class="round tall" data-x="redo">${t.m.redo}</button><button class="big" data-x="ok" hidden>${t.m.done}</button></div>`);
  const $ = q => v.querySelector(q), left = () => purse().fresh - draft.spend - draft.save - draft.give;
  const draw = () => {
    $('.tray').classList.toggle('many', left() > 30); $('.tray').innerHTML = left() ? `${beads(left())}<p>${t.m.left(left())}</p>` : `<p>${t.m.split}</p>`;
    for (const p of POTS) { const j = $(`[data-p=${p}]`); j.classList.toggle('many', draft[p] > 35); j.querySelector('.glass').innerHTML = '<span class="bead"></span>'.repeat(draft[p]); j.querySelector('b').textContent = draft[p]; }
    $('[data-x=ok]').hidden = left() > 0; $('[data-x=redo]').disabled = left() === purse().fresh;
  };
  v.onclick = e => {
    const p = e.target.closest('[data-p]')?.dataset.p, x = e.target.closest('[data-x]')?.dataset.x;
    if (p && shut(p)) { $('.tray p').textContent = why[p]; tone(2); speak(why[p]); }
    else if (p && left()) { draft[p] += scoop(left()); tone(POTS.indexOf(p) * 2 + 3, .14); draw(); if (!left()) { fanfare(); speak(t.m.split); } }
    else if (p) speak(t.m.say[p]);
    else if (x === 'redo') { draft = { spend: 0, save: 0, give: 0 }; tone(1); draw(); }
    else if (x === 'ok') { settle(purse(), draft); save(); hush(); town(); }
  };
  draw(); show(v);
  speak(t.m.how, ...POTS.filter(p => !shut(p)).map(p => `${t.m.pots[p]}. ${t.m.say[p]}`));
}

/* ---------- Obchod ---------- */
function shop() {
  const have = purse().spend;
  const v = page('shop', `<h2>${t.m.shop}</h2><p class="have">${beads(Math.min(have, 30))} ${t.m.have(have)} ${pourButton('spend')}</p>
    <div class="goods">${SHOP.map((s, i) => `<button data-s="${i}" class="${have < s.price ? 'far' : ''}">${artSVG(s.id)}${price(s.price)}</button>`).join('')}</div><p class="hint" role="status">${state.town.filter(x => x.at !== null).length >= SPOTS.length ? t.m.full : ''}</p>`);
  v.onclick = e => {
    const b = e.target.closest('[data-s]');
    if (!b) return;
    const s = SHOP[+b.dataset.s];
    if (have >= s.price) deal(s);
    else { const m = t.m.missing(s.price - have); v.querySelector('.hint').textContent = m; tone(2); speak(m); }
  };
  show(v); speak(t.m.shop);
}
/** Než dítě koupí, uvidí, co mu zbude. Počkat je stejně dobrá volba jako koupit. */
function deal(s) {
  const have = purse().spend, rest = have - s.price, ask = !pre();
  const v = page('deal', `<div class="ware">${artSVG(s.id)}</div><h2>${t.m.deal(have, s.price)}</h2><div class="sum"></div><p class="hint" role="status"></p><div class="choice"></div>`, shop);
  const $ = q => v.querySelector(q);
  const decide = () => {
    $('.sum').innerHTML = beads(have, s.price); $('.hint').textContent = t.m.rests(rest);
    $('.choice').innerHTML = `<p>${t.m.sure}</p><div class="btns"><button class="big" data-x="buy">${t.m.buy}</button><button class="big calmly" data-x="later">${t.m.later}</button></div>`;
    speak(t.m.rests(rest), t.m.sure);
  };
  v.onclick = e => {
    const n = e.target.closest('[data-n]'), x = e.target.closest('[data-x]')?.dataset.x;
    if (n) {
      if (+n.dataset.n === rest) { fanfare(); decide(); }
      else { n.disabled = true; tone(1); $('.sum').innerHTML = beads(have, s.price); $('.hint').textContent = t.m.count; speak(t.m.count); }
    } else if (x === 'buy' && buy(purse(), 'spend', s.price)) { fanfare(); own(s.id); }
    else if (x === 'later') { v.querySelector('.choice').innerHTML = `<p>${t.m.good}</p>`; tone(5, .2); speak(t.m.good); setTimeout(() => { if (v.isConnected) shop(); }, 1900); }
  };
  if (ask) {
    $('.hint').textContent = t.m.rest;
    $('.choice').innerHTML = `<div class="nums">${options(rest).map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>`;
    speak(t.m.deal(have, s.price), t.m.rest);
  } else decide();
  show(v);
}

/* ---------- Sen ---------- */
function dream() {
  const list = dreams(pre()), has = d => owned(state.town, d.id), all = list.every(has);
  if (state.dream && owned(state.town, state.dream)) { state.dream = ''; save(); }
  const v = page('dream', `<h2>${t.m.dream}</h2><div class="goal"></div><p>${all ? t.m.allDreams : t.m.choose}</p><div class="goods four">${list.map(d => `<button data-d="${d.id}" ${has(d) ? 'disabled' : ''}>${artSVG(d.id)}${has(d) ? TICK : price(d.price)}</button>`).join('')}</div>${pourButton('save')}`);
  const $ = q => v.querySelector(q);
  const draw = aloud => {
    const d = list.find(x => x.id === state.dream), have = purse().save;
    v.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === state.dream));
    if (!d) { $('.goal').innerHTML = `<p class="have">${beads(Math.min(have, 30))} ${t.m.have(have)}</p>`; if (aloud) speak(all ? t.m.allDreams : t.m.choose); return; }
    const n = wait(purse(), d.price), steps = d.price / 10, say = have >= d.price ? [t.m.saved(d.price, d.price)] : [t.m.saved(have, d.price), ...(n ? [t.m.trips(n)] : [])];
    $('.goal').innerHTML = `${artSVG(d.id)}<div><div class="fill" role="img" aria-label="${say[0]}">${Array.from({ length: steps }, (_, i) => `<span class="bead ${have >= (i + 1) * 10 ? '' : 'todo'}"></span>`).join('')}</div><p>${say.join(' ')}</p>${have >= d.price ? `<button class="big" data-x="come">${t.m.come}</button>` : ''}</div>`;
    if (aloud) speak(...say);
  };
  v.onclick = e => {
    const b = e.target.closest('[data-d]:not([disabled])'), d = list.find(x => x.id === state.dream);
    if (b) { state.dream = b.dataset.d; save(); tone(5); draw(true); }
    else if (e.target.closest('[data-x=come]') && buy(purse(), 'save', d.price)) {
      state.dream = ''; fanfare(); fx('spin'); speak(t.m.yes); burst(innerWidth / 2, innerHeight * .35, 34); own(d.id);
    }
  };
  show(v); draw(true);
}

/* ---------- Pomoc kamarádům ---------- */
function help() {
  const w = wish(state.given), have = purse().give;
  if (!w) {
    const v = page('help', `<h2>${t.m.help}</h2><div class="crowd">${['owl', 'mouse', 'fish', 'bee'].map(f => friendSVG(f)).join('')}</div><p class="bubble ask">${t.m.allGiven}</p>${pourButton('give')}`);
    show(v); fanfare(); speak(t.m.allGiven);
    return;
  }
  const f = w.friend, need = t.m.needs[f][w.round];
  const v = page('help', `<h2>${t.m.help}</h2><div class="ware">${friendSVG(f)}</div><p class="bubble ask">${need}</p>
    <div class="sum">${beads(Math.min(have, 20))}</div><p class="hint">${t.m.jar(have, GIVE)}</p><div class="btns"><button class="big" data-x="give" ${have < GIVE ? 'hidden' : ''}>${t.m.give(GIVE)}</button>${pourButton('give')}</div>`);
  const $ = q => v.querySelector(q);
  v.onclick = e => {
    if (e.target.closest('[data-x=look]')) { hush(); town(); return; }
    if (!e.target.closest('[data-x=give]') || !buy(purse(), 'give', GIVE)) return;
    state.given++; save(); fanfare();
    $('.ware').innerHTML = friendSVG(f); $('.ask').textContent = t.m.thanks; $('.hint').textContent = ''; $('[data-pour]').hidden = true;
    $('.sum').innerHTML = w.round < 2 ? giftSVG(f, w.round) : artSVG('heart');
    const b = $('[data-x=give]'); b.dataset.x = 'look'; b.textContent = t.m.look;
    const r = $('.ware').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 20); speak(t.m.thanks);
  };
  show(v); speak(need, t.m.jar(have, GIVE));
}
