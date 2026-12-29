// Stavební prvky korálkového materiálu.
export const el = (tag, cls = '', html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  return e;
};

export const barHTML = (n, cls = '') =>
  `<span class="bar ${cls}" style="--c:var(--c${n})">${'<span class="bead"></span>'.repeat(n)}</span>`;

/** Číslo jako zlatý materiál: stovkové čtverce, desítkové tyčinky, jednotky. */
export const goldHTML = n => {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), u = n % 10;
  return `<span class="square">${barHTML(10, 'v').repeat(10)}</span>`.repeat(h) +
    (t ? `<span class="stack">${barHTML(10).repeat(t)}</span>` : '') + (u ? barHTML(u).replace(`--c${u}`, '--c10') : '');
};

/** Číslo s číslicemi v barvách řádů (jednotky zelené, desítky modré, stovky červené). */
export const digitsHTML = n => {
  const s = String(n);
  return [...s].map((d, i) => `<span class="${'uth'[s.length - 1 - i]}">${d}</span>`).join('');
};

/** Drží velikost korálku tak, aby se na podložku vešlo cols × rows korálků. taken = výška (px), kterou zabírá něco jiného. */
export function fit(box, cols, rows, taken = () => 0) {
  const apply = () => {
    const c = typeof cols === 'function' ? cols(box) : cols;
    const r = typeof rows === 'function' ? rows(box) : rows;
    const b = Math.min((box.clientWidth - 24) / c, (box.clientHeight - 24 - taken()) / r, 48);
    box.style.setProperty('--b', Math.max(7, b).toFixed(1) + 'px');
  };
  apply(); box.refit = apply;
  const ro = new ResizeObserver(apply);
  ro.observe(box);
  return () => ro.disconnect();
}

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Překreslí podložku a korálky s klíčem data-k nechá plynule přejet na nové místo. */
export function flip(root, redraw, origin = {}) {
  const old = {};
  root.querySelectorAll('[data-k]').forEach(e => { old[e.dataset.k] = e.getBoundingClientRect(); });
  redraw();
  if (calm()) return;
  root.querySelectorAll('[data-k]').forEach(e => {
    const k = e.dataset.k, from = old[k] || old[origin[k]], to = e.getBoundingClientRect();
    if (!from) { e.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 300 }); return; }
    const dx = from.left - to.left, dy = from.top - to.top;
    if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' });
  });
}

/** Korálek nebo tyčinka odletí do cíle (dračí tlamy). */
export function flyTo(node, target) {
  if (!node || calm()) return;
  const a = node.getBoundingClientRect(), t = target.getBoundingClientRect();
  const c = node.cloneNode(true);
  c.removeAttribute('data-k');
  c.style.cssText += `;position:fixed;left:${a.left}px;top:${a.top}px;margin:0;z-index:9;pointer-events:none;--b:${getComputedStyle(node).getPropertyValue('--b')}`;
  document.body.append(c);
  const dx = t.left + t.width * .25 - a.left, dy = t.top + t.height * .62 - a.top;
  c.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(.25)` }], { duration: 380, easing: 'ease-in' }).finished.then(() => c.remove(), () => c.remove());
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
