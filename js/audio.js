// Tóny pro korálky a předčítání (hlas dodává iPad).
import { state } from './store.js';
import { readable, t } from './i18n/index.js';
const Context = window.AudioContext || window.webkitAudioContext;
let ac, stale = false, clock = 0, clockAt = 0, asked = 0, built = 0;

// iPhone a iPad jinak ztlumí hru v tichém režimu (Safari 16.4+). Vypíná se tlačítkem ve hře.
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* starší systém */ }

function open() {
  if (!ac || ac.state === 'closed') { ac = new Context(); built = asked = Date.now(); clockAt = 0; ac.resume()?.catch?.(() => {}); }
  else if (ac.state !== 'running' && Date.now() - asked > 1000) { asked = Date.now(); ac.resume()?.catch?.(() => {}); }
  return ac;
}
/** Zvuk teď může hrát, nebo se k tomu právě probouzí. Do uspaného se nic neskládá, jinak by se pak spustilo naráz. */
const awake = () => open().state === 'running' || Date.now() - asked < 700;
/**
 * iOS zvukový systém po přerušení (předčítání, jiná aplikace, zamčení) často uspí, nebo hlásí „running“ a mlčí.
 * Nejdřív se jen probudí. Nový se zakládá, až když probuzení nepomůže, a jen při ťuknutí na tlačítko:
 * na iPhonu a iPadu to na chvíli zastaví celou hru, takže nikdy ne při kreslení.
 */
function wake(drawing) {
  if (!state.settings.sound || !Context) return;
  try {
    if (drawing) { if (ac && ac.state !== 'running') open(); return; }
    const now = Date.now();
    if (ac && now - built > 5000) {
      const frozen = ac.state === 'running' && clockAt && now - clockAt > 400 && ac.currentTime === clock;
      if (stale || frozen) { const old = ac; ac = null; old.close?.()?.catch?.(() => {}); }
    }
    stale = false;
    const fresh = !ac || ac.state !== 'running';
    open();
    clock = ac.currentTime; clockAt = now;
    if (fresh) {
      const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start();
      setTimeout(() => { if (ac && ac.state !== 'running') stale = true; }, 1200);
    }
  } catch { /* bez zvuku se dá hrát dál */ }
  unlockSpeech();
}
let lastWake = 0;
for (const e of ['pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(e, ev => {
    if (Date.now() - lastWake < 250 && ac?.state === 'running') return;
    lastWake = Date.now(); wake(ev.target?.tagName === 'CANVAS');
  }, { capture: true, passive: true });
const back = () => {
  if (document.visibilityState !== 'visible') return;
  stale = true;
  try { ac?.resume()?.catch?.(() => {}); speechSynthesis.cancel(); speechSynthesis.resume(); } catch { /* nic */ }
};
document.addEventListener('visibilitychange', back);
addEventListener('pageshow', e => { if (e.persisted) back(); });

const scale = [0, 2, 4, 7, 9];
export function tone(step = 0, len = .16) {
  if (!state.settings.sound) return;
  try {
    if (!awake()) return;
    const s = Math.max(0, Math.min(step, 19)), o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime;
    o.type = 'triangle';
    o.frequency.value = 330 * 2 ** ((scale[s % 5] + 12 * Math.floor(s / 5)) / 12);
    g.gain.setValueAtTime(.0001, now);
    g.gain.exponentialRampToValueAtTime(.22, now + .012);
    g.gain.exponentialRampToValueAtTime(.0001, now + len + .12);
    o.connect(g).connect(ac.destination);
    o.start(now); o.stop(now + len + .15);
  } catch { /* bez zvuku se dá hrát dál */ }
}
export const fanfare = () => [0, 2, 4, 5].forEach((s, i) => setTimeout(() => tone(s + 3, .22), i * 110));

/* ---------- Dračí zvuky: všechny vznikají až v zařízení ---------- */
function slide(type, from, to, at, len, vol = .2) {
  const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(from, now);
  o.frequency.exponentialRampToValueAtTime(to, now + len);
  g.gain.setValueAtTime(.0001, now);
  g.gain.exponentialRampToValueAtTime(vol, now + .015);
  g.gain.exponentialRampToValueAtTime(.0001, now + len);
  o.connect(g).connect(ac.destination);
  o.start(now); o.stop(now + len + .03);
}
function hiss(from, to, at, len, vol = .25) {
  const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), now = ac.currentTime + at;
  src.buffer = b; f.type = 'bandpass'; f.Q.value = .8; g.gain.value = vol;
  f.frequency.setValueAtTime(from, now);
  f.frequency.exponentialRampToValueAtTime(to, now + len);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(now);
}
const FX = {
  sneeze: () => { slide('sine', 330, 520, 0, .22, .14); slide('sine', 380, 640, .3, .24, .16); hiss(3200, 700, .62, .34, .5); slide('square', 420, 130, .62, .16, .08); },
  burp: () => { slide('sawtooth', 130, 62, 0, .5, .13); slide('square', 66, 48, .06, .42, .07); },
  giggle: () => { for (let i = 0; i < 6; i++) slide('triangle', 760 - i * 35, 560 - i * 30, i * .1, .085, .17); },
  hop: () => { slide('sine', 180, 720, 0, .2, .2); slide('sine', 620, 260, .24, .18, .14); },
  spin: () => { hiss(400, 2600, 0, .5, .22); slide('sine', 300, 1100, 0, .5, .08); },
  pop: () => { hiss(1500, 240, 0, .3, .4); slide('sine', 210, 70, 0, .22, .22); },
  whoosh: () => hiss(260, 1500, 0, .45, .16),
};
export function fx(name) {
  if (!state.settings.sound) return;
  try { if (awake()) FX[name](); } catch { /* bez zvuku se dá hrát dál */ }
}

