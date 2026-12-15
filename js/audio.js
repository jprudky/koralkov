// Tóny pro korálky a předčítání (hlas dodává iPad).
import { state } from './store.js';
import { readable, t } from './i18n/index.js';
let ac;
const scale = [0, 2, 4, 7, 9];
export function tone(step = 0, len = .16) {
  if (!state.settings.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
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
