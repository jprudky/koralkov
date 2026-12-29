import { games } from './games/index.js';
import { makeRound, firstStep } from './tasks.js';
import { state, save, reset, earn, pre, enterWorld, trial, setTrial } from './store.js';
import { el, barHTML, goldHTML, digitsHTML } from './beads.js';
import { dragonSVG, headSVG, flyerSVG, setHero, hero } from './dragon.js';
import { t, langs, langId, setLang, detect } from './i18n/index.js';
import { tone, fanfare, speak, hush, findVoice, trySound, trySpeech } from './audio.js';
import { react, peek } from './antics.js';
import { paper } from './ink.js';
import { setup, wardrobe, metres, claim } from './write.js';
import { loosen, letters, stories, joke } from './book.js';
import { artSVG } from './tales/index.js';
import { tiles, preClick } from './pre.js';
import { tag, fillTag, hello, naming } from './name.js';
import { setupQuest, banner, questClick, asleep, rest, townButton } from './quest.js';
import { trialBar, trialClick, startTrial } from './trial.js';
import { town } from './town.js';
import { robotCard, robotClick } from './robot/room.js';
import { guides, TOPICS, topicName } from './guide/index.js';

const app = document.getElementById('app');
const $ = (s, r = app) => r.querySelector(s);
const spine = (g, l) => games.indexOf(g) * 3 + l;             // 1–9: který osten úroveň dává
const spines = () => Array.from({ length: 9 }, (_, i) => !!state.done[games[Math.floor(i / 3)].id + (i % 3 + 1)]);
const show = node => { app.replaceChildren(node); scrollTo(0, 0); };
// Příklad v pořadí, jak ho píše zvolený jazyk (a jak právě leží na podložce).
const pair = (game, a, b, turned = false) => turned !== (game.id === 'mul' && !!t.groupFirst) ? [b, a] : [a, b];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Obtížnost ---------- */
const RANGES = [10, 20, 50, 100];
const TABLES = [[2, 5, 10], [2, 3, 4, 5, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]];
const TABLE_NAMES = ['2, 5, 10', '2–5, 10', '1–10'];
const ranges = g => {
  const s = state.settings;
  const [label, names, on] = g.id === 'mul'
    ? [t.tables, TABLE_NAMES, i => String(TABLES[i]) === String(s.tables)]
    : [t.upTo, RANGES, i => s.max[g.id] === RANGES[i]];
  return `<div class="range" role="group" aria-label="${t.games[g.id].name}: ${label}"><span>${label}</span><div>${names.map((n, i) => `<button data-r="${i}" aria-pressed="${on(i)}">${n}</button>`).join('')}</div></div>`;
};
function setRange(id, i) {
  if (id === 'mul') state.settings.tables = [...TABLES[i]]; else state.settings.max[id] = RANGES[i];
  save();
}

