// Písmena, slova, věty, dráčkovy knížky s vlastním rukopisem a vtipy.
import { el } from './beads.js';
import { state, save, saveSoon, pre, clock } from './store.js';
import { dayKey } from './day.js';
import { t, langId } from './i18n/index.js';
import { tone, fanfare, fx, speak, hush } from './audio.js';
import { headSVG, flyerSVG, hero } from './dragon.js';
import { react } from './antics.js';
import { surface, track } from './ink.js';
import { along, length } from './shapes.js';
import { judge } from './judge.js';
import { layout, alphabet } from './glyphs.js';
import { tales, SCENES, SERIAL, split, artSVG } from './tales/index.js';
import { stage, landing, show, home, warmup, strokes, hooks } from './write.js';

const lang = () => langId;
export const tale = () => tales[lang()];
/** Ukrajinština má zatím jen tiskací písmo. */
const style = () => lang() === 'uk' ? 0 : state.settings.script;
/** Postupně bere další položky ze seznamu, aby se neopakovaly. */
export function take(kind, list, n) {
  const key = kind + lang(), from = state.next[key] || 0;
  state.next[key] = (from + n) % list.length; save();
  return Array.from({ length: n }, (_, i) => (from + i) % list.length);
}

/* ---------- Písmo jako obrázek ---------- */
const poly = (lines, cls) => lines.map(p => `<polyline class="${cls}" points="${p.map(q => q.map(v => Math.round(v * 10) / 10).join(',')).join(' ')}"/>`).join('');
export const glyphSVG = text => { const g = layout(text, style()); return `<svg class="glyph" viewBox="-8 -32 ${g.w + 16} 190" aria-hidden="true">${poly(g.strokes, '')}</svg>`; };
/** Rukopis dítěte vložený do řádku textu (základní linka sedí na řádku). */
export function handSVG(lines, label) {
  const xs = lines.flat().map(p => p[0]), a = Math.min(...xs), w = Math.max(...xs) - a;
  return `<svg class="own" viewBox="${a - 8} -34 ${w + 16} 190" role="img" aria-label="${label}">${poly(lines, '')}</svg>`;
}
const GAP = '<span class="blank"></span>';

/* ---------- Psací stůl ---------- */
/**
 * rounds: [{ text, guide, say, read, head }]; guide: true/false nebo 'own' (dítě si přepíná samo)
 * head(written) vrací HTML nad papírem, done(written) dostane rukopis v jednotkách písma.
 */
