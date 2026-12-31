// Denní výprava a dračí poklad (týden, měsíc, rok).
import { el, barHTML } from './beads.js';
import { state, save, earn, pre, clock, trial } from './store.js';
import { t } from './i18n/index.js';
import { tone, fanfare, fx, speak, hush } from './audio.js';
import { headSVG, flyerSVG, hero } from './dragon.js';
import { react, burst } from './antics.js';
import { show, home } from './write.js';
import { joke, serialPage, serialScene, take, tale } from './book.js';
import { daily, trace } from './pre.js';
import { naming } from './name.js';
import { town, share, townButton } from './town.js';
import { sleuth } from './sleuth.js';
import { robotDaily, robotSVG } from './robot/room.js';
import { artSVG, ART, RIDDLES } from './tales/index.js';
import { today, weekKey, weekSum, lastWeek, monthSum, yearSum, revealed, surprise, bonus, PARTS, STEP, WEEK_GOAL, TILES } from './day.js';

let games, play;
const ids = () => games.map(g => g.id);
const now = clock;
const day = () => today(state, now(), ids());
const complete = () => day().done.length === PARTS.length;

/** Počítá jen čas, kdy si dítě opravdu hraje. */
let touched = Date.now();
export function setupQuest(all, start) {
  games = all; play = start;
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
  setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - touched < 60000) { day().secs += 15; save(); } }, 15000);
}
export const asleep = () => complete() || day().rested;

/* ---------- Pruh na úvodní obrazovce ---------- */
export function banner() {
  const d = day(), n = d.done.length;
  return complete()
    ? `<span class="slept">${t.d.doneToday}</span>`
    : `<button class="go" data-q="quest"><span>${t.d.quest}</span><span class="dots">${PARTS.map((_, i) => `<span class="bead ${i < n ? '' : 'todo'}"></span>`).join('')}</span><b>${n ? t.d.cont : t.d.go}</b></button>`;
}
export function questClick(e) {
  const q = e.target.closest('[data-q]')?.dataset.q;
  if (q) ({ quest, hoard, town })[q]();
  return !!q;
}

/** Po nastavené době drak jednou za den zívne. Nic nezakazuje, jen nabídne konec. */
export function rest() {
  const d = day(), limit = state.settings.rest;
  if (trial.on || !limit || d.rested || d.secs < limit * 60) return false;
  d.rested = true; save();
  const v = el('main', 'bedtime', `<div class="sleeper">${headSVG(state.worn)}<i>z z z</i></div><h2>${t.d.yawn}</h2>
    <div class="btns"><button class="big" data-x="night">${t.d.night}</button><button class="round tall" data-x="bit">${t.d.bit}</button></div>`);
  v.onclick = e => { const x = e.target.closest('[data-x]')?.dataset.x; if (x) { hush(); home(); } };
  show(v); speak(t.d.yawn);
  return true;
}

