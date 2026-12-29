// Svět předškoláků: hlásky, slabiky, skládání a čtení slov. Všechno se říká nahlas, číst pokyny není potřeba.
import { el } from './beads.js';
import { state, save, earn } from './store.js';
import { t } from './i18n/index.js';
import { tone, fanfare, speak, hush } from './audio.js';
import { headSVG } from './dragon.js';
import { react, burst } from './antics.js';
import { show, home, landing, wardrobe, claim } from './write.js';
import { tale, take, desk, art, glyphSVG, listenTo, hubPage, loosen, joke } from './book.js';
import { artSVG, SCENES } from './tales/index.js';
import { music } from './music.js';
import { sleuth } from './sleuth.js';
import { art as paintRoom } from './art.js';
import { parse, round, starters, isVowel, shuffle } from './words.js';

const ROUND = 5;
const EAR = '<svg viewBox="0 0 34 34"><path fill="currentColor" d="M4 13h6l8-7v22l-8-7H4z"/><path d="M23 12q4 5 0 10M27 8q7 9 0 18"/></svg>';
const NEXT = '<svg viewBox="0 0 34 34"><path d="M6 17h21M18 8l9 9-9 9"/></svg>';
const syllables = w => `<span class="sy">${w.parts.map((p, i) => `<button data-sy="${i}" class="${i % 2 ? 'odd' : ''}">${glyphSVG(p)}</button>`).join('')}</span>`;
// Písmena se kreslí stejným písmem, jakým se obtahují, aby mělo „a“ všude stejný tvar.
const first = w => `<span class="fw"><em>${glyphSVG([...w.word][0])}</em>${[...w.word].length > 1 ? glyphSVG([...w.word].slice(1).join('')) : ''}</span>`;

/* ---------- Domů ---------- */
const TILES = [['sounds', 'bee'], ['syll', 'fish'], ['build', 'Aa'], ['read', 'owl'], ['trace', 'a'], ['hand', 'cloud'], ['tales', 'moon'], ['music', 'note'], ['art', 'palette'], ['closet', 'head'], ['sleuth', 'lens']];
export const tiles = () => `<section class="pretiles">${TILES.map(([id, pic]) => `<button data-pre="${id}">${pic === 'head' ? `<i>${headSVG(state.worn)}</i>` : pic.length < 3 ? glyphSVG(pic) : artSVG(pic)}<span>${t.p.games[id] || t.y[id] || t.z.name}</span></button>`).join('')}</section>`;
export function preClick(e) {
  const id = e.target.closest('[data-pre]')?.dataset.pre;
  if (id) ({ trace: () => trace(), hand: loosen, tales: listening, closet: wardrobe, music, art: paintRoom, sleuth: () => sleuth() }[id] || (() => game(id)))();
  return !!id;
}
function listening() {
  hubPage(t.p.games.tales, `<div class="tiles books">${SCENES.map((b, i) => `<button data-go="${i}">${artSVG(b.cover)}<span>${tale().stories[i][0]}</span></button>`).join('')}</div>`, i => listenTo(+i, listening));
}
/** Část denní výpravy: hry se střídají. */
export const daily = after => game(['sounds', 'syll', 'build', 'read'][take('pregame', [0, 1, 2, 3], 1)[0]], after);

/* ---------- Písmenka ---------- */
export function trace(after) {
  const all = starters(parse(tale().pics)), set = take('trace', all, after ? 1 : 3).map(i => all[i]);
  const head = w => () => `<div class="model pic">${artSVG(w.id)}<b>${first(w)}</b></div>`;
  desk(set.flatMap(({ c, w }) => [0, 1].map(() => ({ text: c, guide: true, say: t.p.trace, read: w.word, head: head(w) }))), (done, start) => {
    for (const { c } of set) state.wrote[c] = (state.wrote[c] || 0) + 1;
    save();
    if (after) after(); else landing(art(done), start, () => trace());
  });
}