export function desk(rounds, done, again) {
  const start = state.fly, written = [];
  const s = stage(rounds.length, `<button class="round" data-x="clear">${t.w.clear}</button><button class="round" data-x="path"></button><button class="big" data-x="next" hidden>${t.next}</button>`);
  s.v.classList.add('slate');
  const ink = s.$('.ink'), next = s.$('[data-x=next]'), toggle = s.$('[data-x=path]'), flyer = s.flyer;
  let soon = 0, i = 0, g, w, h, k = 1, ox = 0, oy = 0, lines = [], raw = [], total = 1, mine = [], quiet = 0, ready = false, demo = 0, last, width = 10, hue = 0;

  const guided = () => rounds[i].guide === 'own' ? state.settings.path : rounds[i].guide;
  const perch = () => { flyer.classList.add('left', 'perch'); flyer.style.transform = `translate(${w - flyer.offsetWidth - 6}px,4px)`; };
  const setup = () => {
    cancelAnimationFrame(demo); s.measure();
    ({ g, w, h } = surface(ink));
    const G = surface(s.$('.guide')).g, m = layout(rounds[i].text, style()), top = Math.min(62, h * .16);
    k = Math.min((h - top - 8) / 186, (w - 36) / m.w, 3.4);
    ox = (w - m.w * k) / 2; oy = top + (h - top - 186 * k) / 2 + 32 * k;
    lines = m.strokes.map(p => p.map(([x, y]) => [ox + x * k, oy + y * k]));
    width = Math.max(5, Math.min(18, 9 * k));
    // linky
    for (const [y, c, dash] of [[0, '#b9d3e6', [6, 8]], [50, '#b9d3e6', [6, 8]], [100, '#e58aa5', []]]) {
      G.strokeStyle = c; G.lineWidth = 2; G.setLineDash(dash);
      G.beginPath(); G.moveTo(12, oy + y * k); G.lineTo(w - 12, oy + y * k); G.stroke();
    }
    G.setLineDash([]);
    if (guided()) {
      Object.assign(G, { lineCap: 'round', lineJoin: 'round', strokeStyle: '#cfe6f3', lineWidth: width * 1.6 });
      for (const l of lines) { G.beginPath(); l.forEach((p, j) => j ? G.lineTo(...p) : G.moveTo(...p)); G.stroke(); }
    }
    total = lines.reduce((n, l) => n + length(l), 0);
    Object.assign(g, { lineCap: 'round', lineJoin: 'round', lineWidth: width });
    hold(); raw = []; mine = []; ready = false; next.hidden = true;
    toggle.hidden = rounds[i].guide !== 'own';
    toggle.textContent = state.settings.path ? t.s.pathOff : t.s.pathOn;
    s.step(i, rounds.length); s.effort(0); perch();
  };
  const head = () => { s.$('.tale').innerHTML = rounds[i].head?.(written) || ''; };
  const demonstrate = (aloud = true) => {
    cancelAnimationFrame(demo);
    s.$('.say').textContent = rounds[i].say;
    if (aloud) speak(...[rounds[i].read, rounds[i].say].filter(Boolean));
    const G = s.$('.guide').getContext('2d');
    let t0 = 0, n = 0, from = 0;
    const speed = Math.max(170, total / 7);     // delší slovo se předvede nejvýš za 7 s
    Object.assign(G, { lineCap: 'round', lineJoin: 'round' });
    flyer.classList.remove('left', 'perch');
    let at = lines[0][0];
    const frame = now => {
      if (s.gone()) return;
      t0 ||= now;
      const l = lines[n], L = length(l), d = Math.min(L, (now - t0) / 1000 * speed - from), p = along(l, Math.max(0, d));
      if (guided()) { G.strokeStyle = '#ffc629'; G.lineWidth = width * .7; G.beginPath(); G.moveTo(at[0], at[1]); G.lineTo(p[0], p[1]); G.stroke(); }
      at = p; s.fly(p[0], p[1], 1);
      if (d >= L) { from += L + speed * .16; if (++n >= lines.length) { perch(); return; } at = lines[n][0]; }
      demo = requestAnimationFrame(frame);
    };
    demo = requestAnimationFrame(frame);
  };
  /** Posoudí, co je napsané. Volá se až po zvednutí ruky, nikdy uprostřed tahu. */
  const verdict = () => judge(layout(rounds[i].text, style()).strokes, raw, guided(), Math.max(15, 17 / k));
  const review = () => {
    if (s.gone() || ready) return;
    if (verdict().whole) { ready = true; s.effort(1); next.hidden = false; fanfare(); react(flyer.firstChild); return; }
    // Kdo píše po svém, nesmí uvíznout: po delší pauze se dá potichu pokračovat.
    quiet = setTimeout(() => { if (!s.gone() && !ready && verdict().share > .6) next.hidden = false; }, 7000);
  };
  const hold = () => { clearTimeout(quiet); clearTimeout(soon); };
  track(ink, {
    start(x, y) { hold(); cancelAnimationFrame(demo); perch(); last = [x, y]; g.fillStyle = `hsl(${hue} 72% 42%)`; g.beginPath(); g.arc(x, y, width / 2, 0, 7); g.fill(); },
    move(x, y, d) {
      hue = (hue + d * .35) % 360;
      g.strokeStyle = `hsl(${hue} 72% 42%)`; g.beginPath(); g.moveTo(...last); g.lineTo(x, y); g.stroke();
      last = [x, y];
    },
    end(pts) {
      const step = Math.max(1, Math.floor(pts.length * 6 * k / Math.max(length(pts), 1))), thin = pts.filter((_, j) => j % step === 0 || j === pts.length - 1);
      if (thin.length === 1) thin.push([thin[0][0] + 1, thin[0][1]]);     // tečka
      mine.push(thin.map(([x, y]) => [Math.round((x - ox) / k), Math.round((y - oy) / k)]));
      // Na posouzení stačí bod po 2,5 jednotky písma; tužka jich posílá mnohem víc.
      let far = null;
      raw.push(pts.map(([x, y]) => [(x - ox) / k, (y - oy) / k]).filter((p, j, a) => { if (j && j < a.length - 1 && Math.hypot(p[0] - far[0], p[1] - far[1]) < 2.5) return false; far = p; return true; }));
      tone(mine.length + 2, .08); saveSoon();
      hold(); if (!ready) soon = setTimeout(() => { if (!s.gone()) s.effort(Math.min(.9, verdict().share)); }, 160);
      quiet = setTimeout(review, guided() ? 650 : 1200);      // další tah oslavu odloží
    },
  });
  const ro = new ResizeObserver(() => { if (!s.gone() && (ink.clientWidth !== w || ink.clientHeight !== h)) { setup(); demonstrate(false); } });
  const quit = to => { hold(); cancelAnimationFrame(demo); ro.disconnect(); save(); hush(); to(); };
  s.v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'home') quit(home);
    else if (x === 'again') { setup(); demonstrate(); }
    else if (x === 'clear') { hold(); g.clearRect(0, 0, w, h); mine = []; raw = []; if (!ready) s.effort(0); }
    else if (x === 'path') { state.settings.path = !state.settings.path; save(); setup(); demonstrate(false); }
    else if (x === 'next') {
      written.push(mine.length ? mine : layout(rounds[i].text, style()).strokes);
      if (++i < rounds.length) { head(); setup(); demonstrate(); }
      else quit(() => done(written, start, again));
    }
  };
  show(s.v); head(); setup(); demonstrate(); ro.observe(ink);
}
/** Čáry pro závěrečný ohňostroj. */
export const art = written => written.flat().filter(p => p.length > 4).sort((a, b) => b.length - a.length).slice(0, 8).map(p => p.map(([x, y]) => [x / 100, y / 100]));

