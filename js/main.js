import { games } from './games/index.js';
import { makeRound, ROUND } from './tasks.js';
import { state, save, reset } from './store.js';
import { el, barHTML, goldHTML, digitsHTML } from './beads.js';
import { dragonSVG } from './dragon.js';
import { tone, fanfare, speak, hush } from './audio.js';

const app = document.getElementById('app');
const $ = (s, r = app) => r.querySelector(s);
const spine = (g, l) => games.indexOf(g) * 3 + l;             // 1–9: který osten úroveň dává
const spines = () => Array.from({ length: 9 }, (_, i) => !!state.done[games[Math.floor(i / 3)].id + (i % 3 + 1)]);
const show = node => { app.replaceChildren(node); scrollTo(0, 0); };
const beadWord = n => n === 1 ? 'zlatý korálek' : n > 1 && n < 5 ? 'zlaté korálky' : 'zlatých korálků';

/* ---------- Domů ---------- */
function home() {
  hush();
  const v = el('main', 'home', `
    <section class="hero"><h1>Korálkov</h1><button class="parent" aria-label="Pro rodiče, podržte">Pro rodiče (podržte)</button>${dragonSVG(spines())}</section>
    <section class="treasure"><span>Dračí poklad</span><b>${state.gold}</b><span class="pile">${state.gold ? goldHTML(state.gold) : 'Za každou úlohu přibude jeden zlatý korálek.'}</span></section>
    <section class="games">${games.map(g => `
      <div class="game" data-g="${g.id}"><h2>${g.name}</h2><p>${g.about}</p><div class="levels">${g.levels.map((l, i) =>
        `<button data-l="${i + 1}">${l}${barHTML(spine(g, i + 1), state.done[g.id + (i + 1)] ? '' : 'ghost')}</button>`).join('')}</div></div>`).join('')}
    </section>`);
  v.onclick = e => {
    const b = e.target.closest('[data-l]'), s = e.target.closest('[data-bar]');
    if (b) play(games.find(g => g.id === b.closest('[data-g]').dataset.g), +b.dataset.l);
    else if (s) { tone(+s.dataset.bar); speak(s.dataset.bar); }
  };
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
function play(game, level) {
  const key = game.id + level;
  const round = makeRound(game, level, state.settings, state.retry[key]);
  let i = 0, typed = '', first = true, busy = false, open = false, solved = false, turned = false, rig = null, a, b;

  const v = el('main', 'play', `
    <div class="top"><button class="round" data-home>Domů</button><div class="steps" role="img"></div><button class="round icon" data-sound></button></div>
    <div class="eqrow"><button class="eq" aria-label="Přečíst příklad"></button><p class="say" aria-live="polite"></p></div>
    <div class="mat"></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('')}<button class="zero" data-d="0">0</button>
      <button class="del" aria-label="Smazat"><svg viewBox="0 0 34 34"><path d="M11 7h17a2 2 0 012 2v16a2 2 0 01-2 2H11L3 17zM15 13l8 8M23 13l-8 8"/></svg></button>
      <button class="ok" aria-label="Hotovo"><svg viewBox="0 0 34 34"><path d="M6 18l8 8L28 9"/></svg></button><button class="next">Další</button></div>`);
  v.dataset.g = game.id;
  const mat = $('.mat', v), pad = $('.pad', v), eq = $('.eq', v), msg = $('.say', v);

  let quiet = false;                                         // při zadání čte příklad i pokyn až next()
  // aloud: false = jen napsat, text = číst jiné znění než napsané
  const say = (t, aloud = true) => { msg.textContent = t; if (aloud && !quiet) speak(aloud === true ? t : aloud); };
  const shown = () => turned ? [b, a] : [a, b];             // příklad tak, jak právě leží na podložce
  const drawEq = () => { const [x, y] = shown(); eq.innerHTML = `${digitsHTML(x)} ${game.sign} ${digitsHTML(y)} = <span class="ans">${typed ? digitsHTML(typed) : '?'}</span>`; };
  const drawSteps = () => {
    const s = $('.steps', v);
    s.innerHTML = Array.from({ length: ROUND }, (_, j) => `<span class="bead ${j < i + (solved ? 1 : 0) ? '' : 'todo'}"></span>`).join('');
    s.setAttribute('aria-label', `Úloha ${i + 1} z ${ROUND}`);
  };
  const drawSound = () => {
    const s = $('[data-sound]', v), on = state.settings.sound;
    s.innerHTML = `<svg viewBox="0 0 34 34"><path fill="currentColor" d="M4 13h6l8-7v22l-8-7H4z"/><path d="${on ? 'M23 12q4 5 0 10M27 8q7 9 0 18' : 'M23 13l8 8M31 13l-8 8'}"/></svg>`;
    s.setAttribute('aria-label', on ? 'Vypnout zvuk' : 'Zapnout zvuk');
  };
  const setOpen = on => { open = on; pad.classList.toggle('off', !on); };
  const clearMat = () => { rig?.off?.(); rig = null; mat.replaceChildren(); };
  const beads = () => {
    clearMat(); setOpen(false);
    rig = game.mount({ mat, a, b, level, say, tone, turn: on => { turned = on; drawEq(); }, ready: () => { if (!solved) setOpen(true); } });
  };

  function next() {
    [a, b] = round[i];
    typed = ''; first = true; solved = turned = false; busy = false;
    pad.classList.remove('done');
    drawEq(); drawSteps();
    if (level < 3) { quiet = true; beads(); quiet = false; speak(game.spoken(a, b), rig.intro || msg.textContent); return; }
    clearMat(); setOpen(true);
    say('Kolik to je? Kdykoli si můžeš vzít korálky.', false);
    speak(game.spoken(a, b));
    const box = el('div', 'center', '<button class="big">Vzít si korálky</button>');
    box.firstChild.onclick = beads;
    mat.append(box);
  }

  async function check() {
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
      solved = true; state.gold++; save();
      drawSteps(); fanfare();
      say(`Ano! ${game.spoken(...shown())} je ${typed}.`.replace(/^Ano! (.)/, (_, c) => 'Ano! ' + c.toUpperCase()));
      pad.classList.add('done');
      return;
    }
    first = false; save();
    tone(0, .25);
    typed = '';
    if (!rig) { beads(); msg.textContent = 'Ještě ne. Pomůžou korálky. ' + msg.textContent; drawEq(); return; }
    busy = true; pad.classList.add('off');
    say('Ještě ne. Spočítáme to spolu.');
    const c = el('div', 'counter');
    await new Promise(r => setTimeout(r, 1500));
    if (!v.isConnected) return;
    mat.append(c);
    let step = 0;
    await rig.count(n => { if (v.isConnected) { c.textContent = n; tone(step++ + 2); } });
    if (!v.isConnected) return;
    await new Promise(r => setTimeout(r, 900));
    c.remove(); busy = false; pad.classList.remove('off');
    drawEq(); say('Napiš, kolik jsme napočítali.');
  }

  const type = d => {
    if (!open || busy || solved) return;
    typed = (typed === '0' ? '' : typed).length < 3 ? (typed === '0' ? '' : typed) + d : typed;
    tone(3, .05); drawEq();
  };
  const del = () => { if (!busy && !solved) { typed = typed.slice(0, -1); drawEq(); } };
  const forward = () => { if (!solved) return; if (++i < ROUND) next(); else leave(() => finish(game, level)); };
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
  eq.onclick = () => speak(game.spoken(...shown()));
  $('[data-home]', v).onclick = () => leave(home);
  $('[data-sound]', v).onclick = () => { state.settings.sound = !state.settings.sound; save(); hush(); drawSound(); };
  drawSound();
  show(v);
  next();
}

