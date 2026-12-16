// Jméno kamaráda: odměna za první výpravu. Ukládá se jen v zařízení.
import { el } from './beads.js';
import { state, save } from './store.js';
import { t, langId } from './i18n/index.js';
import { speak, hush, fanfare, tone } from './audio.js';
import { headSVG, hero } from './dragon.js';
import { react } from './antics.js';
import { show, home, hooks } from './write.js';
import { tale, desk, handSVG } from './book.js';
import { alphabet, supports } from './glyphs.js';

export const unlocked = () => state.trips > 0 || Object.values(state.serial).some(s => s.n > 0);
const mine = () => state.names[hero()];
/** Jmenovka na úvodní obrazovku. */
export function tag() {
  const n = mine();
  if (!unlocked()) return '';
  return `<button class="tag ${n ? '' : 'new'}" data-name="1">${n ? (n.hand ? handSVG(n.hand, '') : '') : t.n.ask}</button>`;
}
/** Text jména se vkládá jako text, nikdy jako značky. */
export function fillTag(v) {
  const n = mine(), b = v.querySelector('.tag');
  if (!b || !n) return;
  if (n.hand) b.firstChild.setAttribute('aria-label', n.text); else b.textContent = n.text;
}
export function hello() { const n = mine(); if (n) speak(t.n.hello(n.text)); return !!n; }

export function naming() {
  const max = 10, ideas = tale().names[hero()];
  let name = mine()?.text || '';
  const v = el('main', 'naming', `<div class="top"><button class="round" data-x="home">${t.home}</button></div>
    <div class="face">${headSVG(state.worn)}</div><h2>${t.n.ask}</h2><p>${t.n.pick}</p>
    <div class="namerow"><p class="chosen" role="status"></p><button class="big" data-x="ok">${t.ok}</button></div><div class="ideas">${ideas.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
    <div class="keysrow">${alphabet(langId).map(c => `<button data-k="${c}">${c}</button>`).join('')}<button data-x="del" aria-label="${t.del}"><svg viewBox="0 0 34 34"><path d="M11 7h17a2 2 0 012 2v16a2 2 0 01-2 2H11L3 17zM15 13l8 8M23 13l-8 8"/></svg></button></div>`);
  const $ = q => v.querySelector(q);
  const draw = () => { $('.chosen').textContent = name || '…'; $('[data-x=ok]').hidden = !name; };
  const cap = s => s ? s[0].toLocaleUpperCase(t.locale) + s.slice(1).toLocaleLowerCase(t.locale) : '';
  v.onclick = e => {
    const b = e.target.closest('button'), x = b?.dataset.x;
    if (e.target.closest('.dragon')) { react($('.dragon')); return; }
    if (!b) return;
    if (b.dataset.n) { name = b.dataset.n; speak(name); draw(); }
    else if (b.dataset.k) { if (name.length < max) name = cap(name + b.dataset.k); tone(4, .05); draw(); }
    else if (x === 'del') { name = name.slice(0, -1); draw(); }
    else if (x === 'home') { hush(); home(); }
    else if (x === 'ok' && name) {
      state.names[hero()] = { text: name }; save(); fanfare(); hush();
      if (!supports(name)) { home(); return; }
      // Jmenovka vlastní rukou. Kdo nechce psát, jde domů a jméno zůstane tištěné.
      desk([{ text: name, guide: 'own', say: t.n.write, read: t.n.hello(name) }], w => { state.names[hero()] = { text: name, hand: w[0] }; save(); home(); });
    }
  };
  draw(); show(v); speak(t.n.ask, t.n.pick);
}

// Šatník: přejmenování, nebo informace, kdy se jméno odemkne
hooks.name = () => unlocked() ? `<button class="round" data-x="rename">${mine() ? t.n.rename : t.n.ask}</button>` : `<p>${t.n.locked}</p>`;
hooks.rename = naming;
