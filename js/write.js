// Dráček píše: rozcvička paže, plynulé tahy, ohňostroj z vlastních čar a šatník.
import { el, barHTML } from './beads.js';
import { state, save, saveSoon, earn } from './store.js';
import { t } from './i18n/index.js';
import { tone, fanfare, fx, speak, hush } from './audio.js';
import { GIFTS, headSVG, flyerSVG } from './dragon.js';
import { react, burst, calm } from './antics.js';
import { surface, track, bead } from './ink.js';
import { flight, place, along, length } from './shapes.js';

export const metres = m => `${(Math.floor(m * 10) / 10).toLocaleString(t.locale)} ${t.locale === 'uk-UA' ? 'м' : 'm'}`;
/** Nové dárky podle naletěných metrů. Drak si je hned nasadí. */
export function claim() {
  const fresh = GIFTS.filter(g => state.fly >= g.at && !state.got.includes(g.id));
  for (const g of fresh) { state.got.push(g.id); wear(g.id, true); }
  save();
  return fresh;
}
function wear(id, on) {
  const g = GIFTS.find(x => x.id === id);
  state.worn = state.worn.filter(w => w !== id && (!on || GIFTS.find(x => x.id === w)?.slot !== g.slot));
  if (on) state.worn.push(id);
}

/** Vtip za odměnu doplní book.js. */
export const hooks = { joke: null, name: null, rename: null };
let app, goHome;
export const home = () => goHome();
export const setup = (root, home) => { app = root; goHome = home; };
export const show = node => {
  document.querySelectorAll('.blurb').forEach(b => b.remove());
  app.replaceChildren(node); scrollTo(0, 0); };
const random = a => a[Math.floor(Math.random() * a.length)];

/** Společná obloha: nahoře lišta a pokyn, pod tím plocha s drakem. */
export function stage(steps, buttons) {
  const v = el('main', 'play sky', `
    <div class="top"><button class="round" data-x="home">${t.home}</button><div class="steps" role="img"></div><button class="round" data-x="again">${t.w.show}</button></div>
    <p class="say" aria-live="polite"></p><div class="tale"></div>
    <div class="air"><canvas class="guide"></canvas><canvas class="ink"></canvas><div class="flyer">${flyerSVG(state.worn)}</div><div class="effort"></div></div>
    <div class="btns">${buttons}</div>`);
  v.dataset.g = 'fly';
  const $ = s => v.querySelector(s), flyer = $('.flyer'), gauge = $('.effort');
  let size = null, lit = -1;                                  // rozměry a ukazatel se mění málokdy, tak se při kreslení neměří ani nepřekreslují
  return {
    v, $, flyer, air: $('.air'),
    say: text => { $('.say').textContent = text; speak(text); },
    step: (i, n) => { $('.steps').innerHTML = Array.from({ length: n }, (_, j) => `<span class="bead ${j < i ? '' : 'todo'}"></span>`).join(''); $('.steps').setAttribute('aria-label', t.stepAria(i + 1, n)); },
    effort: share => {
      const n = Math.floor(share * 10 + .001);
      if (n === lit) return;
      if (lit < 0) gauge.innerHTML = barHTML(10);
      lit = n; gauge.querySelectorAll('.bead').forEach((b, i) => b.classList.toggle('todo', i >= n));
    },
    /** Nové rozměry plochy. */
    measure: () => { size = null; },
    /** Drak letí k bodu; natočí se podle směru. */
    fly(x, y, dx = 1) {
      size ||= { w: flyer.offsetWidth, h: flyer.offsetHeight, W: flyer.parentNode.clientWidth };
      const { w, W } = size;
      if (Math.abs(dx) > .6) flyer.classList.toggle('left', dx < 0);
      const X = Math.max(-w * .1, Math.min(W - w * .9, x + (flyer.classList.contains('left') ? -w * .12 : -w * .88)));
      flyer.style.transform = `translate(${X}px,${y - size.h * 1.02}px)`;
    },
    gone: () => !v.isConnected,
  };
}