/* ---------- Konec kola ---------- */
function finish(game, level) {
  const key = game.id + level, isNew = !state.done[key], n = spine(game, level);
  state.done[key] = (state.done[key] || 0) + 1;
  save();
  const full = spines().every(Boolean);
  const tens = Math.floor(state.gold / 10) > Math.floor((state.gold - ROUND) / 10);
  const title = !isNew ? 'Poklad zase vyrostl' : full ? 'Drak má všech devět ostnů!' : 'Drak má nový osten!';
  const v = el('main', 'finish', `<h2>${title}</h2><div class="prize">${isNew ? barHTML(n) : goldHTML(ROUND)}</div>
    <div class="sum"><span class="pile">${goldHTML(state.gold)}</span><span>V pokladu je ${state.gold} ${beadWord(state.gold)}.${tens ? '<br>Deset jednotek se vyměnilo za desítku.' : ''}</span></div>
    <div class="btns"><button class="big" data-x="home">Za drakem</button><button class="round" style="min-height:64px;border-radius:32px" data-x="again">Ještě jednou</button></div>`);
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'home') home(); else if (x) play(game, level);
  };
  show(v);
  fanfare(); speak(title);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    v.querySelectorAll('.prize .bead').forEach((b, j) => b.animate([{ transform: 'translateY(-60vh)' }, { transform: 'translateY(0)' }], { duration: 520, delay: j * 90, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'backwards' }));
}

