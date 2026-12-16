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
/** Pět úloh. level roste s počtem odehraných kol, takže nejdřív přijdou krátká slova. */
export function round(kind, all, level, rnd = Math.random) {
  if (kind === 'sounds') {
    const group = w => all.filter(x => x !== w && x.sound === w.sound);
    return shuffle(all.filter(w => group(w).length), rnd).slice(0, 5).map(w => {
      const match = shuffle(group(w), rnd)[0], others = shuffle(all.filter(x => x.sound !== w.sound), rnd);
      const second = others.find(x => x.sound !== others[0].sound) || others[1];
      return { w, match, choices: shuffle([match, others[0], second], rnd) };
    });
  }
  if (kind === 'syll') {
    const clap = shuffle(easy(all, w => w.parts.length, 2 + level, 5), rnd), join = shuffle(easy(all.filter(w => w.parts.length > 1), w => w.parts.length, 2 + level, 3), rnd);
    return [0, 1, 2, 3, 4].map(i => i % 2 ? { w: join[i >> 1], mode: 'order' } : { w: clap.filter(x => x !== join[0] && x !== join[1])[i >> 1], mode: 'clap' });
  }
  const plain = all.filter(w => /^\p{L}+$/u.test(w.word));
  const pool = shuffle(easy(plain, w => letters(w.word).length, (kind === 'build' ? 3 : 4) + level, 6), rnd).slice(0, 5);
  if (kind === 'read') return pool.map(w => ({ w, match: w, choices: shuffle([w, ...shuffle(all.filter(x => x !== w), rnd).slice(0, 2)], rnd) }));
  // Pohyblivá abeceda: od třetí úrovně přibudou písmena navíc
  return pool.map(w => {
    const own = letters(w.word), rest = shuffle([...new Set(plain.flatMap(x => letters(x.word.toLowerCase())))].filter(c => !w.word.toLowerCase().includes(c)), rnd);
    return { w, tiles: shuffle([...own, ...rest.slice(0, level > 1 ? 2 : 0)], rnd) };
  });
}
/** Písmena k obtahování: ta, kterými opravdu začíná některé slovo s obrázkem. */
export function starters(all) {
  const seen = new Set(), out = [];
  for (const w of all) { const c = w.word[0].toLowerCase(); if (w.sound === c && !seen.has(c)) { seen.add(c); out.push({ c, w }); } }
  return out.sort((a, b) => isVowel(b.c) - isVowel(a.c));
}