/* ---------- Rozcvička ve vzduchu ---------- */
const WARM = [['circle', .92, 2600], ['eight', .74, 2600], ['waves', .56, 2300], ['loops', .4, 2300]];
const LAPS = 8;
export function warmup() {
  const start = state.fly, s = stage(WARM.length, `<button class="big" data-x="next">${t.next}</button>`);
  let i = 0, raf = 0, seen = [];
  const run = () => {
    cancelAnimationFrame(raf);
    const [shape, share, ms] = WARM[i], { g, w, h } = surface(s.$('.ink')), [path] = place(shape, w, h, share), L = length(path);
    const open = shape === 'waves' || shape === 'loops';
    s.measure(); s.step(i, WARM.length); s.effort(0); s.say(t.w.arms[i]);
    let t0 = 0, lap = 0, at = 0, n = 0;
    const frame = now => {
      if (s.gone()) return;
      t0 ||= now;
      const total = (now - t0) / ms, k = Math.floor(total);
      if (k > lap) {
        lap = k; at = 0; tone(lap + 1); s.effort(lap / LAPS);
        g.clearRect(0, 0, w, h);
        if (lap >= LAPS) {
          if (!seen.includes(i)) { seen.push(i); state.fly += .5; save(); }
          drawPath(g, path); react(s.flyer.firstChild); return;
        }
      }
      // otevřený tvar letí tam a zpátky
      const u = total - k, d = L * (open && lap % 2 ? 1 - u : u), p = along(path, d);
      s.fly(p[0], p[1], open && lap % 2 ? -p[2] : p[2]);
      while (at < L * u) { const q = along(path, open && lap % 2 ? L - at : at); bead(g, q[0], q[1], Math.floor(n++ / 4), 8); at += 15; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };
  s.v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (!x) { if (e.target.closest('.flyer')) react(s.flyer.firstChild); return; }
    cancelAnimationFrame(raf);
    if (x === 'home') { hush(); goHome(); }
    else if (x === 'again') run();
    else if (++i < WARM.length) run();
    else landing(WARM.map(([n]) => place(n, 1, .6).flat()), start, warmup);
  };
  show(s.v); run();
}
const drawPath = (g, path) => { const L = length(path); for (let d = 0, n = 0; d < L; d += 15) { const q = along(path, d); bead(g, q[0], q[1], Math.floor(n++ / 4), 8); } };

/* ---------- Plynulé tahy ---------- */
export function strokes(small) {
  const start = state.fly, plan = flight(small), drawn = [], R = small ? 7 : 10;
  const s = stage(plan.length, `<button class="round" data-x="clear">${t.w.clear}</button><button class="big" data-x="next" hidden>${t.next}</button>`);
  const ink = s.$('.ink'), next = s.$('[data-x=next]');
  let i = 0, g, w, h, lines = [], goal = 1, done = 0, left = new Set(), points = [], demo = 0, ready = false, keep = [];
  let spot, back = [0, 0], cheer = 0, gap = 0, n = 0, since = 0, lastMove = 0, lastNote = 0;

  const setup = () => {
    cancelAnimationFrame(demo); clearTimeout(cheer); s.measure();
    ({ g, w, h } = surface(ink));
    const G = surface(s.$('.guide')).g, name = plan[i];
    lines = name === 'free' ? [] : place(name, w, h, .82);
    const total = lines.reduce((x, l) => x + length(l), 0);
    goal = name === 'free' ? Math.max(1400, w * 3) : total * (small ? 1.5 : 2.6);
    points = lines.flatMap(l => { const L = length(l), out = []; for (let d = 0; d < L; d += 24) out.push(along(l, d)); return out; });
    left = new Set(points.keys());
    done = 0; ready = false; keep = []; next.hidden = true;
    // široká mlžná cesta: drží směr, ale nenutí trefit čáru
    Object.assign(G, { lineWidth: small ? 34 : 60, lineCap: 'round', lineJoin: 'round', strokeStyle: '#ffffff47' });
    for (const l of lines) { G.beginPath(); l.forEach((p, j) => j ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])); G.stroke(); }
    s.step(i, plan.length); s.effort(0);
  };
  const demonstrate = () => {
    cancelAnimationFrame(demo);
    const name = plan[i];
    s.say(name === 'free' ? t.w.free : t.w.paths[name.replace('2', '')]);
    if (!lines.length) { s.fly(w / 2, h / 2); return; }
    fx('whoosh');
    const l = lines[0], L = length(l), ms = small ? 4200 : 3400;
    let t0 = 0;
    const frame = now => {
      if (s.gone()) return;
      t0 ||= now;
      const u = Math.min(1, (now - t0) / ms), p = along(l, L * u);
      s.fly(p[0], p[1], p[2]);
      if (u < 1) demo = requestAnimationFrame(frame); else s.fly(l[0][0], l[0][1], 1);
    };
    demo = requestAnimationFrame(frame);
  };
  const progress = lifted => {
    const seen = points.length ? 1 - left.size / points.length : 1;
    // Nejde o přesnost: stačí zhruba projet tvar, nebo se prostě dost nahýbat.
    const share = Math.max(Math.min(done / goal, seen / .75), done / goal / 2);
    s.effort(Math.min(1, share));
    if (share >= 1 && !ready && lifted) {
      ready = true; next.hidden = false;
      // Oslava počká na klid. Kdo kreslí dál, toho nevyruší.
      cheer = setTimeout(party, 500);
    }
  };
  const party = () => { cheer = 0; if (s.gone()) return; fanfare(); react(s.flyer.firstChild); s.say(random(t.w.praise)); };
  track(ink, {
    start(x, y) { cancelAnimationFrame(demo); if (cheer) { clearTimeout(cheer); cheer = null; } spot = back = [x, y]; gap = 0; since = lastMove = performance.now(); s.fly(x, y, 0); bead(g, x, y, 7, R); },
    move(x, y, d) {
      const now = performance.now();
      if (now - lastMove > 320) since = now;
      lastMove = now;
      const flow = now - since > 1100;        // dlouhý plynulý pohyb vykouzlí duhu
      const [px, py] = spot;
      for (gap += d; gap >= R * 1.8; gap -= R * 1.8) { const k = 1 - (gap - R * 1.8) / d; bead(g, px + (x - px) * k, py + (y - py) * k, flow ? Math.floor(n++ / 4) : 7, R); }
      if (flow && now - lastNote > 130) { lastNote = now; tone(Math.round((1 - y / h) * 12) + 2, .1); }
      for (const j of left) if (Math.hypot(points[j][0] - x, points[j][1] - y) < (small ? 42 : 72)) left.delete(j);
      spot = [x, y]; done += d;
    },
    frame() { s.fly(spot[0], spot[1], spot[0] - back[0]); back = spot; progress(); },
    end(pts) { if (pts.length > 4) keep.push(pts.filter((_, j) => j % Math.ceil(pts.length / 70) === 0).map(([x, y]) => [x / w, y / w])); saveSoon(); progress(true); if (ready && cheer === null) cheer = setTimeout(party, 500); },
  });
  const ro = new ResizeObserver(() => { if (!s.gone() && (ink.clientWidth !== w || ink.clientHeight !== h)) { setup(); demonstrate(); } });
  s.v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (!x) return;
    clearTimeout(cheer); cheer = 0;
    if (x === 'home') { cancelAnimationFrame(demo); ro.disconnect(); save(); hush(); goHome(); }
    else if (x === 'again') demonstrate();
    else if (x === 'clear') g.clearRect(0, 0, w, h);
    else {
      drawn.push(...keep.sort((a, b) => b.length - a.length).slice(0, 2));
      if (++i < plan.length) { setup(); demonstrate(); } else { cancelAnimationFrame(demo); ro.disconnect(); landing(drawn, start, () => strokes(small)); }
    }
  };
  show(s.v); setup(); demonstrate(); ro.observe(ink);
}

