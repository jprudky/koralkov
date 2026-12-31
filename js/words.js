// Výběr slov pro předškoláky. Čistá logika bez DOM.
/** 'slun-ce|s' → { word, parts, sound } */
export function parse(pics) {
  return Object.entries(pics).map(([id, s]) => {
    const [text, sound] = s.split('|'), parts = text.split('-'), word = parts.join('');
    return { id, word, parts, sound: sound || word[0].toLowerCase() };
  });
}
export const letters = w => [...w];
const VOWELS = 'aáeéěiíoóuúůyýäöüаеєиіїоуюя';
export const isVowel = c => VOWELS.includes(c.toLowerCase());
export const shuffle = (a, rnd = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const easy = (all, size, limit, need) => {
  for (let l = limit; ; l++) { const out = all.filter(w => size(w) <= l); if (out.length >= need || l > 30) return out; }
};
/** Zamíchá slova tak, aby napřed šla ta, která tu dlouho nebyla. seen = id slov od nejstaršího po poslední. */
export const rested = (list, seen, rnd) => shuffle(list, rnd).sort((a, b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id));

/** Obrázky na výběr. Od první vyšší úrovně jsou čtyři a u čtení jeden špatný začíná stejně, takže nestačí první písmeno. */
export function options(kind, it, all, level, rnd = Math.random) {
  const n = level ? 3 : 2, out = [];
  if (kind === 'sounds') {
    for (const x of shuffle(all.filter(x => x.sound !== it.w.sound), rnd)) if (out.length < n && !out.some(y => y.sound === x.sound)) out.push(x);
  } else {
    const rest = shuffle(all.filter(x => x !== it.w && x.word !== it.w.word), rnd), near = level > 0 && rest.find(x => x.word[0].toLowerCase() === it.w.word[0].toLowerCase());
    if (near) out.push(near);
    out.push(...rest.filter(x => x !== near).slice(0, n - out.length));
  }
  return shuffle([it.match, ...out], rnd);
}
/** Pět úloh. level roste s počtem odehraných kol, takže nejdřív přijdou krátká slova. */
export function round(kind, all, level, rnd = Math.random, seen = []) {
  const pick = list => rested(list, seen, rnd);
  if (kind === 'sounds') {
    const group = w => all.filter(x => x !== w && x.sound === w.sound), used = new Set();
    const ready = pick(all.filter(w => group(w).length)), out = [];
    for (const strict of [true, false]) for (const w of ready) {          // napřed pět různých hlásek
      if (out.length === 5 || used.has(w.id) || strict && used.has(w.sound)) continue;
      const match = pick(group(w).filter(x => !used.has(x.id)))[0];
      if (!match) continue;
      for (const x of [w.id, match.id, w.sound]) used.add(x);
      out.push({ w, match });
    }
    return out.map(it => ({ ...it, choices: options(kind, it, all, level, rnd) }));
  }
  if (kind === 'syll') {
    const join = pick(easy(all.filter(w => w.parts.length > 1), w => w.parts.length, 2 + level, 3)).slice(0, 2);
    // Vyťukávají se slova různé délky, aby nestačilo ťuknout pokaždé dvakrát.
    const pool = pick(easy(all, w => w.parts.length, 2 + level, 6)).filter(w => !join.includes(w)), clap = [], sizes = new Set();
    for (const strict of [true, false]) for (const w of pool) if (clap.length < 3 && !clap.includes(w) && !(strict && sizes.has(w.parts.length))) { clap.push(w); sizes.add(w.parts.length); }
    const claps = shuffle(clap, rnd);
    return [0, 1, 2, 3, 4].map(i => {
      if (!(i % 2)) return { w: claps[i >> 1], mode: 'clap' };
      const w = join[i >> 1], extra = shuffle(all.flatMap(x => x.parts), rnd).find(p => !w.parts.some(q => q.toLowerCase() === p.toLowerCase()));
      return { w, mode: 'order', tiles: shuffle([...w.parts, extra], rnd) };      // jedna slabika do slova nepatří
    });
  }
  const plain = all.filter(w => /^\p{L}+$/u.test(w.word));
  const pool = pick(easy(plain, w => letters(w.word).length, (kind === 'build' ? 3 : 4) + level, 10)).slice(0, 5);
  if (kind === 'read') return pool.map(w => ({ w, match: w, choices: options(kind, { w, match: w }, all, level, rnd) }));
  // Pohyblivá abeceda: písmena navíc jsou v ní hned od začátku, jen jich přibývá
  return pool.map(w => {
    const own = letters(w.word), rest = shuffle([...new Set(plain.flatMap(x => letters(x.word.toLowerCase())))].filter(c => !w.word.toLowerCase().includes(c)), rnd);
    return { w, tiles: shuffle([...own, ...rest.slice(0, level > 1 ? 2 : 1)], rnd) };
  });
}
/** Kolik dílků od začátku slova už sedí. */
export const fits = (want, got) => { let n = 0; while (n < want.length && want[n] === got[n]) n++; return n; };
/** Písmena k obtahování: ta, kterými opravdu začíná některé slovo s obrázkem. */
export function starters(all) {
  const seen = new Set(), out = [];
  for (const w of all) { const c = w.word[0].toLowerCase(); if (w.sound === c && !seen.has(c)) { seen.add(c); out.push({ c, w }); } }
  return out.sort((a, b) => isVowel(b.c) - isVowel(a.c));
}
