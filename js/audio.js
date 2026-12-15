// Tóny pro korálky a předčítání (hlas dodává iPad).
import { state } from './store.js';
import { readable, t } from './i18n/index.js';
let ac;
function open() {
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state !== 'running') ac.resume();
  return ac;
}
const scale = [0, 2, 4, 7, 9];
export function tone(step = 0, len = .16) {
  if (!state.settings.sound) return;
  try {
    open();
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
  try { open(); FX[name](); } catch { /* bez zvuku se dá hrát dál */ }
}

const GAP = 900;       // pauza mezi příkladem a pokynem
let turn = 0, timer;

/** Přečte text, nebo postupně několik textů s pauzou mezi nimi. Nové čtení přeruší předchozí. */
export function speak(...texts) {
  hush();
  if (!state.settings.sound || !('speechSynthesis' in window)) return;
  const mine = turn;
  const next = i => {
    if (mine !== turn || i >= texts.length) return;
    try {
      const all = speechSynthesis.getVoices(), code = v => v.lang.replace('_', '-');
      const voice = all.find(v => code(v) === t.locale) || all.find(v => code(v).startsWith(t.locale.slice(0, 2)));
      if (all.length && !voice) return;   // cizí hlas by příklad jen zkomolil
      const u = new SpeechSynthesisUtterance(readable(texts[i]));
      u.lang = t.locale; u.rate = .92;
      if (voice) u.voice = voice;
      u.onend = () => { if (mine === turn) timer = setTimeout(next, GAP, i + 1); };
      speak.now = u;   // Safari by jinak mohlo událost onend zahodit
      speechSynthesis.speak(u);
    } catch { /* bez hlasu se dá hrát dál */ }
  };
  next(0);
}
export function hush() {
  turn++; clearTimeout(timer);
  try { speechSynthesis.cancel(); } catch { /* nic */ }
}
