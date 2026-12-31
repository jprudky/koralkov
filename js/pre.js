// Svět předškoláků: hlásky, slabiky, skládání a čtení slov. Všechno se říká nahlas, číst pokyny není potřeba.
import { el } from './beads.js';
import { state, save, earn } from './store.js';
import { t, langId } from './i18n/index.js';
import { tone, fanfare, speak, hush } from './audio.js';
import { headSVG } from './dragon.js';
import { react, burst, calm } from './antics.js';
import { show, home, landing, wardrobe, claim } from './write.js';
import { tale, take, desk, art, glyphSVG, listenTo, hubPage, loosen, joke } from './book.js';
import { artSVG, SCENES } from './tales/index.js';
import { music } from './music.js';
import { sleuth } from './sleuth.js';
import { art as paintRoom } from './art.js';
import { parse, round, options, fits, starters, isVowel, shuffle } from './words.js';

const ROUND = 5;
const EAR = '<svg viewBox="0 0 34 34"><path fill="currentColor" d="M4 13h6l8-7v22l-8-7H4z"/><path d="M23 12q4 5 0 10M27 8q7 9 0 18"/></svg>';
const TICK = '<svg viewBox="0 0 34 34"><path d="M6 18l8 8L28 9"/></svg>';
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
// Dva korálky za slovo bez omylu, jeden po omylu. Správné řešení hra sama nikdy neukáže:
// poradí, jak si ho ověřit, a když to nejde, slovo odloží a vrátí se k němu na konci kola.
const TRIES = { sounds: 2, read: 2, clap: 2, order: 3, build: 3 }, MEMORY = 60;
function game(kind, after) {
  const all = parse(tale().pics), level = Math.min(3, Math.floor((state.pre[kind] || 0) / 2)), seen = state.seen[langId] ||= [];
  const queue = round(kind, all, level, Math.random, seen).map((x, at) => ({ ...x, at }));
  const v = el('main', 'pregame', `<div class="top"><button class="round" data-x="home">${t.home}</button><div class="steps" role="img"></div><div class="stake" role="img"></div><button class="round icon" data-x="listen" aria-label="${t.s.listen}">${EAR}</button></div>
    <div class="task"></div><div class="btns"><button class="big arrow" data-x="check" aria-label="${t.p.check}" hidden>${TICK}</button><button class="big arrow" data-x="next" aria-label="${t.next}" hidden>${NEXT}</button></div><div class="helper">${headSVG(state.worn)}</div>`);
  const $ = q => v.querySelector(q), task = $('.task'), marks = Array(ROUND).fill('todo');
  let i = 0, it, done, busy, misses, hits, picked, placed, stake, gained = 0, asked = false, ask = [];

  const say = (...a) => { ask = a; speak(...a); };
  const mode = () => it.mode || kind;
  const want = () => mode() === 'build' ? [...it.w.word] : it.w.parts;
  const picture = w => `<button class="main" data-x="word" aria-label="${w.word}">${artSVG(w.id)}</button>`;
  const choices = () => `<div class="answers ${it.choices.length > 3 ? 'four' : ''}">${it.choices.map((c, j) => `<button data-c="${j}" aria-label="${c.word}">${artSVG(c.id)}</button>`).join('')}</div>`;
  const tint = x => mode() === 'build' ? isVowel(x) ? 'vowel' : 'consonant' : '';
  const ready = on => { $('[data-x=check]').hidden = !on; };
  const setStake = n => { stake = Math.max(0, Math.min(n, it.back ? 1 : 2)); $('.stake').innerHTML = [0, 1].map(j => `<span class="bead ${j < stake ? '' : 'todo'}"></span>`).join(''); $('.stake').setAttribute('aria-label', t.k.stake(stake)); };
  const steps = () => { $('.steps').innerHTML = marks.map(m => `<span class="bead ${m}"></span>`).join(''); $('.steps').setAttribute('aria-label', t.stepAria(Math.min(ROUND, marks.filter(m => m !== 'todo').length + 1), ROUND)); };

  function next() {
    it = queue[i]; done = busy = false; misses = 0; hits = 0; picked = null; placed = [];
    v.classList.remove('pause'); $('[data-x=next]').hidden = true; ready(false); steps(); setStake(2);
    const w = it.w, m = mode();
    if (m === 'sounds') {
      task.innerHTML = picture(w) + choices();
      say(w.word, t.p.sounds, it.choices.map(c => c.word).join(', '));
    } else if (m === 'read') {
      task.innerHTML = `<div class="word">${syllables(w)}</div>${choices()}`;
      say(t.p.read);
    } else if (m === 'clap') {
      task.innerHTML = `${picture(w)}<div class="beats"></div><div class="drumrow"><button class="drum" data-x="hit" aria-label="${t.p.drum}"></button></div>`;
      say(w.word, t.p.clap);
    } else {
      task.innerHTML = `${picture(w)}<div class="slots">${want().map((_, j) => `<button data-s="${j}" aria-label="${j + 1}"></button>`).join('')}</div>
        <div class="chips">${it.tiles.map((x, j) => `<button data-t="${j}" aria-label="${x}" class="${tint(x)}">${glyphSVG(x)}</button>`).join('')}</div>`;
      say(w.word, t.p[m]);
    }
  }
  const remember = () => { for (const id of new Set([it.w.id, it.match?.id].filter(Boolean))) { const k = seen.indexOf(id); if (k >= 0) seen.splice(k, 1); seen.push(id); } seen.splice(0, seen.length - MEMORY); };
  function win(node, ...words) {
    done = true; earn(stake); gained += stake; marks[it.at] = ''; remember(); save(); fanfare(); ready(false);
    const r = (node || task).getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    react($('.helper .dragon'));
    // Jednou za kolo se zeptá na důvod. Odpovídá se nahlas, hra ji nehodnotí.
    const why = !asked && stake === 2; asked ||= why;
    say(...words, ...(why ? [kind === 'sounds' ? t.p.more : t.p.how] : []));
    $('[data-x=next]').hidden = false; steps();
  }
  /** Omyl: krátká pauza a rada, jak si to ověřit. Vrátí false, když se slovo odkládá. */
  function miss(node, ...tip) {
    tone(1, .2); setStake(mode() === 'build' ? 1 : stake - 1); ready(false); busy = true; v.classList.add('pause');
    if (!calm()) node?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 260 });
    if (++misses >= TRIES[mode()]) {
      done = true; setStake(0);
      if (it.back) marks[it.at] = 'rest'; else { marks[it.at] = 'wait'; queue.push({ ...it, back: true, ...(it.match ? { choices: options(kind, it, all, level) } : {}), ...(it.tiles ? { tiles: shuffle(it.tiles) } : {}) }); }
      steps(); say(it.back ? t.p.other : t.p.later); $('[data-x=next]').hidden = false;
      return false;
    }
    const mine = it;
    speak(...tip);
    setTimeout(() => { if (v.isConnected && it === mine && !done) { busy = false; v.classList.remove('pause'); } }, 1500 + misses * 500);
    return true;
  }
  const slotsNow = () => {
    task.querySelectorAll('.slots button').forEach((s, j) => { const k = placed[j]; s.className = k == null ? '' : `full ${tint(it.tiles[k])}`; s.innerHTML = k == null ? '' : glyphSVG(it.tiles[k]); });
    task.querySelectorAll('[data-t]').forEach((b, j) => { b.disabled = placed.includes(j); });
    ready(want().every((_, j) => placed[j] != null));
  };
  function check() {
    const w = it.w, m = mode();
    if (m === 'sounds' || m === 'read') {
      const b = task.querySelector(`[data-c="${picked}"]`), c = it.choices[picked];
      if (c === it.match) {
        b.classList.add('right');
        if (m === 'sounds') { task.querySelector('.main').insertAdjacentHTML('beforeend', `<b>${first(w)}</b>`); b.insertAdjacentHTML('beforeend', `<b>${first(c)}</b>`); }
        win(b, m === 'sounds' ? `${w.word}, ${c.word}.` : c.word);
      } else if (miss(b, ...(m === 'sounds' ? [w.word, c.word, t.p.same] : [c.word, t.p.peek]))) {
        // Nové obrázky, aby se nedalo jen vyškrtávat.
        it.choices = options(kind, it, all.filter(x => x !== c), level); picked = null;
        setTimeout(() => { if (v.isConnected && !done) task.querySelector('.answers').outerHTML = choices(); }, 700);
      }
    } else if (m === 'clap') {
      const beats = task.querySelector('.beats');
      if (hits === w.parts.length) { beats.innerHTML = syllables(w); task.querySelector('.drumrow').hidden = true; win(beats, w.word); return; }
      hits = 0; miss(beats, t.p.slow, w.word, t.p.clap); beats.innerHTML = '';
    } else {
      const got = placed.map(k => it.tiles[k]), n = fits(want(), got), row = task.querySelector('.slots');
      if (n === want().length) { win(row, w.word); return; }
      const help = misses > 0 && n > 0;
      if (miss(row, t.p.made, got.join('').toLowerCase(), t.p.want, w.word, ...(help ? [t.p.keep] : []))) {
        // Napřed hledá chybu dítě samo, teprve po druhém omylu zůstane začátek, který sedí.
        if (help) placed = want().map((_, j) => j < n ? placed[j] : null);
        slotsNow(); ready(false);
        setTimeout(() => { if (v.isConnected && !done) slotsNow(); }, 2600);
      }
    }
  }
  v.onclick = e => {
    const b = e.target.closest('button'), x = b?.dataset.x;
    if (e.target.closest('.dragon')) { react($('.helper .dragon')); return; }
    if (!b) return;
    if (x === 'home') { hush(); home(); }
    else if (x === 'listen') speak(...ask);
    else if (x === 'word') speak(it.w.word);
    else if (x === 'next') { hush(); if (++i < queue.length) next(); else end(); }
    else if (b.dataset.sy) {
      if (!done && kind === 'read' && stake > 1) setStake(1);          // přečíst slabiku nahlas je pomoc
      speak(it.w.parts[+b.dataset.sy].toLowerCase()); tone(+b.dataset.sy + 4, .06);
    } else if (done || busy) return;
    else if (x === 'check') { hush(); check(); }
    else if (b.dataset.c) {
      // Ťuknutí obrázek jen vybere a řekne, odpovědí je až tlačítko s fajfkou.
      picked = +b.dataset.c; task.querySelectorAll('[data-c]').forEach(a => { a.classList.toggle('picked', a === b); a.setAttribute('aria-pressed', a === b); });
      speak(it.choices[picked].word); ready(true);
    } else if (b.dataset.t) {
      const at = want().findIndex((_, j) => placed[j] == null), x = it.tiles[+b.dataset.t];
      if (at < 0) return;
      placed[at] = +b.dataset.t; tone(at + 3); slotsNow();
      // Samostatná souhláska by se přečetla jménem písmene („em“), proto zní jen tón.
      if (mode() !== 'build' || isVowel(x)) speak(x.toLowerCase());
    } else if (b.dataset.s) { placed[+b.dataset.s] = null; tone(2, .1); slotsNow(); }
    else if (x === 'hit') {
      if (hits === 0) { hush(); task.querySelector('.beats').innerHTML = ''; }
      if (hits >= 6) return;
      hits++; tone(hits + 2, .12); task.querySelector('.beats').insertAdjacentHTML('beforeend', '<button class="bead" data-x="undo" aria-label="−"></button>'); ready(true);
    } else if (x === 'undo') { hits--; b.remove(); ready(hits > 0); }
  };
  function end() {
    const good = gained >= 7;      // pouhé hádání vynese kolem pěti
    if (good) state.pre[kind] = (state.pre[kind] || 0) + 1;            // těžší slova přijdou, až jdou tahle
    const gift = good && claim().at(-1); save();
    const said = good ? t.p.well : t.p.tried;
    const f = el('main', 'finish', `<h2>${gift ? t.w.got(t.w.items[gift.id]) : said}</h2><div class="prize" style="--b:40px">${'<span class="bead"></span>'.repeat(gained)}</div><div class="cheer">${headSVG(state.worn)}</div>
      <div class="btns">${after ? `<button class="big arrow" data-x="after" aria-label="${t.next}">${NEXT}</button>` : `${good ? `<button class="big" data-x="joke">${t.s.prize}</button>` : ''}<button class="round tall" data-x="home">${t.toDragon}</button><button class="round tall" data-x="again">${t.again}</button>`}</div>`);
    f.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (e.target.closest('.dragon')) react(f.querySelector('.dragon'));
      if (x) { hush(); if (x === 'after') after(); else if (x === 'joke') joke(); else if (x === 'home') home(); else game(kind); }
    };
    show(f); if (good) fanfare(); speak(said);
    setTimeout(() => { if (f.isConnected) react(f.querySelector('.dragon')); }, 700);
  }
  show(v); next();
}
