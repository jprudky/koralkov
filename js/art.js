// Výtvarka: malování, mandala, dokreslování, míchání barev a galerie. Obrázky zůstávají jen v zařízení.
import { el } from './beads.js';
import { state, save, pre, pictures, hang, FULL } from './store.js';
import { t } from './i18n/index.js';
import { tone, fanfare, speak, hush } from './audio.js';
import { burst } from './antics.js';
import { show } from './write.js';
import { hubPage, take } from './book.js';
import { surface, track, stamp } from './ink.js';
import { artSVG } from './tales/index.js';
import { PIGMENT, mix, hex, matches, lacking, recipes, starters, copies } from './arts.js';
import { room, gift, bravo } from './studio.js';

const COLOURS = ['#2a1b4a', '#e2382f', '#f07f1f', '#ffc629', '#2faa4c', '#2bb3b8', '#1d66ad', '#8a56c9', '#ff9cc0', '#8a5a35'];
export function art() {
  hubPage(t.y.art, `<div class="tiles">${[['free', 'palette'], ['mandala', 'mandala'], ['finish', 'half'], ['mix', 'drops'], ['gallery', 'frame']].map(([k, a]) => `<button data-go="${k}">${artSVG(a)}<span>${t.y.ak[k]}</span></button>`).join('')}</div>`, go => ({ mix: mixing, gallery }[go] || (() => paint(go)))(), 'art');
}

