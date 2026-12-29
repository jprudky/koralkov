// Hudba: ozvěna, písničky podle korálků a not, kam jde melodie, vlastní skládání.
import { el } from './beads.js';
import { state, save, pre } from './store.js';
import { t } from './i18n/index.js';
import { bell, drum, beat, tone, speak, tell, hush, fanfare } from './audio.js';
import { flyerSVG } from './dragon.js';
import { calm } from './antics.js';
import { show } from './write.js';
import { hubPage } from './book.js';
import { artSVG } from './tales/index.js';
import { BELLS, SONGS, SHAPES, melody, PENTA } from './arts.js';
import { room, gift, bravo } from './studio.js';

const pause = ms => new Promise(r => setTimeout(r, ms));
const any = n => Math.floor(Math.random() * n);
export function music() {
  hubPage(t.y.music, `${state.settings.sound ? '' : `<p>${t.y.mute} <button class="round tall" data-go="sound">${t.y.on}</button></p>`}<div class="tiles">${[['echo', 'ear'], ['songs', 'note'], ['climb', 'hill'], ['compose', 'mixer']].map(([k, a]) => `<button data-go="${k}">${artSVG(a)}<span>${t.y.mk[k]}</span></button>`).join('')}</div>`, go => {
    if (go === 'sound') { state.settings.sound = true; save(); music(); } else ({ echo, songs, climb, compose })[go]();
  }, 'music');
}
/** Zvonky zní hned při dotyku, ne až po zvednutí prstu. */
const bellsHTML = list => `<div class="bells">${list.map(i => `<button data-b="${i}" style="--c:${BELLS[i]};--i:${i}" aria-label="${t.y.notes[i]}"><b>${t.y.notes[i]}</b></button>`).join('')}</div>`;
function onBell(v, hit) {
  const press = b => { const i = +b.dataset.b; light(v, i); hit(i); };
  v.addEventListener('pointerdown', e => { const b = e.target.closest('[data-b]'); if (b) press(b); });
  v.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b && e.detail === 0) press(b); });   // klávesnice a čtečka
}
function light(v, i, ms = 260) {
  const b = v.querySelector(`[data-b="${i}"]`);
  if (!b) return;
  b.classList.add('ring'); clearTimeout(b.timer); b.timer = setTimeout(() => b.classList.remove('ring'), ms);
}

/* ---------- Ozvěna ---------- */
function echo() {
  const little = pre(), list = little ? [0, 2, 4, 7] : [0, 1, 2, 3, 4, 5], FROM = little ? 2 : 3, ROUNDS = 5;
  const v = room('music echo', music, '<div class="steps" role="img"></div>', `<p class="hint" role="status">${t.y.echo}</p><div class="host">${flyerSVG(state.worn)}</div>${bellsHTML(list)}<div class="btns"><button class="big" data-x="play">${t.y.play}</button></div>`);
  const $ = q => v.querySelector(q);
  let seq = [], at = 0, open = false, won = 0, slips = 0, all = 0, run = 0;
  const steps = () => { $('.steps').innerHTML = Array.from({ length: ROUNDS }, (_, j) => `<span class="bead ${j < won ? '' : 'todo'}"></span>`).join(''); };
  const hint = x => { $('.hint').textContent = x; };
  const add = () => { let n; do n = list[any(list.length)]; while (n === seq.at(-1) && n === seq.at(-2)); seq.push(n); };
  // Světlo pomáhá: školkáčkům vždy, školákům jen ze začátku, po chybě a u prvního tónu.
  const play = async () => {
    const mine = ++run; open = false; at = 0; v.classList.add('wait'); hint(t.y.echo); $('[data-x=play]').hidden = true;
    for (const [j, n] of seq.entries()) {
      bell(n); if (little || won < 2 || slips || !j) light(v, n, 420);
      await pause(slips ? 680 : 520);
      if (!v.isConnected || mine !== run) return;
    }
    open = true; v.classList.remove('wait'); hint(t.y.turn); $('[data-x=play]').hidden = false;
  };
  onBell(v, async i => {
    if (!open) return;
    bell(i);
    if (i !== seq[at]) {
      open = false; v.classList.add('wait'); slips++; all++; run++; await pause(500); if (!v.isConnected) return;
      hint(t.y.echoNo); await new Promise(r => tell([t.y.echoNo], r)); if (v.isConnected) play();
      return;
    }
    if (++at < seq.length) return;
    open = false; v.classList.add('wait'); won++; slips = 0; steps(); run++; await pause(550);
    if (!v.isConnected) return;
    fanfare(); await pause(900);
    if (!v.isConnected) return;
    if (won >= ROUNDS) { bravo(t.y.ears, gift('echo', all < 3 ? 8 : 5), { more: music, again: echo }); return; }
    add(); play();
  });
  v.addEventListener('click', e => { if (e.target.closest('[data-x=play]')) { hush(); play(); } });
  while (seq.length < FROM) add();
  steps(); show(v); speak(t.y.echo);
}

