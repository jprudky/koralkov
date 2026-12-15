import cs from './cs.js';
import en from './en.js';
import es from './es.js';
import de from './de.js';
import uk from './uk.js';
export const tales = { cs, en, es, de, uk };
/** Rozdělí větu na [před, slovo, za]. */
export const split = s => { const [a, b] = s.split('{'), [word, c] = b.split('}'); return [a, word, c]; };
/** Obrázek, obloha a dračí kousek ke každé stránce. Pořadí odpovídá příběhům. */
export const SCENES = [
  { id: 'cold', cover: 'cup', pages: [['cloud', 'day', 'sneeze'], ['tree', 'day', 'sneeze'], ['cup', 'day', 'burp'], ['moon', 'night', 'giggle'], ['sun', 'day', 'hop']] },
  { id: 'snow', cover: 'snowman', pages: [['flakes', 'night', 'hop'], ['snowman', 'day', 'spin'], ['pot', 'day', 'giggle'], ['fire', 'day', 'sneeze'], ['puddle', 'day', 'burp']] },
  { id: 'moon', cover: 'moon', pages: [['moon', 'night', 'hop'], ['cloud', 'night', 'spin'], ['star', 'night', 'giggle'], ['cake', 'night', 'burp'], ['house', 'night', 'hop']] },
  { id: 'friend', cover: 'fish', pages: [['boat', 'day', 'hop'], ['sea', 'day', 'spin'], ['fish', 'day', 'giggle'], ['ball', 'day', 'hop'], ['sunset', 'dusk', 'giggle']] },
];
const snowman = top => `<circle cx="60" cy="88" r="30" fill="#fff"/><circle cx="60" cy="44" r="21" fill="#fff"/><circle cx="53" cy="40" r="3" fill="#2a1b4a"/><circle cx="67" cy="40" r="3" fill="#2a1b4a"/><path d="M60 45l20 5-20 4z" fill="#ff9c3a"/><circle cx="60" cy="80" r="3" fill="#2a1b4a"/><circle cx="60" cy="94" r="3" fill="#2a1b4a"/>${top}`;
const STAR = 'M60 10l14 33 36 3-27 24 8 35-31-19-31 19 8-35-27-24 36-3z';
const WAVES = '<path d="M0 78q15-16 30 0t30 0 30 0 30 0v42H0z" fill="#2477c4"/><path d="M0 94q15-14 30 0t30 0 30 0 30 0v26H0z" fill="#1a5fa6"/>';
const ART = {
  cloud: '<g fill="#fff"><circle cx="38" cy="66" r="23"/><circle cx="66" cy="52" r="29"/><circle cx="92" cy="70" r="20"/><rect x="28" y="66" width="74" height="24" rx="12"/></g>',
  tree: '<rect x="51" y="66" width="18" height="52" rx="5" fill="#8a5a35"/><g fill="#2f9a50"><circle cx="60" cy="36" r="30"/><circle cx="34" cy="58" r="23"/><circle cx="86" cy="58" r="23"/></g><circle cx="46" cy="50" r="6" fill="#e2382f"/><circle cx="78" cy="40" r="6" fill="#e2382f"/><circle cx="70" cy="66" r="6" fill="#e2382f"/>',
  cup: '<path d="M90 58c26-6 26 34-4 32" fill="none" stroke="#e2382f" stroke-width="9"/><path d="M22 46h72l-7 56a10 10 0 01-10 9H39a10 10 0 01-10-9z" fill="#e2382f"/><ellipse cx="58" cy="46" rx="36" ry="8" fill="#8a5a35"/><path d="M44 30q-8-10 0-20M62 30q-8-10 0-20M78 30q-8-10 0-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  moon: '<circle cx="60" cy="60" r="46" fill="#ffe27a"/><circle cx="44" cy="46" r="9" fill="#f2c94c"/><circle cx="76" cy="66" r="12" fill="#f2c94c"/><circle cx="50" cy="82" r="7" fill="#f2c94c"/>',
  sun: '<g stroke="#ffc629" stroke-width="8" stroke-linecap="round"><path d="M60 4v14M60 102v14M4 60h14M102 60h14M20 20l10 10M90 90l10 10M100 20L90 30M30 90l-10 10"/></g><circle cx="60" cy="60" r="32" fill="#ffc629"/><circle cx="50" cy="56" r="4" fill="#2a1b4a"/><circle cx="70" cy="56" r="4" fill="#2a1b4a"/><path d="M48 68q12 12 24 0" fill="none" stroke="#2a1b4a" stroke-width="4" stroke-linecap="round"/>',
  flakes: `<g stroke="#fff" stroke-width="5" stroke-linecap="round">${[[30, 28], [88, 40], [56, 66], [24, 92], [96, 96]].map(([x, y]) => `<path d="M${x - 11} ${y}h22M${x - 6} ${y - 10}l12 20M${x + 6} ${y - 10}l-12 20"/>`).join('')}</g>`,
  snowman: snowman(''),
  pot: snowman('<path d="M36 8h48v18H36z" fill="#5b6b7c"/><path d="M28 26h64" stroke="#5b6b7c" stroke-width="7" stroke-linecap="round"/>'),
  fire: '<path d="M60 6c8 26 38 36 34 70-3 24-20 38-36 38S26 98 27 76c0-16 10-22 14-38 8 6 10 12 11 18 8-14 10-30 8-50z" fill="#e2382f"/><path d="M60 52c5 14 18 20 16 38-2 14-10 20-18 20s-16-8-16-20c0-12 14-18 18-38z" fill="#ffc629"/>',
  puddle: '<ellipse cx="60" cy="94" rx="54" ry="18" fill="#58a9dc"/><ellipse cx="48" cy="90" rx="20" ry="5" fill="#a9d8f2"/><path d="M52 60h40v18H52z" fill="#5b6b7c" transform="rotate(14 70 70)"/><path d="M84 92l22 4-20 5z" fill="#ff9c3a"/>',
  star: `<path d="${STAR}" fill="#ffc629"/><circle cx="51" cy="56" r="4" fill="#2a1b4a"/><circle cx="69" cy="56" r="4" fill="#2a1b4a"/><path d="M52 66q8 8 16 0" fill="none" stroke="#2a1b4a" stroke-width="4" stroke-linecap="round"/>`,
  cake: '<path d="M14 66L92 30a16 16 0 0116 16v20z" fill="#ff9cc0"/><path d="M14 66h94v34H14z" fill="#f4d199"/><path d="M14 80h94v7H14z" fill="#e2382f"/><circle cx="88" cy="28" r="10" fill="#e2382f"/>',
  house: '<path d="M22 58h76v56H22z" fill="#ff9cc0"/><path d="M10 62L60 14l50 48z" fill="#a82052"/><rect x="50" y="78" width="22" height="36" rx="4" fill="#8a5a35"/><rect x="30" y="68" width="16" height="16" rx="3" fill="#ffe27a"/><rect x="78" y="68" width="14" height="16" rx="3" fill="#ffe27a"/>',
  boat: `<path d="M56 10v62" stroke="#8a5a35" stroke-width="6"/><path d="M62 14l36 50H62z" fill="#fff"/><path d="M50 24L22 64h28z" fill="#ffc629"/><path d="M10 72h100l-16 28H28z" fill="#8a5a35"/>${WAVES.replace('M0 78', 'M0 98').replace('v42', 'v22')}`,
  sea: WAVES + '<circle cx="92" cy="30" r="17" fill="#ffc629"/>',
  fish: '<path d="M84 60l30-24v48z" fill="#ff7a2e"/><ellipse cx="54" cy="60" rx="42" ry="28" fill="#ff9c3a"/><circle cx="34" cy="52" r="8" fill="#fff"/><circle cx="32" cy="53" r="4" fill="#2a1b4a"/><path d="M20 70q8 8 16 2" fill="none" stroke="#2a1b4a" stroke-width="4" stroke-linecap="round"/><path d="M60 46q12 14 0 28" fill="none" stroke="#ff7a2e" stroke-width="5"/>',
  ball: '<circle cx="60" cy="64" r="44" fill="#e2382f"/><path d="M18 52q42 24 84 0M60 20q-28 44 0 88M60 20q28 44 0 88" fill="none" stroke="#fff" stroke-width="6"/>',
  sunset: '<circle cx="60" cy="74" r="38" fill="#ff7a2e"/>' + WAVES,
};
export const artSVG = id => `<svg class="art" viewBox="0 0 120 120" aria-hidden="true">${ART[id]}</svg>`;
export { ART };
