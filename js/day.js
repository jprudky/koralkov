// Den, týden, měsíc a rok v dračím pokladu. Čistá logika bez DOM, vždy podle místního času.
const two = n => String(n).padStart(2, '0');
export const dayKey = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
/** Pondělí týdne, do kterého den patří. */
export const monday = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
export const weekKey = d => dayKey(monday(d));

export const WEEK_GOAL = 100;    // zhruba čtyři výpravy ze sedmi dnů, vynechaný den nevadí
export const TILES = 30, PER_TILE = 10;
export const STEP = 5;           // korálky za jednu část výpravy
export const bonus = d => d.getDay() % 6 ? 10 : 20;   // o víkendu dvojnásobek
export const PARTS = ['math', 'write', 'extra'];

const days = (from, n) => Array.from({ length: n }, (_, i) => dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i)));
export const weekSum = (log, d) => days(monday(d), 7).reduce((n, k) => n + (log[k] || 0), 0);
export const lastWeek = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7);
const starts = (log, p) => Object.entries(log).reduce((n, [k, v]) => k.startsWith(p) ? n + v : n, 0);
export const monthSum = (log, y, m) => starts(log, `${y}-${two(m + 1)}-`);
export const yearSum = (log, y) => starts(log, `${y}-`);
/** Které dílky obrázku jsou odkryté. Pořadí je rozházené, ale vždy stejné. */
export const revealed = sum => new Set(Array.from({ length: Math.min(TILES, Math.floor(sum / PER_TILE)) }, (_, i) => i * 7 % TILES));

/** Překvapení podle dne v týdnu (0 = neděle). Kdo už čte, chodí do robotovy dílny a hledat chyby. */
export const surprise = (d, reader = false) => (reader ? ['sleuth', 'robot', 'mission', 'robot', 'riddle', 'sleuth', 'mission'] : ['riddle', 'mission', 'riddle', 'sleuth', 'riddle', 'joke', 'mission'])[d.getDay()];

/**
 * Početní část dne: každý druhý den to, co minule nešlo, jinak se střídají hry.
 * Úroveň je první nedokončená, potom se střídají.
 */
export function pickMath(state, d, ids) {
  const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const weak = Object.entries(state.retry).filter(([, q]) => q.length).sort((a, b) => b[1].length - a[1].length)[0]?.[0];
  if (weak && n % 2 === 0 && ids.includes(weak.slice(0, 3))) return { game: weak.slice(0, 3), level: +weak.slice(3) };
  const game = ids[n % ids.length], open = [1, 2, 3].find(l => !state.done[game + l]);
  return { game, level: open || 1 + Math.floor(n / ids.length) % 3 };
}
/** Dnešní záznam. S novým dnem začíná nová výprava. */
export function today(state, d, ids) {
  const date = dayKey(d);
  if (state.day?.date !== date) state.day = { date, done: [], math: pickMath(state, d, ids), secs: 0, rested: false };
  return state.day;
}
