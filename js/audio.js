// Tóny pro korálky a české předčítání (hlas dodává iPad).
import { state } from './store.js';
let ac;
const scale = [0, 2, 4, 7, 9];
export function tone(step = 0, len = .16) {
  if (!state.settings.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const s = Math.max(0, Math.min(step, 19)), o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle';
    o.frequency.value = 330 * 2 ** ((scale[s % 5] + 12 * Math.floor(s / 5)) / 12);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.22, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + len + .12);
    o.connect(g).connect(ac.destination);
    o.start(t); o.stop(t + len + .15);
  } catch { /* bez zvuku se dá hrát dál */ }
}
export const fanfare = () => [0, 2, 4, 5].forEach((s, i) => setTimeout(() => tone(s + 3, .22), i * 110));

export function speak(text) {
  if (!state.settings.sound || !('speechSynthesis' in window)) return;
  try {
    const voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').toLowerCase().startsWith('cs'));
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'cs-CZ'; u.rate = .92;
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  } catch { /* bez hlasu se dá hrát dál */ }
}
export const hush = () => { try { speechSynthesis.cancel(); } catch { /* nic */ } };