/* ---------- Hry se slovy ---------- */
function game(kind, after) {
  const all = parse(tale().pics), level = Math.min(3, Math.floor((state.pre[kind] || 0) / 2)), items = round(kind, all, level);
  const v = el('main', 'pregame', `<div class="top"><button class="round" data-x="home">${t.home}</button><div class="steps" role="img"></div><button class="round icon" data-x="listen" aria-label="${t.s.listen}">${EAR}</button></div>
    <div class="task"></div><div class="btns"><button class="big arrow" data-x="next" aria-label="${t.next}" hidden>${NEXT}</button></div><div class="helper">${headSVG(state.worn)}</div>`);
  const $ = q => v.querySelector(q), task = $('.task');
  let i = 0, it, won, misses, at, hits, ask = [];

  const say = (...a) => { ask = a; speak(...a); };
  const picture = w => `<button class="main" data-x="word" aria-label="${w.word}">${artSVG(w.id)}</button>`;
  const choices = () => `<div class="answers">${it.choices.map((c, j) => `<button data-c="${j}" aria-label="${c.word}">${artSVG(c.id)}</button>`).join('')}</div>`;
  const slots = n => `<div class="slots">${Array.from({ length: n }, () => '<span></span>').join('')}</div>`;
  const chips = (list, cls = () => '') => `<div class="chips">${list.map(([x, j]) => `<button data-t="${j}" data-v="${x}" aria-label="${x}" class="${cls(x)}">${glyphSVG(x)}</button>`).join('')}</div>`;

  function next() {
    it = items[i]; won = false; misses = 0; at = 0; hits = 0;
    $('[data-x=next]').hidden = true;
    $('.steps').innerHTML = Array.from({ length: ROUND }, (_, j) => `<span class="bead ${j < i ? '' : 'todo'}"></span>`).join('');
    $('.steps').setAttribute('aria-label', t.stepAria(i + 1, ROUND));
    const w = it.w;
    if (kind === 'sounds') {
      task.innerHTML = picture(w) + choices();
      say(w.word, t.p.sounds, it.choices.map(c => c.word).join(', '));
    } else if (kind === 'read') {
      task.innerHTML = `<div class="word">${syllables(w)}</div>${choices()}`;
      say(t.p.read);
    } else if (kind === 'build') {
      task.innerHTML = picture(w) + slots(it.tiles.length > [...w.word].length ? [...w.word].length : it.tiles.length) + chips(it.tiles.map((x, j) => [x, j]), x => isVowel(x) ? 'vowel' : 'consonant');
      say(w.word, t.p.build);
    } else if (it.mode === 'order') {
      let list = shuffle(w.parts.map((x, j) => [x, j]));
      if (list.every(([, j], n) => j === n)) list = list.reverse();     // ať není hned hotovo
      task.innerHTML = picture(w) + slots(w.parts.length) + chips(list);
      say(w.word, t.p.order);
    } else {
      task.innerHTML = `${picture(w)}<div class="beats"></div><div class="drumrow"><button class="drum" data-x="hit" aria-label="${t.p.drum}"></button><button class="big" data-x="check" aria-label="${t.p.check}" hidden><svg viewBox="0 0 34 34"><path d="M6 18l8 8L28 9"/></svg></button></div>`;
      say(w.word, t.p.clap);
    }
  }
  function win(node, ...words) {
    won = true; earn(1); save(); fanfare();
    const r = (node || task).getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    react($('.helper .dragon'));
    say(...words);
    $('[data-x=next]').hidden = false;
    $('.steps').children[i].classList.remove('todo');
  }
  function miss(node) {
    tone(1, .2);
    node?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 260 });
    return ++misses;
  }
  function choose(b) {
    const c = it.choices[+b.dataset.c];
    if (c === it.match) {
      b.classList.add('right');
      const main = task.querySelector('.main');
      if (kind === 'sounds') { main.insertAdjacentHTML('beforeend', `<b>${first(it.w)}</b>`); b.insertAdjacentHTML('beforeend', `<b>${first(c)}</b>`); win(b, `${it.w.word}, ${c.word}.`); }
      else win(b, c.word);
    } else {
      b.classList.add('wrong'); speak(c.word, t.p.again);
      if (miss(b) > 1) task.querySelectorAll('[data-c]')[it.choices.indexOf(it.match)].classList.add('call');
    }
  }
  function put(b) {
    const want = kind === 'build' ? [...it.w.word] : it.w.parts;
    if (b.dataset.v !== want[at]) {
      miss(b);
      if (misses > 2) [...task.querySelectorAll('[data-t]:not([disabled])')].find(x => x.dataset.v === want[at])?.classList.add('call');
      return;
    }
    const slot = task.querySelectorAll('.slots span')[at++];
    slot.innerHTML = b.innerHTML; slot.className = `full ${b.className.replace('call', '')}`;
    b.disabled = true; b.classList.remove('call'); tone(at + 2);
    // Samostatná souhláska by se přečetla jménem písmene („em“), proto zní jen tón.
    if (kind !== 'build' || isVowel(b.dataset.v)) speak(b.dataset.v.toLowerCase());
    if (at === want.length) setTimeout(() => { if (v.isConnected && !won) win(task.querySelector('.slots'), it.w.word); }, 550);
  }
  function check() {
    const n = it.w.parts.length;
    if (hits === n) { task.querySelector('.beats').innerHTML = syllables(it.w); task.querySelector('.drumrow').hidden = true; win(task.querySelector('.beats'), it.w.word); return; }
    miss(task.querySelector('.beats')); hits = 0;
    task.querySelector('.beats').innerHTML = syllables(it.w);          // ukáže, kde se slovo dělí
    task.querySelector('[data-x=check]').hidden = true;
    speak(t.p.listen, ...it.w.parts.map(p => p.toLowerCase()), t.p.again);
  }
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x, b = e.target.closest('button');
    if (e.target.closest('.dragon')) { react($('.helper .dragon')); return; }
    if (!b) return;
    if (x === 'home') { hush(); home(); }
    else if (x === 'listen') speak(...ask);
    else if (x === 'word') speak(it.w.word);
    else if (b.dataset.sy) { speak(it.w.parts[+b.dataset.sy].toLowerCase()); tone(+b.dataset.sy + 4, .06); }
    else if (x === 'next') { hush(); if (++i < ROUND) next(); else end(); }
    else if (won) return;
    else if (b.dataset.c) choose(b);
    else if (b.dataset.t) put(b);
    else if (x === 'hit') {
      if (hits === 0) { hush(); task.querySelector('.beats').innerHTML = ''; }
      if (hits >= 6) return;
      hits++; tone(hits + 2, .12); task.querySelector('.beats').insertAdjacentHTML('beforeend', '<span class="bead"></span>'); task.querySelector('[data-x=check]').hidden = false;
    } else if (x === 'check') check();
  };
  function end() {
    state.pre[kind] = (state.pre[kind] || 0) + 1;
    const gift = claim().at(-1); save();
    const f = el('main', 'finish', `<h2>${gift ? t.w.got(t.w.items[gift.id]) : t.p.well}</h2><div class="prize" style="--b:40px">${'<span class="bead"></span>'.repeat(ROUND)}</div><div class="cheer">${headSVG(state.worn)}</div>
      <div class="btns">${after ? `<button class="big arrow" data-x="after" aria-label="${t.next}">${NEXT}</button>` : `<button class="big" data-x="joke">${t.s.prize}</button><button class="round tall" data-x="home">${t.toDragon}</button><button class="round tall" data-x="again">${t.again}</button>`}</div>`);
    f.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (e.target.closest('.dragon')) react(f.querySelector('.dragon'));
      if (x) { hush(); if (x === 'after') after(); else if (x === 'joke') joke(); else if (x === 'home') home(); else game(kind); }
    };
    show(f); fanfare(); speak(t.p.well);
    setTimeout(() => { if (f.isConnected) react(f.querySelector('.dragon')); }, 700);
  }
  show(v); next();
}
