// Jazyky. Nový jazyk = soubor podle en.js, řádek tady a v sw.js.
import cs from './cs.js';
import en from './en.js';
import es from './es.js';
import de from './de.js';
import uk from './uk.js';
export const langs = { cs, en, es, de, uk };

/** Texty právě zvoleného jazyka. */
export let t = cs;
export function setLang(id) {
  t = langs[id] || cs;
  if (typeof document !== 'undefined') document.documentElement.lang = t.locale.slice(0, 2);
}
/** První spuštění: jazyk zařízení, slovensky → česky, jinak anglicky. */
export function detect(list = navigator.languages || []) {
  for (const l of list) {
    const id = l.slice(0, 2).toLowerCase();
    if (langs[id]) return id;
    if (id === 'sk') return 'cs';
  }
  return 'en';
}
/** Pro předčítání: čísla slovy, protože „2.“ čtou hlasy jako „druhý“. */
export const readable = text => text.replace(/\d+/g, d => +d <= 100 ? t.words(+d) : d);