/* ---------- Písničky ---------- */
function songs() {
  hubPage(t.y.mk.songs, `<div class="tiles">${SONGS.map((s, i) => `<button data-go="${i}">${artSVG(s.art)}<span>${t.y.songs[i]}</span>${state.songs[s.id] ? `<small>${'●'.repeat(Math.min(3, state.songs[s.id]))}</small>` : ''}</button>`).join('')}</div>`, i => song(+i), 'music');
}
const GAP = 64, high = i => 104 - i * 9;
/** Notový pás. level 0: barvy a názvy, 1: jen názvy, 2: jen noty. */
const score = (notes, level, lines) => {
  const w = GAP * (notes.length + 1);
  return `<svg class="score" viewBox="0 0 ${w} 142" style="width:${w}px" aria-hidden="true">${lines ? [2, 4, 6, 8, 10].map(i => `<path d="M0 ${high(i)}H${w}" stroke="#2a1b4a" stroke-width="1.500" opacity=".55"/>`).join('') : ''}${notes.map(([n, l], j) => {
    const x = GAP * (j + .75), y = high(n), c = level ? '#2a1b4a' : BELLS[n];
    return `<g data-n="${j}">${lines && n === 0 ? `<path d="M${x - 20} ${y}h40" stroke="#2a1b4a" stroke-width="2"/>` : ''}${lines ? `<path d="M${x + 10} ${y}v-44" stroke="${c}" stroke-width="3.500"/>${l < 1 ? `<path d="M${x + 10} ${y - 44}q14 8 10 22" fill="none" stroke="${c}" stroke-width="3.500"/>` : ''}<ellipse cx="${x}" cy="${y}" rx="12" ry="9" transform="rotate(-18 ${x} ${y})" fill="${l >= 2 ? '#fff' : c}" stroke="${c}" stroke-width="4"/>` : `<circle cx="${x}" cy="${y - 8}" r="${l >= 2 ? 20 : 15}" fill="${c}" stroke="#2a1b4a55" stroke-width="2"/>`}${level < 2 ? `<text x="${x}" y="139" text-anchor="middle" font-size="19" font-weight="800" fill="#2a1b4a">${t.y.notes[n]}</text>` : ''}</g>`;
  }).join('')}</svg>`;
};
function song(i) {
  const s = SONGS[i], little = pre(), times = state.songs[s.id] || 0, level = little ? 0 : Math.min(2, times), tip = level ? t.y.songNotes : t.y.song;
  const v = room('music song', songs, `<b class="name">${t.y.songs[i]}</b>`, `<p class="hint" role="status">${tip}</p><div class="strip">${score(s.notes, level, !little)}</div>${bellsHTML([0, 1, 2, 3, 4, 5, 6, 7])}<div class="btns"><button class="round tall" data-x="play">${t.y.play}</button></div>`);
  const $ = q => v.querySelector(q), sheet = $('.score'), marks = [...v.querySelectorAll('[data-n]')];
  let at = 0, miss = 0, run = 0, streak = 0;
  const move = j => {
    marks.forEach((m, k) => { m.classList.toggle('past', k < j); m.classList.toggle('now', k === j); });
    sheet.style.transform = `translateX(${-Math.max(0, (j - 1) * GAP)}px)`;
    v.querySelectorAll('.bells .next').forEach(b => b.classList.remove('next'));
    if ((little || streak > 1) && s.notes[j]) $(`[data-b="${s.notes[j][0]}"]`).classList.add('next');       // školákovi se zvonek ukáže až po dvou omylech
  };
  const halt = () => { run++; $('[data-x=play]').textContent = t.y.play; move(at); };
  const listen = async () => {
    const mine = ++run; $('[data-x=play]').textContent = t.y.stop;
    for (const [j, [n, l]] of s.notes.entries()) {
      move(j); bell(n); light(v, n, 240); await pause(400 * l);
      if (!v.isConnected || mine !== run) return;
    }
    halt();
  };
  let playing = 0;
  onBell(v, n => {
    if (playing && playing === run) halt();
    playing = 0; bell(n);
    if (at >= s.notes.length) return;
    if (n !== s.notes[at][0]) { miss++; streak++; move(at); return; }
    streak = 0; move(++at);
    if (at < s.notes.length) return;
    state.songs[s.id] = times + 1;
    setTimeout(() => { if (v.isConnected) bravo(t.y.sung, gift('song' + s.id, miss <= s.notes.length / 3 ? 8 : 4), { more: songs, again: () => song(i) }); }, 1000);
  });
  v.addEventListener('click', e => { if (!e.target.closest('[data-x=play]')) return; hush(); if (playing && playing === run) { playing = 0; halt(); } else { listen(); playing = run; } });
  move(0); show(v); speak(tip);
}