/* ---------- Rozcestníky ---------- */
function hub(title, html, click, look = '') {
  const v = el('main', `hub ${look}`, `<header><h2>${title}</h2><button class="round" data-x="home">${t.home}</button></header>${html}`);
  v.onclick = e => {
    if (e.target.closest('[data-x=home]')) { hush(); home(); return; }
    const d = e.target.closest('.dragon');
    if (d) react(d);
    const b = e.target.closest('[data-go]');
    if (b) click(b.dataset.go, b);
  };
  show(v);
}
export function loosen() {
  hub(t.w.levels[0], `<div class="tiles">${t.w.loosen.map((l, i) => `<button data-go="${i}">${artSVG(['cloud', 'sun', 'star'][i])}<span>${l}</span></button>`).join('')}</div>`,
    go => [warmup, () => strokes(false), () => strokes(true)][go]());
}
export function letters() {
  const script = lang() === 'uk' ? '' : `<div class="pick" role="group" aria-label="${t.s.script}"><span>${t.s.script}</span>${t.s.scripts.map((n, i) => `<button data-go="s${i}" aria-pressed="${i === style()}">${n}</button>`).join('')}</div>`;
  const list = alphabet(lang());
  hub(t.w.levels[1], `${script}
    <div class="tiles wide"><button data-go="words">${glyphSVG(tale().words[2])}<span>${t.s.words}</span></button><button data-go="sentences">${glyphSVG(tale().sentences[0])}<span>${t.s.sentences}</span></button></div>
    <p>${t.s.choose}</p><div class="abc">${list.map((c, i) => `<button data-go="l${i}" aria-label="${c}" ${state.wrote[c] ? 'class="done"' : ''}>${glyphSVG(c)}</button>`).join('')}</div>`,
  go => {
    if (go[0] === 's' && go.length === 2) { state.settings.script = +go[1]; save(); letters(); }
    else if (go === 'words') words();
    else if (go === 'sentences') sentence();
    else practise(+go.slice(1));
  });
}
function practise(from) {
  const list = alphabet(lang()), set = [0, 1, 2, 3].map(i => list[(from + i) % list.length]);
  desk(set.flatMap(c => {
    const text = c === 'ß' ? 'ß' : `${c.toLocaleUpperCase(t.locale)} ${c}`;
    return [{ text, guide: true, say: t.s.path, read: c }, { text, guide: false, say: t.s.alone, head: () => `<div class="model">${glyphSVG(text)}</div>` }];
  }), (w, start) => {
    for (const c of set) state.wrote[c] = (state.wrote[c] || 0) + 1;
    save(); landing(art(w), start, letters);
  });
}
function words() {
  const all = tale().words;
  desk(take('words', all, 4).map(i => ({ text: all[i], guide: 'own', say: t.s.word, read: all[i] })), (w, start) => landing(art(w), start, words));
}
function sentence() {
  const all = tale().sentences, text = all[take('sentences', all, 1)[0]], parts = text.split(' ');
  desk(parts.map((p, i) => ({
    text: p, guide: 'own', say: t.s.word, read: i ? p : text,
    head: done => `<p class="line">${parts.map((x, j) => j < done.length ? handSVG(done[j], x) : `<span class="${j === done.length ? 'now' : 'later'}">${x}</span>`).join(' ')}</p>`,
  })), (w, start) => landing(art(w), start, sentence));
}