/* ---------- Domů ---------- */
/** Nastaví postavu i texty podle toho, kdo si hraje. */
function enter() {
  setHero(pre() ? state.settings.friend : 'dragon');
  setLang(state.settings.lang || detect(), hero());
}
/** První spuštění: kdo si bude hrát? */
function who() {
  const v = el('main', 'who', `<h2>${t.p.who}</h2><div class="pair">${[['pre', 'unicorn', t.p.little], ['school', 'dragon', t.p.big]].map(([w, h, n]) => `<button data-world="${w}">${headSVG([], h)}<span>${n}</span></button>`).join('')}</div>`);
  v.onclick = e => { const w = e.target.closest('[data-world]')?.dataset.world; if (w) { enterWorld(w); enter(); home(); } };
  show(v);
}
function home() {
  hush();
  if (!state.settings.world) { who(); return; }
  if (rest()) return;
  const little = pre();
  const v = el('main', little ? 'home pre' : 'home', `
    <section class="hero ${asleep() ? 'asleep' : ''}"><h1>Korálkov</h1>
      <div class="corner"><label class="lang"><svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 4a13 13 0 100 26 13 13 0 000-26zM4 17h26M17 4c-9 8-9 18 0 26M17 4c9 8 9 18 0 26"/></svg><select aria-label="${t.language}">${Object.entries(langs).map(([id, l]) => `<option value="${id}" ${id === langId ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
        <button class="world" data-world="${little ? 'school' : 'pre'}">${headSVG([], little ? 'dragon' : 'unicorn')}<span>${little ? t.p.big : t.p.little}</span></button>${tag()}</div>
      <button class="parent">${t.parents}</button>${little
        ? `<div class="meadow">${artSVG('rainbow')}${artSVG('cloud')}<div data-head>${flyerSVG(state.worn)}</div>${artSVG('flower')}</div>`
        : dragonSVG(spines(), t.dragonAria(spines().filter(Boolean).length), state.worn)}</section>
    ${trialBar()}<section class="treasure">${banner()}${townButton()}<button class="hoard" data-q="hoard"><span>${t.treasure}</span><b>${state.gold}</b><span class="pile">${state.gold && state.gold < 300 ? goldHTML(state.gold) : ''}</span></button></section>
    ${little ? tiles() : `<section class="games">${games.map(g => `
      <div class="game" data-g="${g.id}"><h2>${t.games[g.id].name}</h2><p>${t.games[g.id].about}</p>${ranges(g)}<div class="levels">${t.games[g.id].levels.map((l, i) =>
        `<button data-l="${i + 1}">${l}${barHTML(spine(g, i + 1), state.done[g.id + (i + 1)] ? '' : 'ghost')}</button>`).join('')}</div></div>`).join('')}
      <div class="game" data-g="fly"><h2>${t.w.name}</h2><p>${t.w.about}</p>
        <div class="range"><span>${t.w.flown} ${metres(state.fly)}</span><div><button data-w="3">${t.w.closet}</button></div></div>
        <div class="levels">${t.w.levels.map((l, i) => `<button data-w="${i}">${l}</button>`).join('')}</div></div>
      ${robotCard()}
    </section>`}`);
  fillTag(v);
  v.onclick = e => {
    const world = e.target.closest('[data-world]')?.dataset.world;
    if (world) { enterWorld(world); enter(); home(); return; }
    if (e.target.closest('[data-name]')) { if (!hello()) naming(); else react(v.querySelector('[data-head] .dragon') || $('.hero > .dragon', v), 'hop'); return; }
    if (preClick(e) || questClick(e) || robotClick(e)) return;
    const w = e.target.closest('[data-w]');
    if (w) { [loosen, letters, stories, wardrobe][+w.dataset.w](); return; }
    if (e.target.closest('[data-head]')) { react(v.querySelector('[data-head] .dragon') || $('.hero > .dragon', v)); hello(); return; }
    const b = e.target.closest('[data-l]'), s = e.target.closest('[data-bar]'), r = e.target.closest('[data-r]');
    if (r) {
      setRange(r.closest('[data-g]').dataset.g, +r.dataset.r);
      for (const x of r.parentNode.children) x.setAttribute('aria-pressed', x === r);
      tone(4, .05);
    }
    if (b) play(games.find(g => g.id === b.closest('[data-g]').dataset.g), +b.dataset.l);
    else if (s) { tone(+s.dataset.bar); speak(s.dataset.bar); }
  };
  $('select', v).onchange = e => { state.settings.lang = e.target.value; save(); enter(); home(); };
  const p = $('.parent', v);
  let timer;
  const stop = () => { clearTimeout(timer); p.classList.remove('hold'); };
  p.onpointerdown = () => { p.classList.add('hold'); timer = setTimeout(parents, 1200); };
  p.onpointerup = p.onpointerleave = p.onpointercancel = stop;
  p.oncontextmenu = e => e.preventDefault();
  p.onkeydown = e => { if (e.key === 'Enter') parents(); };
  show(v);
}

/* ---------- Kolo pěti úloh ---------- */
function play(game, level, after) {
  const key = game.id + level;
  const round = makeRound(game, level, { ...state.settings, max: state.settings.max[game.id] }, state.retry[key], Math.random, state.sharp[key]);
  const back = new Set();                                    // úlohy, které se po společném počítání vracejí na konec kola
  let i = 0, typed = '', first = true, busy = false, open = false, solved = false, turned = false, veiled = false, rig = null, a, b;
  let stake = 2, tries = 0, counted = 0, run = 0, gained = 0, clean = true, fast = false;   // stake = korálky, které teď úloha vynese

  const v = el('main', 'play', `
    <div class="top"><button class="round" data-home>${t.home}</button><div class="steps" role="img"></div><button class="round icon" data-write></button><button class="round icon" data-sound></button></div>
    <div class="eqrow"><button class="eq" aria-label="${t.readAria}"></button><p class="say" aria-live="polite"></p></div>
    <div class="mat"></div><div class="stake" role="img"></div>
    <div class="pad"><div class="paper"></div>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('')}<button class="zero" data-d="0">0</button>
      <button class="del" aria-label="${t.del}"><svg viewBox="0 0 34 34"><path d="M11 7h17a2 2 0 012 2v16a2 2 0 01-2 2H11L3 17zM15 13l8 8M23 13l-8 8"/></svg></button>
      <button class="ok" aria-label="${t.ok}"><svg viewBox="0 0 34 34"><path d="M6 18l8 8L28 9"/></svg></button><button class="next">${t.next}</button></div>`);
  v.dataset.g = game.id;
  const mat = $('.mat', v), pad = $('.pad', v), eq = $('.eq', v), msg = $('.say', v);

  let quiet = false;                                         // při zadání čte příklad i pokyn až next()
  // text může být dvojice [napsat, přečíst]; aloud: false = jen napsat
  let spokenMsg = '';
  const say = (x, aloud = true) => {
    const [text, voice] = Array.isArray(x) ? x : [x, x];
    msg.textContent = text; spokenMsg = voice;
    if (aloud && !quiet) speak(voice);
  };
  const shown = () => pair(game, a, b, turned);
  const problem = () => t.spoken[game.id](...shown());
  const drawEq = () => { const [x, y] = veiled ? '??' : shown().map(digitsHTML); eq.innerHTML = `${x} ${t.sign[game.id]} ${y} = <span class="ans">${typed ? digitsHTML(typed) : '?'}</span>`; };
  const drawSteps = () => {
    const s = $('.steps', v);
    s.innerHTML = Array.from({ length: round.length }, (_, j) => `<span class="bead ${j < i + (solved ? 1 : 0) ? '' : 'todo'}"></span>`).join('');
    s.setAttribute('aria-label', t.stepAria(i + 1, round.length));
  };
  const setStake = n => { stake = n; const s = $('.stake', v); s.innerHTML = [0, 1].map(j => `<span class="bead ${j < n ? '' : 'todo'}"></span>`).join(''); s.setAttribute('aria-label', t.k.stake(n)); };
  const slip = () => { if (stake > 1) setStake(1); };
  const drawSound = () => {
    const s = $('[data-sound]', v), on = state.settings.sound;
    s.innerHTML = `<svg viewBox="0 0 34 34"><path fill="currentColor" d="M4 13h6l8-7v22l-8-7H4z"/><path d="${on ? 'M23 12q4 5 0 10M27 8q7 9 0 18' : 'M23 13l8 8M31 13l-8 8'}"/></svg>`;
    s.setAttribute('aria-label', on ? t.soundOff : t.soundOn);
  };
  // Odpověď rukou: okénko na každý řád, přečtená číslice se hned ukáže v příkladu.
  const boxes = paper($('.paper', v), game.id === 'mul' && state.settings.tables.includes(10) ? 3 : 2, s => {
    if (busy || solved) return;
    typed = s.replace(/^0+(?=\d)/, ''); drawEq();
  });
  const drawWrite = () => {
    const on = state.settings.write, b = $('[data-write]', v);
    v.classList.toggle('hand', on);
    b.innerHTML = on
      ? '<svg viewBox="0 0 34 34"><rect x="3" y="8" width="28" height="18" rx="4"/><path d="M9 14h.1M15 14h.1M21 14h.1M26 14h.1M11 20h12"/></svg>'
      : '<svg viewBox="0 0 34 34"><path d="M5 29l2-8L23 5l6 6-16 16zM19 9l6 6"/></svg>';
    b.setAttribute('aria-label', on ? t.w.keys : t.w.write);
    boxes.reset();
  };
  const setOpen = on => { open = on; v.classList.toggle('building', !on); };
  const clearMat = () => { rig?.off?.(); rig = null; mat.replaceChildren(); };
  const beads = () => {
    clearMat(); setOpen(false);
    rig = game.mount({ mat, a, b, level, say, tone, slip, write: (x, y) => pair(game, x, y).join(` ${t.sign[game.id]} `),
      veil: on => { veiled = on; drawEq(); }, turn: on => { turned = on; drawEq(); }, ready: () => { if (!solved) setOpen(true); } });
  };

  function next() {
    [a, b] = round[i];
    typed = ''; first = true; solved = turned = veiled = false; busy = false; tries = counted = 0; boxes.clear(); setStake(back.has(i) ? 1 : 2);
    pad.classList.remove('done');
    drawEq(); drawSteps();
    if (level < 3) { quiet = true; beads(); quiet = false; speak(...(veiled ? [] : [problem()]), spokenMsg); return; }
    clearMat(); setOpen(true);
    say(t.k.head, false);
    speak(problem());
    const box = el('div', 'center think', `<p></p><button class="round tall">${t.k.hint}</button>`);
    // Rada je první krok postupu. Korálky přijdou na řadu až po ní.
    box.lastChild.onclick = () => { if (busy || solved) return; slip(); if (box.classList.contains('told')) { beads(); return; } advise(); };
    mat.append(box);
  }
  /** Napoví první krok, ne výsledek. */
  function advise() {
    const { p, m, r } = firstStep(game.id, a, b), id = game.id, x = id === 'mul';
    const eqn = x ? pair(game, p, b) : [a, p], more = x ? pair(game, r, b) : null;
    const text = t.k.step(`${eqn.join(` ${t.sign[id]} `)} = ${m}`, more ? more.join(` ${t.sign[id]} `) : `${t.sign[id]} ${r}`);
    say([text, t.k.step(t.k.is(t.spoken[id](...eqn), m), more ? t.spoken[id](...more) : `${t.k.word[id]} ${r}`)]);
    const box = $('.think', mat);
    if (box) { box.classList.add('told'); box.firstChild.textContent = text; box.lastChild.textContent = t.takeBeads; }
  }

  async function check() {
    if (open && !busy && !solved) boxes.flush();
    if (!typed || busy || !open || solved) return;
    const right = +typed === game.solve(a, b), fact = `${game.id}:${a}:${b}`;
    if (first) {
      const s = state.stats[game.id] ||= { n: 0, first: 0 };
      s.n++; if (right) s.first++;
      const q = (state.retry[key] || []).filter(r => r[0] !== a || r[1] !== b);
      if (!right) { q.push([a, b]); state.misses[fact] = (state.misses[fact] || 0) + 1; }
      state.retry[key] = q.slice(-12);
    }
    if (right) {
      solved = true; earn(stake); gained += stake;
      if (stake === 2) run++; else { run = 0; clean = false; }
      if (state.settings.write) boxes.learn();
      save(); peek(mat);
      drawSteps(); fanfare();
      say(t.correct(cap(problem()), +typed));
      pad.classList.add('done');
      return;
    }
    // Chyba nikdy neprozradí výsledek: nejdřív další pokus, pak rada, pak korálky a společné počítání bez posledního čísla.
    first = false; tries++; slip(); save();
    tone(0, .25);
    typed = ''; boxes.clear(); drawEq();
    busy = true; pad.classList.add('off');
    const free = () => { busy = false; pad.classList.remove('off'); };
    if (tries < 3) {
      if (tries === 1) say(t.k.retry); else advise();
      await new Promise(r => setTimeout(r, tries * 1300));    // chvilka na přemýšlení, zběsilé hádání se nevyplatí
      if (v.isConnected) free();
      return;
    }
    if (!rig) { free(); beads(); return; }
    counted++; setStake(0); say(t.k.together);
    if (!back.has(i)) { round.push([a, b]); back.add(i).add(round.length - 1); drawSteps(); }
    const c = el('div', 'counter');
    await new Promise(r => setTimeout(r, 1500));
    if (!v.isConnected) return;
    mat.append(c);
    let step = 0;
    await rig.count((n, last) => { if (v.isConnected) { c.textContent = last && counted < 2 ? '?' : n; tone(step++ + 2); } });
    if (!v.isConnected) return;
    await new Promise(r => setTimeout(r, 900));
    c.remove(); free(); say(t.k.last);
  }

  const type = d => {
    if (!open || busy || solved) return;
    typed = (typed === '0' ? '' : typed).length < 3 ? (typed === '0' ? '' : typed) + d : typed;
    tone(3, .05); drawEq();
  };
  const del = () => { if (!busy && !solved) { typed = state.settings.write ? '' : typed.slice(0, -1); boxes.clear(); drawEq(); } };
  const forward = () => { if (!solved) return; 
    if (run >= 3 && !back.size && i < round.length - 1) {       // kdo to umí, nemusí se nudit: zbytek kola dostane připsaný
      const rest = 2 * (round.length - 1 - i); earn(rest); gained += rest; fast = true; i = round.length;
    }
    if (++i < round.length) next(); else leave(() => finish(game, level, after, { gained, clean, fast })); };
  const keys = e => {
    if (/^\d$/.test(e.key)) type(e.key);
    else if (e.key === 'Backspace') del();
    else if (e.key === 'Enter' && !e.target.closest?.('button')) solved ? forward() : check();
  };
  const leave = to => { removeEventListener('keydown', keys); clearMat(); to(); };
  addEventListener('keydown', keys);

  pad.onclick = e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.d) type(t.dataset.d);
    else if (t.classList.contains('del')) del();
    else if (t.classList.contains('ok')) check();
    else forward();
  };
  eq.onclick = () => { if (!veiled) speak(problem()); };
  $('[data-home]', v).onclick = () => leave(home);
  $('[data-sound]', v).onclick = () => { state.settings.sound = !state.settings.sound; save(); hush(); drawSound(); if (state.settings.sound) tone(5); };
  $('[data-write]', v).onclick = () => { state.settings.write = !state.settings.write; save(); if (!solved) typed = ''; drawWrite(); drawEq(); };
  drawSound();
  show(v);
  drawWrite();
  next();
}

/* ---------- Konec kola ---------- */
function finish(game, level, after, { gained, clean, fast }) {
  const key = game.id + level, isNew = !state.done[key], n = spine(game, level);
  state.done[key] = (state.done[key] || 0) + 1;
  state.sharp[key] = clean ? (state.sharp[key] || 0) + 1 : 0;
  const gift = claim().at(-1); save();
  const full = spines().every(Boolean);
  const tens = Math.floor(state.gold / 10) > Math.floor((state.gold - gained) / 10);
  const title = !isNew ? t.grew : full ? t.allSpines : t.newSpine;
  const v = el('main', 'finish', `<h2>${title}</h2><div class="prize">${isNew ? barHTML(n) : goldHTML(gained)}</div>${fast ? `<p>${t.k.fast}</p>` : ''}
    <div class="sum"><span class="pile">${goldHTML(state.gold)}</span><span>${t.goldTotal(state.gold)}${tens ? `<br>${t.swapped}` : ''}</span></div>
    ${gift ? `<div class="gift">${headSVG(state.worn)}</div><p>${t.w.got(t.w.items[gift.id])}</p>` : ''}
    <div class="btns">${after ? `<button class="big" data-x="after">${t.next}</button>` : `<button class="big" data-x="joke">${t.s.prize}</button><button class="round tall" data-x="home">${t.toDragon}</button><button class="round tall" data-x="again">${t.again}</button>`}</div>`);
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'after') after(); else if (x === 'home') home(); else if (x === 'joke') joke(); else if (x) play(game, level);
  };
  show(v);
  fanfare(); speak(title, ...(fast ? [t.k.fast] : []));
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    v.querySelectorAll('.prize .bead').forEach((b, j) => b.animate([{ transform: 'translateY(-60vh)' }, { transform: 'translateY(0)' }], { duration: 520, delay: j * 90, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'backwards' }));
}

/* ---------- Pro rodiče ---------- */
function parents() {
  const s = state.settings;
  const hard = Object.entries(state.misses).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, c]) => {
    const [id, a, b] = k.split(':'), g = games.find(x => x.id === id);
    return g ? `<span>${pair(g, +a, +b).join(` ${t.sign[id]} `)} (${+c}×)</span>` : '';
  }).join('');
  const v = el('main', 'parents', `
    <header><h2>${t.pTitle}: ${pre() ? t.p.little : t.p.big}</h2><button class="round" data-x="home">${t.pBack}</button></header>
    <section class="try"><h3>${t.x.title}</h3><p>${t.x.text}</p><p style="margin-top:10px"><button class="round" data-x="${trial.on ? 'end' : 'trial'}">${trial.on ? t.x.end : t.x.start}</button></p></section>
    <section class="guide"><h3>${t.g.title}</h3><p>${t.g.intro}</p>${TOPICS[pre() ? 'pre' : 'school'].map(k => `<details><summary>${topicName(t, k)}</summary><h4>${t.g.idea}</h4><p>${guides[langId][k][0]}</p><h4>${t.g.home}</h4><p>${guides[langId][k][1]}</p></details>`).join('')}<p class="soft">${t.g.note}</p></section>
    <section><h3>${t.pHow}</h3><table><thead><tr><th>${t.pGame}</th><th>${t.pSolved}</th><th>${t.pFirst}</th></tr></thead><tbody>${games.map(g => {
      const x = state.stats[g.id];
      return `<tr><td>${t.games[g.id].name}</td><td>${x ? +x.n : 0}</td><td>${x ? Math.round(100 * x.first / x.n) + ' %' : t.pNone}</td></tr>`;
    }).join('')}</tbody></table></section>
    <section><h3>${t.pWrong}</h3><div class="hard">${hard || `<span>${t.pNoWrong}</span>`}</div></section>
    <section><h3>${t.pTables}</h3><div class="pick">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button data-t="${n}" aria-pressed="${s.tables.includes(n)}">${n}</button>`).join('')}</div></section>
    ${pre() ? `<section><h3>${t.p.friend}</h3><div class="pick faces">${['unicorn', 'dragon'].map(h => `<button data-friend="${h}" aria-pressed="${s.friend === h}">${headSVG([], h)}</button>`).join('')}</div></section>` : ''}
    ${langId === 'uk' ? '' : `<section><h3>${t.s.script}</h3><div class="pick">${t.s.scripts.map((n, i) => `<button data-script="${i}" aria-pressed="${s.script === i}">${n}</button>`).join('')}</div></section>`}
    <section><h3>${t.d.pRest}</h3><div class="pick">${[10, 15, 20, 30, 0].map(n => `<button data-rest="${n}" aria-pressed="${s.rest === n}">${n ? t.d.min(n) : t.d.never}</button>`).join('')}</div><p style="margin-top:8px">${t.d.pToday(Math.round((state.day?.secs || 0) / 60))}</p></section>
    <section><h3>${t.a.title}</h3>${s.sound ? `<div class="btns left"><button class="round" data-x="tones">${t.a.tones}</button><button class="round" data-x="reading">${t.a.reading}</button></div>
      <p data-out role="status">${findVoice() ? `${t.a.voice}: ${findVoice().name} (${findVoice().lang})` : t.a.noVoice}</p>` : `<button class="round" data-x="unmute">${t.a.off}</button>`}</section>
    <section><h3>${t.pProgress}</h3><p>${t.pLocal}</p><p style="margin-top:10px"><button class="round" data-x="reset">${t.pErase}: ${pre() ? t.p.little : t.p.big}</button></p></section>`);
  let sure = false;
  v.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.x === 'home') return home();
    if (b.dataset.x === 'trial') { startTrial(); enter(); return town(); }
    if (b.dataset.x === 'end') { setTrial(false); enter(); return parents(); }
    if (b.dataset.x === 'unmute') { s.sound = true; save(); return parents(); }
    const out = text => { const p = v.querySelector('[data-out]'); if (p) p.textContent = text; };
    if (b.dataset.x === 'tones') { out('…'); trySound().then(ok => out(ok ? t.a.tonesOk : t.a.tonesBad)); return; }
    if (b.dataset.x === 'reading') { out('…'); trySpeech(t.a.sample).then(ok => out(ok ? t.a.readOk : `${t.a.readBad} ${t.a.help}`)); return; }
    if (b.dataset.x === 'reset') {
      if (!sure) { sure = true; b.textContent = t.pSure; return; }
      reset(); return parents();
    }
    if (b.dataset.rest) s.rest = +b.dataset.rest;
    if (b.dataset.friend) { s.friend = b.dataset.friend; save(); enter(); return parents(); }
    if (b.dataset.script) { s.script = +b.dataset.script; v.querySelectorAll('[data-script]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    if (b.dataset.t) {
      const n = +b.dataset.t, rest = s.tables.filter(x => x !== n);
      if (rest.length === s.tables.length) rest.push(n);
      if (rest.length) s.tables = rest.sort((x, y) => x - y);   // aspoň jedna musí zůstat
    }
    save();
    v.querySelectorAll('[data-rest]').forEach(x => x.setAttribute('aria-pressed', s.rest === +x.dataset.rest));
    v.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', s.tables.includes(+x.dataset.t)));
  };
  show(v);
}

app.addEventListener('click', e => {
  const inTown = e.target.closest('.town'), x = trialClick(e);
  if (x) { enter(); if (inTown && x !== 'day') town(); else home(); }
});
enter();
setup(app, home);
setupQuest(games, play);
home();
if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:')
  navigator.serviceWorker.register('sw.js').catch(() => { /* hra běží i bez offline režimu */ });
