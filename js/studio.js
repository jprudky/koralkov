// Společné pro hudbu a výtvarku: odměna, závěrečná obrazovka a rozcestníky.
import { el, goldHTML } from './beads.js';
import { state, save, earn, clock } from './store.js';
import { dayKey } from './day.js';
import { t } from './i18n/index.js';
import { fanfare, speak, hush, fx } from './audio.js';
import { flyerSVG } from './dragon.js';
import { react } from './antics.js';
import { show, home, claim } from './write.js';
import { joke } from './book.js';

/** Plná odměna je za každou činnost jednou denně, pak už jen jeden korálek. Tvoření nemá být honba za korálky. */
export function gift(id, n) {
  const day = dayKey(clock());
  if (state.arts.day !== day) state.arts = { day, done: {} };
  const get = state.arts.done[id] ? 1 : n;
  state.arts.done[id] = 1; earn(get); claim(); save();
  return get;
}
/** Obrazovka na celou plochu s lištou nahoře. */
export function room(cls, back, tools, html) {
  const v = el('main', `studio ${cls}`, `<div class="top"><button class="round icon" data-x="back" aria-label="${t.y.more}"><svg viewBox="0 0 34 34"><path d="M27 17H8M16 8l-9 9 9 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${tools}</div>${html}`);
  v.addEventListener('click', e => { if (e.target.closest('[data-x=back]')) { hush(); v.dispatchEvent(new Event('leave')); back(); } });
  return v;
}
/** after: pokračování denní výpravy, more: rozcestník sekce, again: totéž znovu, art: HTML obrázku místo draka. */
export function bravo(title, n, { more, again, art, note, after }) {
  const v = el('main', 'finish', `<h2>${title}</h2>${art || `<div class="cheer">${flyerSVG(state.worn)}</div>`}${note ? `<p class="note">${note}</p>` : ''}<div class="prize">${n ? goldHTML(n) : ''}</div>
    <div class="btns">${after ? `<button class="big" data-x="after">${t.next}</button>` : `${more ? `<button class="big" data-x="more">${t.y.more}</button>` : `<button class="big" data-x="joke">${t.s.prize}</button>`}<button class="round tall" data-x="again">${t.again}</button>${more ? `<button class="round tall" data-x="joke">${t.s.prize}</button>` : ''}<button class="round tall" data-x="home">${t.home}</button>`}</div>`);
  v.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x, d = e.target.closest('.dragon');
    if (d) react(d);
    if (x) { hush(); ({ after, more, again, joke: () => joke(), home })[x](); }
  };
  show(v); fanfare(); speak(title, ...(note ? [note] : []));
  const d = v.querySelector('.cheer .dragon');
  if (d) setTimeout(() => { if (d.isConnected) react(d, 'spin'); }, 400); else fx('hop');
  return v;
}
