// Výběr úloh. Čistá logika bez DOM, viz tests/.
export const ROUND = 5;
const same = (p, q) => p[0] === q[0] && p[1] === q[1];

/**
 * Sestaví kolo: nejvýš dvě úlohy, které minule nešly, zbytek náhodně bez opakování.
 * U velkého oboru začínají první dvě nové úlohy v malých číslech.
 */
export function makeRound(game, level, settings, retry = [], rnd = Math.random) {
  const all = game.candidates(level, settings);
  const easy = game.candidates(level, { ...settings, max: Math.min(20, settings.max) });
  const out = retry.filter(r => all.some(c => same(c, r))).slice(0, 2);
  while (out.length < ROUND) {
    const src = out.length < 2 && easy.length ? easy : all;
    let pool = src.filter(c => !out.some(o => same(o, c)));
    if (!pool.length) pool = all.filter(c => !same(c, out.at(-1)));
    if (!pool.length) pool = all;
    out.push(pool[Math.floor(rnd() * pool.length)]);
  }
  return out;
}