/* ---------- Dráčkovy knížky ---------- */
const scene = ([pic, sky]) => `<div class="scene ${sky}">${artSVG(pic)}<div class="hero-fly">${flyerSVG(state.worn, 'dragon')}</div></div>`;   // hrdinou knížek je vždy drak
const key = id => id + lang();
export function stories() {
  hub(t.w.levels[2], `<h3>${t.s.stories}</h3><div class="tiles books">${serial().n ? `<div class="tile"><button data-go="serial">${artSVG('beads')}<span>${tale().serial.title}</span></button></div>` : ''}${SCENES.map((b, i) => `
      <div class="tile"><button data-go="b${i}">${artSVG(b.cover)}<span>${tale().stories[i][0]}</span></button>${state.books[key(b.id)] ? `<button class="round" data-go="r${i}">${t.s.read}</button>` : ''}</div>`).join('')}
    </div><div class="tiles wide"><button data-go="joke"><i>${headSVG(state.worn)}</i><span>${t.k.book}</span></button></div>`,
  go => { if (go === 'joke') jokeBook(); else if (go === 'serial') readSerial(); else if (go[0] === 'r') read(+go[1]); else writeStory(+go[1]); });
}
function writeStory(i) {
  const pages = tale().stories[i][1].map(split);
  desk(pages.map(([a, word, z], j) => ({
    text: word, guide: 'own', say: t.s.fill, read: a + word + z,
    head: () => `${scene(SCENES[i].pages[j])}<p class="line">${a}${GAP}${z}</p>`,
  })), (w, start) => {
    state.books[key(SCENES[i].id)] = w; save();
    read(i, () => landing(art(w), start, stories));
  });
}
/** Hotová knížka: text příběhu se slovy napsanými rukou dítěte. */
/** Pohádky k poslechu pro nečtenáře. */
export const listenTo = (i, after) => reader({ title: tale().stories[i][0], art: SCENES[i].cover, note: '', pages: tale().stories[i][1].map(split), scenes: SCENES[i].pages, hand: [] }, after);
export function hubPage(...a) { hub(...a); }
function read(i, after) {
  const b = SCENES[i];
  reader({ title: tale().stories[i][0], art: b.cover, note: after ? t.s.book : '', pages: tale().stories[i][1].map(split), scenes: b.pages, hand: state.books[key(b.id)] }, after || stories);
}
function reader({ title, art: pic, note, pages, scenes, hand }, after, cover = true) {
  const v = el('main', 'reader');
  let j = cover ? -1 : 0;
  const say = () => { const [a, w, z] = pages[j]; speak(a + w + z); };
  const page = () => {
    const front = j < 0, [a, word, z] = front ? [] : pages[j];
    v.innerHTML = `<div class="top"><button class="round" data-x="home">${t.home}</button>${front ? '' : `<button class="round" data-x="listen">${t.s.listen}</button>`}</div>
      ${front ? `<div class="cover">${artSVG(pic)}<h2>${title}</h2>${note ? `<p>${note}</p>` : ''}</div>` : `${scene(scenes[j])}<p class="line">${a}${hand[j] ? handSVG(hand[j], word) : word}${z}</p>`}
      <div class="btns"><button class="big" data-x="next">${front ? t.s.read : cover && j === pages.length - 1 ? t.s.end : t.next}</button></div>`;
    if (front) { speak(title); return; }
    say();
    setTimeout(() => { const d = v.querySelector('.hero-fly .dragon'); if (d?.isConnected) react(d, scenes[j][2]); }, 900);
  };
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x, d = e.target.closest('.dragon');
    if (d) react(d);
    else if (x === 'home') { hush(); home(); }
    else if (x === 'listen') say();
    else if (x === 'next') { if (++j < pages.length) page(); else { hush(); after(); } }
  };
  show(v); page();
}

