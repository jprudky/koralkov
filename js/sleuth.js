// Najdi chybu: kamarád něco tvrdí a dítě posoudí, jestli to sedí. Chybu samo najde a opraví.
import { state, save, pre, earn } from './store.js';
import { t } from './i18n/index.js';
import { tone, fanfare, speak, hush } from './audio.js';
import { headSVG } from './dragon.js';
import { react, burst, calm } from './antics.js';
import { show, home } from './write.js';
import { take } from './book.js';
import { artSVG } from './tales/index.js';
import { games } from './games/index.js';
import { mix } from './tasks.js';
import { worked, row, beads, count, verdicts } from './doubt.js';
import { room, bravo } from './studio.js';

const EAR = '<svg viewBox="0 0 34 34"><path fill="currentColor" d="M4 13h6l8-7v22l-8-7H4z"/><path d="M23 12q4 5 0 10M27 8q7 9 0 18" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
const YES = '<svg viewBox="0 0 34 34"><path d="M6 18l8 8L28 9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LENS = '<svg viewBox="0 0 34 34"><circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" stroke-width="4.500"/><path d="M21 21l9 9" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
const TOTAL = 6;
const pair = (t, x, y) => t.groupFirst ? [y, x] : [x, y];      // pořadí násobení, jak ho píše zvolený jazyk

/** Tvrzení větou. Ve škole má věta vyměnitelné slovo, ve školce obrázek. */
function claim(ok) {
  if (pre()) {
    const [good, wrong, a, b, c] = t.z.little[take('little', t.z.little, 1)[0]];
    return { kind: 'tale', ok, text: ok ? good : wrong, truth: good, art: ok ? a : b, parts: [], bad: -1, right: a, options: mix([a, b, c]) };
  }
  if (ok) { const text = t.z.truths[take('truths', t.z.truths, 1)[0]]; return { kind: 'say', ok, text, parts: [text], bad: -1 }; }
  const [head, wrong, tail, right, other] = t.z.lies[take('lies', t.z.lies, 1)[0]];
  // Větu dítě uvidí po kouscích, aby muselo ukázat, který z nich neplatí.
  const words = s => { const w = s.trim().split(' ').filter(Boolean), n = Math.max(1, Math.round(w.length / 3)); return Array.from({ length: Math.ceil(w.length / n) }, (_, i) => w.slice(i * n, i * n + n).join(' ')); };
  const before = words(head), after = /\p{L}|\d/u.test(tail) ? words(tail) : [];
  return { kind: 'say', ok, text: head + wrong + tail, parts: [...before, wrong + (after.length ? '' : tail.trim()), ...after], bad: before.length, right, options: mix([right, other]), wrong };
}
function sums(ok) {
  const g = games[take('doubtgame', games, 1)[0]], all = g.candidates(g.id === 'mul' ? 3 : 2, { ...state.settings, max: Math.max(20, state.settings.max[g.id]) }).filter(([a, b]) => b > 2 && (g.id !== 'mul' || a > 2));
  return worked(g.id, ...all[Math.floor(Math.random() * all.length)], ok);
}

