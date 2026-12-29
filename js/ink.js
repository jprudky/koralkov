// Kreslení prstem nebo tužkou: zachycení tahů, korálková stopa, papír na číslice.
import { el } from './beads.js';
import { state } from './store.js';
import { recognize, compact } from './digits.js';

const PX_PER_M = 6417;   // 163 bodů na palec (iPad mini)
const COLORS = ['#e2382f', '#2faa4c', '#ff9cc0', '#ffe04a', '#8fd0f5', '#9b63c9', '#ffffff', '#f2a900'];
const sprites = {};
function sprite(color, r) {
  return sprites[color + r] ||= (() => {
    const c = document.createElement('canvas'), k = 2, g = c.getContext('2d');
    c.width = c.height = r * 2 * k;
    g.scale(k, k);
    g.beginPath(); g.arc(r, r, r - .6, 0, 7); g.fillStyle = color; g.fill();
    g.strokeStyle = '#2a1b4a66'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.arc(r * .66, r * .6, r * .22, 0, 7); g.fillStyle = '#ffffffd9'; g.fill();
    return c;
  })();
}
/** Korálek zvolené barvy. */
export function stamp(g, color, x, y, r) { g.drawImage(sprite(color, r), x - r, y - r, r * 2, r * 2); }
export function bead(g, x, y, i, r) { g.drawImage(sprite(COLORS[((i % 8) + 8) % 8], r), x - r, y - r, r * 2, r * 2); }

/** Plátno v rozlišení displeje. */
export function surface(canvas) {
  const k = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * k; canvas.height = h * k;
  const g = canvas.getContext('2d');
  g.scale(k, k);
  return { g, w, h };
}

let pen = false;   // jakmile se objeví tužka, dlaň a prsty už nekreslí
/**
 * Hlásí tahy: start(x, y), move(x, y, délka) pro každý bod (jen kreslit na plátno), frame() jednou za svazek bodů, end(body).
 * Tužka posílá až 240 bodů za vteřinu, proto se poloha plátna měří jen na začátku tahu.
 * Nakreslenou délku připisuje do naletěných metrů. */
export function track(canvas, { start, move, frame, end }) {
  let id = null, pts = [], r;
  const at = e => [e.clientX - r.left, e.clientY - r.top];
  canvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') pen = true;
    if (pen && e.pointerType === 'touch') return;
    if (id !== null) { if (e.pointerType !== 'pen') return; stop({ pointerId: id }); }   // tužka má přednost před dlaní, která se dotkla dřív
    id = e.pointerId; r = canvas.getBoundingClientRect();
    canvas.parentNode.classList.add('drawing');
    try { canvas.setPointerCapture(id); } catch { /* syntetická událost */ }
    pts = [at(e)];
    start?.(...pts[0]);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const list = e.getCoalescedEvents?.() || [];
    for (const q of list.length ? list : [e]) {
      const p = at(q), o = pts.at(-1), d = Math.hypot(p[0] - o[0], p[1] - o[1]);
      if (d < 1.5) continue;
      pts.push(p); state.fly += d / PX_PER_M;
      move?.(p[0], p[1], d);
    }
    frame?.();
  });
  const stop = e => { if (e.pointerId !== id) return; id = null; canvas.parentNode.classList.remove('drawing'); end?.(pts); };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('lostpointercapture', stop);       // ztracené zvednutí nesmí kreslení zablokovat
}

/** Papír s okénky na číslice (stovky, desítky, jednotky). */
export function paper(box, count, onChange) {
  const places = ['units', 'tens', 'hundreds'].slice(0, count).reverse();
  box.replaceChildren();
  const cells = places.map(name => {
    const cell = el('div', 'cell', '<canvas></canvas><b></b>'), canvas = cell.firstChild;
    cell.style.setProperty('--line', `var(--${name})`);
    box.append(cell);
    const c = { strokes: [], digit: '', timer: 0, g: null };
    const read = () => {
      clearTimeout(c.timer); c.timer = 0;
      const own = Object.entries(state.hand).flatMap(([d, all]) => all.map(s => [+d, s]));
      const r = recognize(c.strokes, own);
      c.digit = r ? String(r.digit) : '';
      cell.lastChild.textContent = c.digit;
      onChange(cells.map(x => x.digit).join(''));
    };
    const clear = () => {
      clearTimeout(c.timer);
      Object.assign(c, { strokes: [], digit: '', timer: 0 });
      cell.lastChild.textContent = '';
      c.g?.clearRect(0, 0, 999, 999);
    };
    const prepare = () => { c.g = surface(canvas).g; Object.assign(c.g, { lineWidth: 8, lineCap: 'round', lineJoin: 'round', strokeStyle: '#2a1b4a' }); };
    let last;
    track(canvas, {
      start: (x, y) => { clearTimeout(c.timer); if (!c.g) prepare(); last = [x, y]; },
      move: (x, y) => { c.g.beginPath(); c.g.moveTo(...last); c.g.lineTo(x, y); c.g.stroke(); last = [x, y]; },
      end: pts => { if (pts.length > 1) { c.strokes.push(pts); c.timer = setTimeout(read, 550); } },
    });
    return Object.assign(c, { read, clear, reset: () => { clear(); c.g = null; } });
  });
  return {
    clear: () => cells.forEach(c => c.clear()),
    reset: () => cells.forEach(c => c.reset()),
    flush: () => cells.forEach(c => c.timer && c.read()),
    /** Správně přečtené číslice si hra uloží jako vzor rukopisu dítěte (nejvýš 3 na číslici). */
    learn: () => cells.forEach(c => { if (c.digit) state.hand[c.digit] = [...(state.hand[c.digit] || []), compact(c.strokes)].slice(-3); }),
  };
}