/* ---------- Výprava ---------- */
export function quest() {
  const d = day();
  if (complete()) { home(); return; }
  const kind = surprise(now(), !pre()), icon = { math: `<span class="stairs">${[3, 5, 7].map(n => barHTML(n)).join('')}</span>`, write: artSVG(serialScene()[0]), extra: kind === 'robot' ? robotSVG() : kind === 'sleuth' ? artSVG('lens') : artSVG('gift') };
  if (pre()) Object.assign(icon, { math: artSVG('fish'), write: artSVG('flower') });
  const v = el('main', 'quest', `<div class="top"><button class="round" data-x="home">${t.home}</button></div>
    <h2>${t.d.quest}</h2><p>${t.d.pick}</p>
    <div class="stops">${PARTS.map(p => `<button data-p="${p}" ${d.done.includes(p) ? 'disabled' : ''}>${icon[p]}<span>${t.d.parts[p]}</span>${d.done.includes(p) ? '<svg class="tick" viewBox="0 0 34 34"><path d="M6 18l8 8L28 9"/></svg>' : ''}</button>`).join('')}</div>
    <div class="guide-dragon">${flyerSVG(state.worn)}</div>`);
  v.onclick = e => {
    if (e.target.closest('[data-x]')) { hush(); home(); return; }
    const g = e.target.closest('.dragon');
    if (g) { react(g); return; }
    const p = e.target.closest('[data-p]:not([disabled])')?.dataset.p, done = () => passed(p);
    if (p === 'math' && pre()) daily(done);
    else if (p === 'write' && pre()) trace(done);
    else if (p === 'math') play(games.find(x => x.id === d.math.game), d.math.level, done);
    else if (p === 'write') serialPage(done);
    else if (p) ({ joke, riddle, mission, robot: robotDaily, sleuth })[kind](done);
  };
  show(v); speak(t.d.quest, t.d.pick);
}
function passed(p) {
  const d = day();
  if (!d.done.includes(p)) { d.done.push(p); earn(STEP); }
  if (!complete()) { save(); fanfare(); quest(); return; }
  const extra = bonus(now());
  earn(extra); state.trips++; save();
  const unnamed = !state.names[hero()];
  const ready = chestReady(), v = el('main', 'bedtime', `<h2>${t.d.finished}</h2>
    <div class="sleeper">${headSVG(state.worn)}<i>z z z</i></div>
    <p>${extra > 10 ? `<b>${t.d.weekend}</b> ` : ''}${t.d.plus(STEP * PARTS.length + extra)}</p><p>${t.d.sleep}</p>
    <div class="btns">${unnamed ? `<button class="big" data-x="name">${t.n.ask}</button>` : `<button class="big" data-x="share">${t.m.share}</button>`}<button class="round tall" data-x="hoard">${ready ? t.d.open : t.d.hoard}</button><button class="round tall" data-x="home">${t.home}</button></div>`);
  v.onclick = e => { const x = e.target.closest('[data-x]')?.dataset.x; if (x) { hush(); ({ hoard, share, name: naming }[x] || home)(); } };
  show(v); fanfare(); speak(t.d.finished, t.d.sleep);
  setTimeout(() => { if (v.isConnected) burst(innerWidth / 2, innerHeight * .35, 26); }, 250);
}

/* ---------- Mise a hádanka ---------- */
function mission(done) {
  const all = tale().missions, text = all[take('missions', all, 1)[0]];
  const v = el('main', 'joke', `<div class="top"><button class="round" data-x="home">${t.home}</button><button class="round" data-x="listen">${t.s.listen}</button></div>
    <h2>${t.d.mission}</h2><p class="bubble ask">${text}</p><div class="teller">${headSVG(state.worn)}</div>
    <div class="btns"><button class="big" data-x="did">${t.d.did}</button></div>`);
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'home') { hush(); home(); } else if (x === 'listen') speak(text); else if (x === 'did') { hush(); done(); }
    else if (e.target.closest('.dragon')) react(v.querySelector('.dragon'));
  };
  show(v); fx('hop'); speak(t.d.mission, ...(pre() ? [text] : []));
}
function riddle(done) {
  const i = take('riddles', RIDDLES, 1)[0], n = RIDDLES.length, text = tale().riddles[i];
  const three = [i, (i + 4) % n, (i + 7) % n].sort((a, b) => (a * 5 + i) % 7 - (b * 5 + i) % 7);
  const v = el('main', 'joke', `<div class="top"><button class="round" data-x="home">${t.home}</button><button class="round" data-x="listen">${t.s.listen}</button></div>
    <h2>${t.d.riddle}</h2><p class="bubble ask">${text}</p>
    <div class="answers">${three.map(k => `<button data-k="${k}" aria-label="${RIDDLES[k]}">${artSVG(RIDDLES[k])}</button>`).join('')}</div>
    <p class="hint" role="status"></p><div class="btns"><button class="big" data-x="next" hidden>${t.next}</button></div>`);
  const hint = v.querySelector('.hint');
  let slips = 0;
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x, b = e.target.closest('[data-k]');
    if (x === 'home') { hush(); home(); } else if (x === 'listen') speak(text); else if (x === 'next') { hush(); done(); }
    else if (b && !v.classList.contains('won')) {
      if (+b.dataset.k === i) { v.classList.add('won'); b.classList.add('right'); hint.textContent = t.d.yes; fanfare(); speak(t.d.yes); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); v.querySelector('[data-x=next]').hidden = false; }
      else if (!v.classList.contains('pause')) {
        // Po druhém omylu přijde jiná hádanka, aby se obrázky nedaly jen vyškrtávat.
        const again = ++slips < 2, line = again ? t.d.tryAgain : t.p.riddle;
        hint.textContent = line; tone(1); speak(line, ...(again && pre() ? [text] : [])); v.classList.add('pause');
        setTimeout(() => { if (!v.isConnected) return; if (again) { v.classList.remove('pause'); const box = v.querySelector('.answers'); box.append(box.firstElementChild); } else riddle(done); }, again ? 1800 : 2600);
      }
    }
  };
  show(v); speak(t.d.riddle, ...(pre() ? [text] : []));   // ve škole si zadání čte dítě samo
}

