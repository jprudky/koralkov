// Výběr úloh. Čistá logika bez DOM, viz tests/.
export const ROUND = 5;
const same = (p, q) => p[0] === q[0] && p[1] === q[1];

export const mix = (list, rnd = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/**
 * Sestaví kolo: nejvýš dvě úlohy, které minule nešly, zbytek náhodně bez opakování.
 * U velkého oboru začínají první dvě nové úlohy v malých číslech.
 * sharp = kolik kol po sobě šlo bez pomoci: od 1 se přeskočí rozjezd, od 2 chodí jen těžší polovina úloh.
 */
export function makeRound(game, level, settings, retry = [], rnd = Math.random, sharp = 0) {
  const all = game.candidates(level, settings);
  const easy = sharp ? [] : game.candidates(level, { ...settings, max: Math.min(20, settings.max) });
  const hard = sharp > 1 ? all.slice().sort((p, q) => weight(p, game.id) - weight(q, game.id)).slice(Math.floor(all.length / 2)) : all;
  const out = retry.filter(r => all.some(c => same(c, r))).slice(0, 2);
  while (out.length < ROUND) {
    const src = out.length < 2 && easy.length ? easy : hard;
    let pool = src.filter(c => !out.some(o => same(o, c)));
    if (!pool.length) pool = all.filter(c => !same(c, out.at(-1)));
    if (!pool.length) pool = all;
    out.push(pool[Math.floor(rnd() * pool.length)]);
  }
  return out;
}
const weight = ([a, b], id) => id === 'mul' ? (a === 10 || b === 10 ? 0 : a * b) : id === 'sub' ? a : a + b;

/** První krok k řešení z hlavy. Napoví postup, ne výsledek: { p, m, r } = nejdřív p, vyjde m, zbývá r. */
export function firstStep(id, a, b) {
  if (id === 'mul') { const p = a > 5 ? 5 : a - 1; return { p, m: p * b, r: a - p }; }
  const plus = id === 'add', over = plus ? (a % 10 && a % 10 + b % 10 >= 10 ? 10 - a % 10 : 0) : a % 10 < b % 10 ? a % 10 : 0;
  const p = b > 10 ? (b % 10 ? b - b % 10 : 10) : over && over < b ? over : Math.ceil(b / 2);
  return { p, m: plus ? a + p : a - p, r: b - p };
}