/* ---------- Kam jde melodie ---------- */
const PATHS = { up: 'M14 88L56 50 98 12', down: 'M14 12L56 50 98 88', hill: 'M14 88L56 12 98 88', valley: 'M14 12L56 88 98 12' };
function climb() {
  const little = pre(), kinds = little ? SHAPES.slice(0, 2) : SHAPES, TOTAL = 5;
  const v = room('music climb', music, '<div class="steps" role="img"></div>', `<p class="hint" role="status">${t.y.climb}</p><div class="trace"></div><div class="ways">${kinds.map(k => `<button data-k="${k}"><svg viewBox="0 0 112 100" aria-hidden="true"><path d="${PATHS[k]}"/></svg><span>${t.y.shapes[SHAPES.indexOf(k)]}</span></button>`).join('')}</div><div class="btns"><button class="big" data-x="play">${t.y.play}</button></div>`);
  const $ = q => v.querySelector(q);
  let i = 0, kind, notes, slips = 0, clean = 0, run = 0, heard = false;
  const steps = () => { $('.steps').innerHTML = Array.from({ length: TOTAL }, (_, j) => `<span class="bead ${j < i ? '' : 'todo'}"></span>`).join(''); };
  const fresh = () => { let k; do k = kinds[any(kinds.length)]; while (k === kind && Math.random() < .6); kind = k; notes = melody(k, little); };
  const play = async (seen = false) => {
    const mine = ++run; $('.trace').innerHTML = '';
    for (const n of notes) {
      bell(n);
      if (seen) $('.trace').insertAdjacentHTML('beforeend', `<i style="--y:${n};--c:${BELLS[n]}"></i>`);
      await pause(560); if (!v.isConnected || mine !== run) return;
    }
    heard = true;
  };
  v.addEventListener('click', async e => {
    if (e.target.closest('[data-x=play]')) { hush(); play(slips > 0); return; }
    const b = e.target.closest('[data-k]');
    if (!b || !heard) return;
    heard = false;
    if (b.dataset.k !== kind) {
      slips++; tone(0, .2); $('.hint').textContent = t.y.climbNo;
      await new Promise(r => tell([t.y.climbNo], r)); if (!v.isConnected) return;
      if (slips > 1) { slips = 1; fresh(); }                    // hádat dokola nemá smysl, přijde nová melodie
      play(true); return;
    }
    b.classList.add('yes'); if (!slips) clean++; i++; steps(); fanfare(); play(true);
    await pause(2300); if (!v.isConnected) return;
    b.classList.remove('yes');
    if (i >= TOTAL) { bravo(t.y.ears, gift('climb', 3 + clean), { more: music, again: climb }); return; }
    slips = 0; $('.hint').textContent = t.y.climb; fresh(); play();
  });
  fresh(); steps(); show(v); speak(t.y.climb);
}