/* ---------- Dračí poklad ---------- */
const STICKERS = ['star', 'boat', 'owl', 'cake', 'moon', 'fish', 'rainbow', 'ball', 'shell', 'house', 'mouse', 'sun', 'key', 'tree', 'cup', 'snowman', 'gift', 'beads'];
const chestReady = () => weekSum(state.log, now()) >= WEEK_GOAL && !state.chests[weekKey(now())];
// Obrázek na každý měsíc: [nebe, zem, [kresba, x, y, velikost], …] v rámu 600 × 500
const MONTHS = [
  ['#a9d8f2', '#ffffff', ['snowman', 190, 130, 2.4], ['flakes', 20, 10, 1.4], ['flakes', 430, 40, 1.2], ['house', 430, 250, 1.3]],
  ['#2b2266', '#ffffff', ['moon', 420, 20, 1.3], ['house', 60, 150, 2.2], ['star', 40, 20, .7], ['star', 300, 60, .6], ['snowman', 380, 240, 1.4]],
  ['#8fdcea', '#2c9562', ['rainbow', 120, 20, 3], ['tree', 20, 210, 1.7], ['mouse', 360, 310, 1.3]],
  ['#8fdcea', '#58b368', ['tree', 60, 80, 2.8], ['owl', 400, 70, 1.4], ['cloud', 360, -10, 1.2], ['mouse', 420, 330, 1.1]],
  ['#ffd6e3', '#2c9562', ['cake', 170, 160, 2.2], ['gift', 30, 270, 1.4], ['ball', 440, 290, 1.1], ['sun', 440, 10, 1.1]],
  ['#8fdcea', '#58b368', ['sun', 400, 10, 1.6], ['ball', 60, 270, 1.6], ['tree', 220, 110, 2.3], ['cloud', 30, 20, 1.2]],
  ['#8fdcea', '#2477c4', ['boat', 130, 90, 2.9], ['sun', 450, 10, 1.1], ['fish', 420, 350, 1.1], ['cloud', 20, 10, 1]],
  ['#ff9f6b', '#1a5fa6', ['sunset', 160, 90, 2.4], ['shell', 40, 340, 1.1], ['fish', 400, 330, 1.4]],
  ['#8fdcea', '#2c9562', ['house', 60, 120, 2.5], ['tree', 400, 170, 1.8], ['sun', 440, 10, 1.1], ['mouse', 330, 370, .9]],
  ['#2b2266', '#1c5c46', ['owl', 60, 90, 2.5], ['moon', 400, 20, 1.5], ['tree', 400, 200, 1.6], ['star', 310, 40, .6]],
  ['#b9c9d6', '#8a6a45', ['cup', 60, 130, 2.4], ['cloud', 330, 0, 1.8], ['fire', 400, 230, 1.6]],
  ['#2b2266', '#ffffff', ['gift', 40, 220, 1.8], ['tree', 220, 50, 3], ['star', 350, -10, 1], ['flakes', 20, 10, 1.3], ['gift', 480, 320, 1]],
];
function monthSVG(m, sum) {
  const [sky, land, ...items] = MONTHS[m], open = revealed(sum);
  const cover = Array.from({ length: TILES }, (_, i) => open.has(i) ? '' : `<g transform="translate(${i % 6 * 100} ${Math.floor(i / 6) * 100})"><rect width="101" height="101" fill="#e3a400"/><circle cx="50" cy="50" r="46" fill="#ffc629"/><circle cx="35" cy="32" r="9" fill="#fff" opacity=".8"/></g>`).join('');
  return `<svg class="picture" viewBox="0 0 600 500" role="img" aria-label="${open.size} / ${TILES}"><rect width="600" height="500" fill="${sky}"/><rect y="370" width="600" height="130" fill="${land}"/>${items.map(([a, x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${ART[a]}</g>`).join('')}${cover}</svg>`;
}
const monthName = (y, m, form) => new Date(y, m, 1).toLocaleDateString(t.locale, { month: form });

export function hoard() {
  const d = now(), y = d.getFullYear();
  let month = d.getMonth();
  const v = el('main', 'hoarding');
  const draw = () => {
    const week = weekSum(state.log, d), opened = state.chests[weekKey(d)], got = Object.values(state.chests), sum = monthSum(state.log, y, month);
    v.innerHTML = `<header><h2>${t.d.hoard}</h2><button class="round" data-x="home">${t.home}</button></header>
      <section class="chest ${chestReady() ? 'ready' : ''}"><div class="box">${artSVG(opened || 'chest')}</div><div><h3>${t.d.week}</h3>
        <div class="fill" role="img" aria-label="${t.d.chestOf(Math.min(week, WEEK_GOAL), WEEK_GOAL)}">${barHTML(10)}</div>
        <p>${opened ? t.d.opened : t.d.chestOf(Math.min(week, WEEK_GOAL), WEEK_GOAL)}</p><p class="soft">${t.d.before(weekSum(state.log, lastWeek(d)))}</p>
        ${chestReady() ? `<button class="big" data-x="open">${t.d.open}</button>` : ''}</div></section>
      <section class="monthly"><h3>${t.d.month}: ${monthName(y, month, 'long')}</h3>${monthSVG(month, sum)}<p>${revealed(sum).size === TILES ? t.d.monthDone : t.d.monthHint}</p></section>
      <section class="yearly"><h3>${t.d.year} ${y}</h3><div class="isles">${MONTHS.map((x, m) => {
        const s = monthSum(state.log, y, m), full = revealed(s).size === TILES;
        return `<button data-m="${m}" aria-pressed="${m === month}" ${m > d.getMonth() ? 'disabled' : ''} class="${s ? 'on' : ''}">${s ? artSVG(x[2][0]) : '<i>?</i>'}<span>${monthName(y, m, 'short')}${full ? ' ★' : ''}</span></button>`;
      }).join('')}</div><p>${t.d.yearTotal(yearSum(state.log, y))}</p></section>
      ${got.length ? `<section class="sticky"><h3>${t.d.stickers}</h3><div class="stickers">${got.map(artSVG).join('')}</div></section>` : ''}`;
    v.querySelectorAll('.fill .bead').forEach((b, i) => b.classList.toggle('todo', i >= Math.floor(week / WEEK_GOAL * 10)));
  };
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x, m = e.target.closest('[data-m]:not([disabled])');
    if (x === 'home') { hush(); home(); }
    else if (x === 'open') {
      state.chests[weekKey(d)] = STICKERS[Object.keys(state.chests).length % STICKERS.length]; save(); draw();
      fanfare(); const r = v.querySelector('.box').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 30);
    } else if (m) { month = +m.dataset.m; draw(); tone(month); }
  };
  draw(); show(v);
}
export { townButton };