/* ---------- Pro rodiče ---------- */
function parents() {
  const s = state.settings;
  const hard = Object.entries(state.misses).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, c]) => {
    const [id, a, b] = k.split(':'), g = games.find(x => x.id === id);
    return g ? `<span>${+a} ${g.sign} ${+b} (${+c}×)</span>` : '';
  }).join('');
  const v = el('main', 'parents', `
    <header><h2>Pro rodiče</h2><button class="round" data-x="home">Zpět do hry</button></header>
    <section><h3>Jak to jde</h3><table><thead><tr><th>Hra</th><th>Vyřešeno úloh</th><th>Správně napoprvé</th></tr></thead><tbody>${games.map(g => {
      const t = state.stats[g.id];
      return `<tr><td>${g.name}</td><td>${t ? +t.n : 0}</td><td>${t ? Math.round(100 * t.first / t.n) + ' %' : 'zatím nic'}</td></tr>`;
    }).join('')}</tbody></table></section>
    <section><h3>Co nešlo napoprvé</h3><div class="hard">${hard || '<span>Zatím žádná chyba.</span>'}</div></section>
    <section><h3>Sčítání a odčítání do</h3><div class="pick">${[20, 50, 100].map(m => `<button data-max="${m}" aria-pressed="${s.max === m}">${m}</button>`).join('')}</div></section>
    <section><h3>Které násobilky procvičujeme</h3><div class="pick">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => `<button data-t="${t}" aria-pressed="${s.tables.includes(t)}">${t}</button>`).join('')}</div></section>
    <section><h3>Postup</h3><p>Ukládá se jen v tomto zařízení.</p><p style="margin-top:10px"><button class="round" data-x="reset">Vymazat postup</button></p></section>`);
  let sure = false;
  v.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.x === 'home') return home();
    if (b.dataset.x === 'reset') {
      if (!sure) { sure = true; b.textContent = 'Opravdu vymazat ostny i poklad?'; return; }
      reset(); return parents();
    }
    if (b.dataset.max) s.max = +b.dataset.max;
    if (b.dataset.t) {
      const t = +b.dataset.t, rest = s.tables.filter(x => x !== t);
      if (rest.length === s.tables.length) rest.push(t);
      if (rest.length) s.tables = rest.sort((x, y) => x - y);   // aspoň jedna musí zůstat
    }
    save();
    v.querySelectorAll('[data-max]').forEach(x => x.setAttribute('aria-pressed', s.max === +x.dataset.max));
    v.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', s.tables.includes(+x.dataset.t)));
  };
  show(v);
}

home();
if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:')
  navigator.serviceWorker.register('sw.js').catch(() => { /* hra běží i bez offline režimu */ });