/* ---------- Odměna: ohňostroj z vlastních čar ---------- */
export function landing(art, start, again) {
  earn(5);
  const fresh = claim(), coming = GIFTS.find(g => g.at > state.fly);
  const title = fresh.length ? t.w.got(t.w.items[fresh.at(-1).id]) : t.w.landed;
  const v = el('main', 'night', `<canvas></canvas><div class="flyer">${flyerSVG(state.worn)}</div>
    <section><h2>${title}</h2>${fresh.length ? `<div class="gift">${headSVG(state.worn)}</div>` : ''}
    <p><b>${t.w.today(metres(state.fly - start))}</b> ${coming ? t.w.coming(metres(coming.at - state.fly + .05)) : ''}</p><p>${t.w.paper}</p>
    <div class="btns"><button class="big" data-x="home">${t.toDragon}</button><button class="round" data-x="joke">${t.s.prize}</button><button class="round" data-x="again">${t.again}</button></div></section>`);
  show(v);
  const { g, w, h } = surface(v.querySelector('canvas')), flyer = v.querySelector('.flyer'), shows = art.filter(a => a.length > 3).slice(0, 8);
  const sky = Math.max(h * .3, v.querySelector('section').offsetTop), stars = Array.from({ length: 60 }, () => [Math.random() * w, Math.random() * h, Math.random() * 1.6 + .4]);
  // Každá čára se zmenší na jednu světlici.
  const rockets = shows.map((a, i) => {
    const xs = a.map(p => p[0]), ys = a.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(w * .42, sky * .72) / Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0, .02);
    const W = (Math.max(...xs) - x0) * k, H = (Math.max(...ys) - y0) * k, X = 20 + (w - W - 40) * [.15, .85, .5, .05, .95, .35, .7, .5][i], Y = 16 + Math.max(0, sky - H - 30) * [.3, .6, .1, .8, .2, .7, .4, .5][i];
    const path = a.map(p => [X + (p[0] - x0) * k, Y + (p[1] - y0) * k]), L = length(path), dots = [];
    for (let d = 0; d <= L && dots.length < 90; d += Math.max(13, L / 88)) { const p = along(path, d), r = Math.random() * 6.3, f = 30 + Math.random() * 90; dots.push([p[0], p[1], Math.cos(r) * f, Math.sin(r) * f - 40]); }
    return { at: 500 + i * 1150, dots, i, popped: false };
  });
  const paint = now => {
    g.fillStyle = '#1b1440'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (const [x, y, r] of stars) { g.globalAlpha = .75; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    let alive = false;
    for (const r of rockets) {
      const e = now - r.at;
      if (e < 2900) alive = true;
      if (e < 0 || e > 2900) continue;
      const count = Math.min(r.dots.length, Math.ceil(r.dots.length * e / 800)), b = Math.max(0, e - 1500) / 1000;
      if (b && !r.popped) { r.popped = true; fx('pop'); tone(r.i + 3, .2); }
      g.globalAlpha = Math.max(0, 1 - b / 1.35);
      for (let j = 0; j < count; j++) { const [x, y, vx, vy] = r.dots[j]; bead(g, x + vx * b, y + vy * b + 110 * b * b, Math.floor(j / 4) + r.i, 6); }
    }
    g.globalAlpha = 1;
    return alive;
  };
  if (calm()) { rockets.forEach(r => { r.at = -900; r.popped = true; }); paint(0); flyer.style.transform = `translate(${w * .4}px,${sky * .4}px)`; }
  else {
    let t0 = 0;
    const frame = now => {
      if (!v.isConnected) return;
      t0 ||= now;
      const e = now - t0, u = (e / 5200) % 1;
      flyer.style.transform = `translate(${-200 + (w + 260) * u}px,${sky * .42 + Math.sin(u * 12) * sky * .22}px) rotate(${u > .42 && u < .6 ? (u - .42) / .18 * -360 : 0}deg)`;
      if (paint(e) || u < .98) requestAnimationFrame(frame); else flyer.style.opacity = 0;
    };
    requestAnimationFrame(frame);
  }
  fanfare(); speak(title, t.w.paper);
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x, d = e.target.closest('.dragon');
    if (d) react(d);
    else if (x === 'home') { hush(); goHome(); } else if (x === 'joke') hooks.joke(); else if (x) again();
  };
}