/* ---------- Nástroje ---------- */
let noise;
const grit = () => { if (noise?.sampleRate !== ac.sampleRate) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noise; };
const C_MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
/** Čas zvukového systému, nebo null, když nehraje. */
export const beat = () => { try { return state.settings.sound && awake() ? ac.currentTime : null; } catch { return null; } };
/** Zvonek 0–7 (c až c). at = čas podle beat(). */
export function bell(i, at) {
  const now = beat();
  if (now === null) return;
  const f = 523.25 * 2 ** (C_MAJOR[i] / 12), t0 = at ?? now;
  for (const [k, vol, len] of [[1, .26, 1.1], [2.01, .07, .5], [3.9, .035, .22]]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f * k;
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + len + .02);
  }
}
export function drum(kind, at) {
  const now = beat();
  if (now === null) return;
  const t0 = at ?? now, g = ac.createGain(); g.connect(ac.destination);
  if (kind === 'drum') {
    const o = ac.createOscillator(); o.frequency.setValueAtTime(170, t0); o.frequency.exponentialRampToValueAtTime(58, t0 + .16);
    g.gain.setValueAtTime(.5, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .3); o.connect(g); o.start(t0); o.stop(t0 + .32);
  } else {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = grit(); f.type = 'highpass'; f.frequency.value = 5200;
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.2, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .1); s.connect(f).connect(g); s.start(t0, 0, .14);
  }
}

/* ---------- Předčítání ---------- */
const GAP = 900;       // pauza mezi příkladem a pokynem
const synth = window.speechSynthesis;
const NOVELTY = /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;   // robotické hlasy až jako poslední
let turn = 0, timer, unlocked = false;

/** Hlas pro zvolený jazyk, nebo undefined. Safari nevypisuje všechny hlasy, které v zařízení jsou. */
let voiceFor = '', voice0;
export function findVoice() {
  if (voice0 && voiceFor === t.locale) return voice0;
  voiceFor = t.locale;
  const code = v => v.lang.replace('_', '-'), mine = (synth?.getVoices() || []).filter(v => code(v).slice(0, 2) === t.locale.slice(0, 2));
  return voice0 = mine.sort((a, b) => NOVELTY.test(a.name) - NOVELTY.test(b.name) || (code(b) === t.locale) - (code(a) === t.locale))[0];
}
synth?.addEventListener?.('voiceschanged', () => { voice0 = undefined; });
/** Safari dovolí mluvit, až když poprvé promluví při doteku. Stačí neslyšná mezera. */
function unlockSpeech() {
  if (unlocked || !synth) return;
  unlocked = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = t.locale; synth.speak(u); } catch { /* nic */ }
}

/** Řekne jeden text. done(true) = dořečeno, done(false) = zařízení vůbec nezačalo mluvit. */
function utter(text, mine, done, attempt = 0) {
  if (mine !== turn) return;
  let seen = false, over = false, idle = 0;
  const end = ok => { if (over || mine !== turn) return; over = true; clearInterval(timer); done(ok); };
  try {
    const u = new SpeechSynthesisUtterance(readable(text)), voice = findVoice();
    u.lang = t.locale; u.rate = .92;
    // Když hlas v seznamu není, stačí jazyk: systém často najde vlastní. Druhý pokus je vždy jen s jazykem.
    if (voice && !attempt) u.voice = voice;
    u.onstart = () => { seen = true; };
    u.onend = () => { if (seen) end(true); };
    utter.now = u;         // Safari by jinak mohlo událost onend zahodit
    if (synth.paused) synth.resume();
    synth.speak(u);
  } catch { end(false); return; }
  const from = Date.now();
  clearInterval(timer);
  timer = setInterval(() => {
    if (mine !== turn) { clearInterval(timer); return; }
    if (synth.speaking) { seen = true; idle = 0; return; }
    if (seen) { if (++idle > 1) end(true); return; }          // onend na iOS někdy nepřijde
    if (Date.now() - from < 1500) return;
    clearInterval(timer); over = true;
    if (attempt) { done(false); return; }
    synth.cancel(); synth.resume();
    setTimeout(() => utter(text, mine, done, 1), 200);
  }, 200);
}
/** Přečte text, nebo postupně několik textů s pauzou mezi nimi. Nové čtení přeruší předchozí. */
export function speak(...texts) { return say(texts); }
/** Přečte texty a zavolá done(true), až dořekne; done(false), když zařízení nemluví. */
export const tell = (texts, done) => say(texts, done);
function say(texts, done = () => {}) {
  const busy = hush();
  if (!state.settings.sound || !synth) { done(false); return; }
  const mine = turn;
  const next = i => {
    if (mine !== turn) return;
    if (i >= texts.length) { done(true); return; }
    utter(texts[i], mine, ok => { if (!ok) { done(false); return; } timer = setTimeout(next, i + 1 < texts.length ? GAP : 0, i + 1); });
  };
  // Safari zahodí řeč zadanou hned po cancel(), proto krátká prodleva.
  if (busy) timer = setTimeout(next, 120, 0); else next(0);
}
export function hush() {
  turn++; clearTimeout(timer); clearInterval(timer);
  try { if (synth && (synth.speaking || synth.pending)) { synth.cancel(); return true; } } catch { /* nic */ }
  return false;
}
/** Zkouška čtení pro rodiče: vrátí true, když zařízení opravdu začalo mluvit. */
export const trySpeech = text => new Promise(r => say([text], r));
/** Zkouška zvuku: běží zvukový systém? */
export const trySound = () => new Promise(r => { wake(); fanfare(); const c = ac?.currentTime; setTimeout(() => r(!!ac && ac.state === 'running' && ac.currentTime > c), 700); });