/* ---------- Příběh na pokračování: každý den jedna stránka ---------- */
const CHAPTER = 7;
/** Která stránka je na řadě. Nezávisí na datu, takže vynechaný den nic nepřeskočí. */
const serial = () => state.serial[lang()] ||= { n: 0, hand: [] };
export const serialScene = () => SERIAL[serial().n % SERIAL.length];
export function serialPage(after) {
  const s = serial(), book = tale().serial, i = s.n % SERIAL.length, [a, word, z] = split(book.pages[i]);
  desk([{ text: word, guide: 'own', say: t.s.fill, read: a + word + z, head: () => `${scene(SERIAL[i])}<p class="line">${a}${GAP}${z}</p>` }], w => {
    s.hand[i] = w[0]; s.n++; save();
    const from = i - i % CHAPTER, whole = i % CHAPTER === CHAPTER - 1, cut = x => whole ? x.slice(from, i + 1) : [x[i]];
    reader({ title: book.chapters[from / CHAPTER], art: SERIAL[from][0], note: book.title, pages: cut(book.pages).map(split), scenes: cut(SERIAL), hand: cut(s.hand) }, after, whole);
  });
}
function readSerial() {
  const s = serial(), book = tale().serial, n = Math.min(s.n, SERIAL.length);
  reader({ title: book.title, art: 'beads', pages: book.pages.slice(0, n).map(split), scenes: SERIAL, hand: s.hand }, stories);
}

/* ---------- Vtipy ---------- */
// Nový vtip je odměna za dokončenou věc. Už slyšené vtipy zůstávají v knize a dítě si je může přečíst samo.
const shelf = () => hero() === 'unicorn' ? ['unijokes' + lang(), tale().unicornJokes] : ['jokes' + lang(), tale().jokes];
const told = () => {
  const [key, all] = shelf();
  if (state.told[key] === undefined) state.told[key] = state.next[key] === undefined ? 0 : 10;   // starší verze prvních deset vyprávěla dokola
  return Math.min(state.told[key], all.length);
};
let lastOld = -1;
function oldJoke() {
  const n = told(); let i = Math.floor(Math.random() * n);
  if (i === lastOld) i = (i + 1) % n;
  lastOld = i; return shelf()[1][i];
}
export function newJoke() {
  const [key, all] = shelf(), n = told();
  if (n >= all.length) return oldJoke();
  state.told[key] = n + 1; save();
  return all[n];
}
/** Kamarádi v městečku: jeden nový vtip denně, jinak opakují ty známé. */
export function folkJoke() {
  const today = dayKey(clock());
  if (told() && state.folk === today) return oldJoke();
  state.folk = today; return newJoke();
}
export function joke(after) {
  const [ask, punch] = newJoke();
  // Ve škole si vtip čte dítě samo, poslech je na tlačítku.
  const v = el('main', 'joke', `<div class="top"><button class="round" data-x="home">${t.home}</button>${pre() ? '' : `<button class="round" data-x="listen">${t.s.listen}</button>`}</div>
    <p class="bubble ask">${ask}</p><p class="bubble punch" hidden>${punch}</p>
    <div class="teller">${headSVG(state.worn)}</div>
    <div class="btns"><button class="big" data-x="why">${t.s.why}</button><button class="big" data-x="more" hidden>${after ? t.next : t.toDragon}</button>${after ? '' : `<button class="round tall" data-x="book" hidden>${t.k.book}</button>`}</div>`);
  const $ = q => v.querySelector(q), dragon = $('.dragon');
  let open = false;
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'home') { hush(); home(); }
    else if (x === 'listen') speak(ask, ...(open ? [punch] : []));
    else if (x === 'more') { hush(); (after || home)(); }
    else if (x === 'book') { hush(); jokeBook(); }
    else if (x === 'why') {
      open = true; $('.punch').hidden = false; $('[data-x=why]').hidden = true; $('[data-x=more]').hidden = false; if ($('[data-x=book]')) $('[data-x=book]').hidden = false;
      if (pre()) speak(punch);
      dragon.classList.add('open'); setTimeout(() => dragon.classList.remove('open'), 900);
      setTimeout(() => { if (dragon.isConnected) react(dragon, 'giggle'); }, 1400 + punch.length * 55);   // smát se až po pointě
    } else if (e.target.closest('.dragon')) react(dragon);
  };
  show(v); fx('hop'); if (pre()) speak(ask);
}
export function jokeBook() {
  if (!told()) { joke(); return; }
  const n = told(), all = shelf()[1];
  hub(t.k.book, `<p>${t.k.bookCount(n, all.length)}${n < all.length ? `. ${t.k.bookHint}` : ''}</p><div class="jokebook">${all.slice(0, n).map(([a, b], i) => `<button data-go="${i}" aria-expanded="false"><b>${a}</b><span hidden>${b}</span></button>`).join('')}</div>`, (go, b) => {
    const s = b.querySelector('span'); s.hidden = !s.hidden; b.setAttribute('aria-expanded', !s.hidden); tone(5, .06);
    if (pre()) speak(...(s.hidden ? [] : all[go]));
  });
}
hooks.joke = () => joke();