/* ---------- Šatník ---------- */
export function wardrobe() {
  claim();
  const v = el('main', 'wardrobe');
  const draw = () => {
    v.innerHTML = `<header><h2>${t.w.wardrobe}</h2><button class="round" data-x="home">${t.home}</button></header>
      <div class="mirror">${headSVG(state.worn)}</div>${hooks.name?.() || ''}<p>${t.w.flown} <b>${metres(state.fly)}</b></p>
      <div class="gifts">${GIFTS.map(g => {
        const has = state.got.includes(g.id);
        return `<button data-id="${g.id}" aria-pressed="${state.worn.includes(g.id)}" ${has ? '' : 'disabled'}>${headSVG([g.id])}<span>${has ? t.w.items[g.id] : metres(g.at)}</span></button>`;
      }).join('')}</div>`;
  };
  v.onclick = e => {
    const id = e.target.closest('[data-id]')?.dataset.id;
    if (e.target.closest('[data-x=rename]')) { hooks.rename(); return; }
    if (e.target.closest('[data-x]')) goHome();
    else if (id) { wear(id, !state.worn.includes(id)); save(); draw(); react(v.querySelector('.mirror svg'), random(['hop', 'giggle'])); }
    else if (e.target.closest('.mirror')) react(v.querySelector('.mirror svg'));
  };
  draw(); show(v);
}