/* ---------- Malování ---------- */
/** Nakreslí tah od i-tého bodu. Tah: { k: b štětec | o korálky | e guma, c barva, s šířka, n zrcadlení, p [x, y, …] } na papíře 1000 × h. */
function draw(g, s, h, i = 0) {
  const all = copies(s.n, h), p = s.p;
  if (s.k === 'o') { for (const f of all) for (let j = i; j < p.length; j += 2) stamp(g, s.c, ...f(p[j], p[j + 1]), s.s); return; }
  g.globalCompositeOperation = s.k === 'e' ? 'destination-out' : 'source-over';
  Object.assign(g, { strokeStyle: s.c, lineWidth: s.s, lineCap: 'round', lineJoin: 'round' });
  for (const f of all) {
    g.beginPath(); g.moveTo(...f(p[Math.max(0, i - 2)], p[Math.max(1, i - 1)]));
    for (let j = i; j < p.length; j += 2) g.lineTo(...f(p[j] + (p.length < 3 ? .1 : 0), p[j + 1]));
    g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
}
/** Zmenšenina obrázku z galerie. */
function thumb(canvas, pic) { const { g, w } = surface(canvas); g.scale(w / 1000, w / 1000); pic.s.forEach(s => draw(g, s, pic.h)); }

function paint(kind) {
  const little = pre(), prompt = kind === 'finish' ? take('prompt', t.y.prompts, 1)[0] : -1;
  const tip = kind === 'finish' && !little ? t.y.prompts[prompt] : t.y[kind];
  const MIRROR = [0, 1, 6], sizes = little ? [16, 34] : [8, 18, 40], own = state.paint, colours = [...COLOURS, ...own];
  const v = room(`paint on-${kind}`, art, `<p class="hint">${tip}</p><button class="round" data-x="undo">${t.y.undo}</button><button class="big" data-x="ok">${t.ok}</button>`, `
    <div class="easel"><canvas></canvas></div>
    <div class="kit"><div class="set colours">${colours.map((c, i) => `<button data-c="${c}" style="--c:${c}" aria-label="${t.y.colour} ${i + 1}"></button>`).join('')}</div>
      <div class="set">${[['b', '<path d="M8 30q6 2 9-4l14-20 3 2-14 21q-4 8-12 5z" fill="currentColor"/>'], ['o', '<circle cx="9" cy="24" r="6"/><circle cx="21" cy="16" r="6"/><circle cx="33" cy="22" r="6"/>'], ['e', '<path d="M6 24L22 8l11 11-13 13H13z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M14 16l11 11" stroke="currentColor" stroke-width="4"/>']].map(([k, s], i) => `<button data-k="${k}" aria-label="${t.y.tools[i]}"><svg viewBox="0 0 40 38" fill="currentColor">${s}</svg></button>`).join('')}</div>
      <div class="set">${sizes.map((s, i) => `<button data-s="${s}" aria-label="${t.y.sizes[little ? i * 2 : i]}"><i style="--d:${8 + i * (little ? 14 : 8)}px"></i></button>`).join('')}</div>
      ${little && kind !== 'mandala' ? '' : `<div class="set">${MIRROR.map((m, i) => `<button data-m="${m}" aria-label="${t.y.mirrors[i]}"><svg viewBox="0 0 40 38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">${['<path d="M8 28q8-26 24-18"/>', '<path d="M20 5v28" stroke-dasharray="2 6"/><path d="M15 10Q2 6 6 19t9 6M25 10q13-4 9 9t-9 6"/>', '<path d="M20 4v30M7 11l26 16M33 11L7 27"/>'][i]}</svg></button>`).join('')}</div>`}</div>`);
  const $ = q => v.querySelector(q), easel = $('.easel'), canvas = $('canvas');
  let c = COLOURS[kind === 'finish' ? 1 : 6], k = 'b', size = sizes[little ? 0 : 1], n = kind === 'mandala' ? 6 : 0, h = 0, g, w = 1, base = [], strokes = [], now = null, last, asked = false;
  const press = () => { for (const [a, x] of [['c', c], ['k', k], ['s', size], ['m', n]]) v.querySelectorAll(`[data-${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[a] === String(x) && !(a === 'c' && k === 'e'))); $('[data-x=undo]').disabled = !strokes.length; $('[data-x=ok]').disabled = !strokes.length; };
  const repaint = () => { g.clearRect(0, 0, 1000, h); base.forEach(s => draw(g, s, h)); strokes.forEach(s => draw(g, s, h)); };
  /** Papír má pořád stejný tvar; při otočení iPadu se jen zmenší nebo zvětší. */
  const fit = () => {
    const W = easel.clientWidth, H = easel.clientHeight;
    if (!W || !H) return;
    if (!h) { h = Math.round(1000 * Math.max(.5, Math.min(1.3, H / W))); if (prompt >= 0) base = starters(h)[prompt].map(p => ({ k: 'b', c: COLOURS[0], s: 12, n: 0, p })); }
    const cw = Math.floor(Math.min(W, H * 1000 / h));
    canvas.style.width = cw + 'px'; canvas.style.height = Math.floor(cw * h / 1000) + 'px';
    ({ g, w } = surface(canvas)); g.scale(w / 1000, w / 1000); repaint();
  };
  const at = (x, y) => [Math.round(x * 1000 / w), Math.round(y * 1000 / w)];
  track(canvas, {
    start(x, y) { hush(); now = { k, c, s: k === 'o' ? Math.round(size * .75) : k === 'e' ? size * 1.6 : size, n, p: at(x, y) }; last = now.p; draw(g, now, h); },
    move(x, y) {
      const q = at(x, y), d = Math.hypot(q[0] - last[0], q[1] - last[1]), gap = now.k === 'o' ? now.s * 1.9 : 4, i = now.p.length;
      if (d < gap) return;
      if (now.k === 'o') { const [a, b] = last; for (let e = gap; e <= d; e += gap) { last = [Math.round(a + (q[0] - a) * e / d), Math.round(b + (q[1] - b) * e / d)]; now.p.push(...last); } }
      else { now.p.push(...q); last = q; }
      draw(g, now, h, i);
    },
    end() { strokes.push(now); now = null; press(); },
  });
  const ro = new ResizeObserver(() => { if (v.isConnected && !now) fit(); });
  v.addEventListener('leave', () => { ro.disconnect(); save(); });
  v.addEventListener('click', e => {
    const b = e.target.closest('button'), d = b?.dataset;
    if (!b) return;
    if (d.c) { c = d.c; if (k === 'e') k = 'b'; tone(3, .05); } else if (d.k) k = d.k; else if (d.s) size = +d.s; else if (d.m) n = +d.m;
    else if (d.x === 'undo') { strokes.pop(); repaint(); }
    else if (d.x === 'ok') {
      const list = pictures(), pic = { h, s: [...base, ...strokes], at: Date.now() };
      if (list.length >= FULL || !hang([...list, pic])) { $('.hint').textContent = t.y.full; speak(t.y.full); if (asked) { ro.disconnect(); gallery(); } asked = true; return; }
      ro.disconnect();
      const f = bravo(t.y.hung, gift('art' + kind, 6), { more: art, again: () => paint(kind), art: `<div class="framed"><canvas style="aspect-ratio:1000/${h};--r:${1000 / h}"></canvas></div>`, note: t.y.tell });
      thumb(f.querySelector('canvas'), pic);
    }
    press();
  });
  show(v); fit(); press(); ro.observe(easel); speak(tip);
}

/* ---------- Galerie ---------- */
function gallery() {
  const list = pictures();
  hubPage(t.y.ak.gallery, list.length ? `<div class="wall">${list.map((p, i) => `<button data-go="${i}" aria-label="${i + 1}"><canvas style="aspect-ratio:1000/${p.h}"></canvas></button>`).reverse().join('')}</div>` : `<p>${t.y.none}</p>`, i => view(+i), 'art');
  document.querySelectorAll('.wall button').forEach(b => thumb(b.firstChild, list[+b.dataset.go]));
}
function view(i) {
  const pic = pictures()[i], v = room('look', gallery, `<button class="round" data-x="del">${t.y.del}</button>`, `<div class="framed"><canvas style="aspect-ratio:1000/${pic.h};--r:${1000 / pic.h}"></canvas></div>`);
  let sure = false;
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-x=del]');
    if (!b) return;
    if (!sure) { sure = true; b.textContent = t.y.sure; b.classList.add('warn'); return; }
    hang(pictures().filter((_, j) => j !== i)); gallery();
  });
  show(v); thumb(v.querySelector('canvas'), pic);
}

/* ---------- Míchání barev ---------- */
const MOST = 6;
function mixing() {
  const little = pre(), list = recipes(little), pots = little ? ['y', 'r', 'b'] : ['y', 'r', 'b', 'w'];
  const v = room('mix', art, '<div class="steps" role="img"></div>', `<p class="hint" role="status">${t.y.mix}</p>
    <div class="bowls"><figure><div class="blob goal"></div><figcaption>${t.y.goal}</figcaption></figure><figure><div class="blob mine"></div><figcaption>${t.y.bowl}</figcaption></figure></div><div class="drops"></div>
    <div class="pots">${pots.map(k => `<button data-p="${k}" style="--c:${hex(PIGMENT[k])}"><i></i><span>${t.y.pigments[k]}</span></button>`).join('')}</div><div class="btns"><button class="big" data-x="ok">${t.y.compare}</button><button class="big" data-x="next" hidden>${t.next}</button></div>`);
  const $ = q => v.querySelector(q);
  let i = 0, mine = [], slips = 0, clean = 0, won = false;
  const count = () => mine.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  const hint = x => { $('.hint').textContent = x; };
  const paintBowl = () => {
    const c = mix(count());
    $('.mine').style.setProperty('--c', c ? hex(c) : 'transparent'); $('.mine').classList.toggle('empty', !c);
    $('.drops').innerHTML = mine.map((k, j) => `<button data-d="${j}" style="--c:${hex(PIGMENT[k])}" aria-label="${t.y.pigments[k]}"></button>`).join(''); $('[data-x=ok]').disabled = !c;
  };
  const next = () => {
    mine = []; slips = 0; won = false; $('.goal').style.setProperty('--c', hex(mix(list[i]))); hint(t.y.mix); paintBowl(); $('[data-x=next]').hidden = true; $('[data-x=ok]').hidden = false;
    $('.steps').innerHTML = list.map((_, j) => `<span class="bead ${j < i ? '' : 'todo'}"></span>`).join('');
  };
  v.addEventListener('click', e => {
    const b = e.target.closest('button'), d = b?.dataset;
    if (!b) return;
    if (d.p && !won) { if (mine.length >= MOST) { hint(t.y.tooMany); speak(t.y.tooMany); return; } mine.push(d.p); tone('yrbw'.indexOf(d.p) * 2 + 2, .1); paintBowl(); }
    else if (d.d && !won) { mine.splice(+d.d, 1); tone(0, .08); paintBowl(); }
    else if (d.x === 'ok') {
      const now = count(), goal = list[i];
      if (!matches(now, goal)) { slips++; const m = t.y.little(t.y.pigments[lacking(now, goal)]); hint(m); tone(0, .2); speak(m); return; }
      won = true; if (!slips) clean++;
      const pair = Object.keys(goal).sort().join(''), name = t.y.born[{ ry: 'ry', by: 'by', br: 'br' }[pair]], c = hex(mix(goal));
      if (!state.paint.includes(c)) state.paint = [...state.paint, c].slice(-6);
      save(); fanfare(); hint(name && Object.values(goal).every(x => x === 1) ? name : t.y.yes); speak($('.hint').textContent);
      const r = $('.mine').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 12);
      $('[data-x=ok]').hidden = true; $('[data-x=next]').hidden = false;
    } else if (d.x === 'next') { hush(); if (++i < list.length) { next(); return; } bravo(t.y.mixed, gift('mix', list.length + clean), { more: art, again: mixing }); }
  });
  next(); show(v); speak(t.y.mix);
}