/* ---------- Skládání ---------- */
function compose() {
  const little = pre(), rows = [...(little ? [4, 2, 0] : [...PENTA].reverse()).map(n => ({ n })), { d: 'drum' }, ...(little ? [] : [{ d: 'clap' }])], COLS = 8;
  const tune = state.tune?.cells?.length === rows.length ? state.tune : state.tune = { cells: rows.map(() => 0), fast: false };
  const v = room('music compose', music, '', `<p class="hint" role="status">${t.y.compose}</p><div class="desk"><div class="host">${flyerSVG(state.worn)}</div><div class="cells" style="--rows:${rows.length}">${rows.map((r, y) => Array.from({ length: COLS }, (_, x) => `<button data-c="${y},${x}" style="--c:${r.d ? (r.d === 'drum' ? '#8a5a35' : '#7a8794') : BELLS[r.n]}" class="${r.d ? 'beat' : ''}" aria-label="${r.d ? t.y[r.d] : t.y.notes[r.n]} ${x + 1}" aria-pressed="${!!(tune.cells[y] >> x & 1)}"></button>`).join('')).join('')}</div></div>
    <div class="btns"><button class="big" data-x="play">${t.y.play}</button><button class="round tall" data-x="tempo"></button><button class="round tall" data-x="clear">${t.w.clear}</button><button class="round tall" data-x="ok">${t.ok}</button></div>`);
  const $ = q => v.querySelector(q), host = $('.host');
  let timer = 0, step = 0, when = 0;
  const label = () => { $('[data-x=tempo]').textContent = tune.fast ? t.y.slow : t.y.fast; $('[data-x=ok]').disabled = tune.cells.reduce((n, c) => n + c.toString(2).replace(/0/g, '').length, 0) < 4; };
  const sound = (r, at) => r.d ? drum(r.d, at) : bell(r.n, at);
  const stop = () => { clearInterval(timer); timer = 0; $('[data-x=play]').textContent = t.y.play; v.querySelectorAll('.on').forEach(b => b.classList.remove('on')); };
  const show8 = x => { v.querySelectorAll('.on').forEach(b => b.classList.remove('on')); rows.forEach((_, y) => $(`[data-c="${y},${x}"]`).classList.add('on')); if (!calm() && rows.some((_, y) => tune.cells[y] >> x & 1)) host.animate([{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], 180); };
  // Tóny se plánují kousek dopředu podle zvukových hodin, takže rytmus drží, i když má iPad co dělat.
  const start = () => {
    hush(); step = 0; when = 0; $('[data-x=play]').textContent = t.y.stop;
    const tick = () => {
      if (!v.isConnected) { clearInterval(timer); return; }
      const now = beat() ?? performance.now() / 1000;
      if (!when || when < now - .3) when = now + .06;
      while (when < now + .12) {
        const x = step++ % COLS;
        rows.forEach((r, y) => { if (tune.cells[y] >> x & 1) sound(r, when); });
        setTimeout(() => { if (timer && v.isConnected) show8(x); }, (when - now) * 1000);
        when += tune.fast ? .21 : .34;
      }
    };
    timer = setInterval(tick, 40); tick();
  };
  v.addEventListener('leave', () => { stop(); save(); });
  v.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'), x = e.target.closest('[data-x]')?.dataset.x;
    if (c) { const [y, k] = c.dataset.c.split(',').map(Number); tune.cells[y] ^= 1 << k; const on = !!(tune.cells[y] >> k & 1); c.setAttribute('aria-pressed', on); if (on && !timer) sound(rows[y]); label(); }
    else if (x === 'play') { if (timer) stop(); else start(); }
    else if (x === 'tempo') { tune.fast = !tune.fast; label(); }
    else if (x === 'clear') { tune.cells = tune.cells.map(() => 0); v.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', false)); label(); }
    else if (x === 'ok') { stop(); bravo(t.y.tuned, gift('compose', 6), { more: music, again: compose }); }
  });
  label(); show(v); speak(t.y.compose);
}