export function sleuth(after) {
  const little = pre(), makers = little ? [beads, count, claim] : [sums, row, claim];
  const plan = verdicts(TOTAL).map((ok, i) => [makers[i % 3], ok]);
  const v = room('sleuth', home, `<div class="steps" role="img"></div><div class="stake" role="img"></div><button class="round icon" data-x="listen" aria-label="${t.s.listen}">${EAR}</button>`, `
    <div class="talk"><div class="pal">${headSVG(state.worn)}</div><p class="bubble" aria-live="polite"></p></div><div class="claim"></div><div class="ask"></div><div class="btns"><button class="big" data-x="next" hidden>${t.next}</button></div>`);
  const $ = q => v.querySelector(q);
  let i = 0, it, phase = 'judge', stake = 2, slips = 0, gained = 0, busy = false;

  const op = t.sign;
  const line = ([x, o, y, r], k) => { const [p, q] = o === 'mul' ? pair(t, x, y) : [x, y]; return `<button data-i="${k}">${p} ${op[o]} ${q} = <b>${r}</b></button>`; };
  const body = () => ({
    worked: () => { const [p, q] = it.id === 'mul' ? pair(t, it.a, it.b) : [it.a, it.b]; return `<p class="sumup">${p} ${op[it.id]} ${q} = ${it.parts.at(-1)[3]}</p><div class="lines">${it.parts.map(line).join('')}</div>`; },
    row: () => `<div class="line">${it.parts.map((n, k) => `<button data-i="${k}"><b>${n}</b></button>`).join('')}</div>`,
    beads: () => `<div class="line pics">${it.parts.map((a, k) => `<button data-i="${k}" aria-label="${k + 1}">${artSVG(a)}</button>`).join('')}</div>`,
    count: () => `<div class="heap">${artSVG(it.art).repeat(it.n)}</div><p class="sumup">${it.said}</p>`,
    tale: () => `<div class="heap one">${artSVG(it.art)}</div><p class="words">${it.text}</p>`,
    say: () => `<div class="words">${it.parts.map((w, k) => `<button data-i="${k}">${w}</button>`).join(' ')}</div>`,
  })[it.kind]();
  const spoken = () => ({ count: () => t.z.count(it.said), tale: () => it.text, say: () => it.text, beads: () => t.z.beads, row: () => t.z.row, worked: () => t.z.worked })[it.kind]();
  const setStake = n => { stake = Math.max(0, n); $('.stake').innerHTML = [0, 1].map(j => `<span class="bead ${j < stake ? '' : 'todo'}"></span>`).join(''); $('.stake').setAttribute('aria-label', t.k.stake(stake)); };
  const steps = () => { $('.steps').innerHTML = plan.map((_, j) => `<span class="bead ${j < i ? '' : 'todo'}"></span>`).join(''); $('.steps').setAttribute('aria-label', t.stepAria(i + 1, plan.length)); };
  const say = (text, aloud = true) => { $('.bubble').textContent = text; if (aloud) speak(text); };
  const options = () => { $('.ask').innerHTML = `<div class="opts">${it.options.map((o, k) => `<button data-o="${k}" ${isNaN(o) && it.kind !== 'say' ? 'aria-label="' + (k + 1) + '"' : ''}>${it.kind === 'beads' || it.kind === 'tale' ? artSVG(o) : o}</button>`).join('')}</div>`; };
  const judge = () => { phase = 'judge'; v.dataset.phase = phase; $('.ask').innerHTML = `<div class="verdict"><button data-v="1">${YES}<span>${t.z.yes}</span></button><button data-v="0">${LENS}<span>${t.z.no}</span></button></div>`; };
  const next = () => {
    const [make, ok] = plan[i];
    it = make(ok); slips = 0; busy = false; steps(); setStake(2); $('[data-x=next]').hidden = true; $('.claim').innerHTML = body(); judge();
    // Ve škole čte dítě samo, ve školce se tvrzení říká nahlas.
    say(['tale', 'say'].includes(it.kind) ? t.z.think : spoken(), little && it.kind !== 'tale'); if (little && it.kind === 'tale') speak(it.text, t.z.think);
  };
  /** Omyl nic neprozradí, jen poradí, jak si to ověřit. */
  const miss = (node, text, n) => {
    slips++; setStake(n); tone(0, .2); say(text); busy = true; v.classList.add('pause');
    if (!calm()) node?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], 260);
    setTimeout(() => { if (v.isConnected) { busy = false; v.classList.remove('pause'); } }, 1300 + slips * 500);
  };
  const win = text => {
    phase = 'done'; v.dataset.phase = phase; earn(stake); gained += stake; save(); fanfare(); $('.ask').innerHTML = ''; $('[data-x=next]').hidden = false; say(text);
    const r = $('.claim').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 14); react($('.pal .dragon'), it.ok ? 'hop' : 'giggle');
  };
  const tip = () => t.z.tips[it.kind];
  const mend = () => {
    phase = 'mend'; v.dataset.phase = phase; options(); say(t.z.mend);
    v.querySelectorAll('.claim [data-i]').forEach(b => b.classList.toggle('bad', +b.dataset.i === it.bad));
  };
  v.addEventListener('click', e => {
    const b = e.target.closest('button'), d = b?.dataset;
    if (!b) return;
    if (d.x === 'listen') { if (!little && it.kind === 'say' && phase !== 'done' && stake > 1) setStake(1); speak(spoken()); return; }
    if (d.x === 'next') {
      hush();
      if (++i < plan.length) { next(); return; }
      bravo(t.z.done, gained, { after, again: () => sleuth(), note: t.z.explain }); return;
    }
    if (busy || phase === 'done') return;
    if (d.v) {
      const yes = d.v === '1';
      if (yes === it.ok) {
        if (it.ok) { win(t.z.sits); return; }
        if (it.kind === 'count' || it.kind === 'tale') { mend(); return; }
        phase = 'point'; v.dataset.phase = phase; $('.ask').innerHTML = ''; say(t.z.where);
      } else miss(b, tip(), it.ok ? 0 : 1);
    } else if (d.i && phase === 'point') {
      if (+d.i === it.bad) { tone(6, .2); mend(); } else miss(b, tip(), stake - 1);
    } else if (d.o && phase === 'mend') {
      const o = it.options[+d.o];
      if (o !== it.right) { miss(b, tip(), stake - 1); it.options = mix(it.options); setTimeout(() => { if (v.isConnected && phase === 'mend') options(); }, 300); return; }
      const bad = v.querySelector(`.claim [data-i="${it.bad}"]`);
      if (it.kind === 'beads') bad.innerHTML = artSVG(o);
      else if (it.kind === 'say') bad.textContent = bad.textContent.replace(it.wrong, () => o);
      else if (it.kind === 'count') $('.sumup').textContent = o;
      else if (it.kind === 'tale') { $('.heap').innerHTML = artSVG(o); $('.words').textContent = it.truth; }
      else bad.querySelector('b').textContent = o;
      if (it.kind === 'worked') { const s = $('.sumup'); if (it.bad < it.parts.length - 1) s.innerHTML = s.textContent.replace(/=.*/, '= ?'); else s.textContent = s.textContent.replace(/=.*/, '= ' + o); }
      bad?.classList.replace('bad', 'mended');
      win(it.kind === 'worked' && it.bad < it.parts.length - 1 ? t.z.chain : t.z.thanks);
    }
  });
  show(v); next();
}
