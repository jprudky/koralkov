// Postup se ukládá jen v tomto zařízení (localStorage). Nic se nikam neposílá.
const KEY = 'koralkov-v1';
const fresh = () => ({
  done: {},    // { "sub2": kolikrát dokončeno }
  gold: 0,     // zlaté korálky v pokladu
  stats: {},   // { sub: { n, first } }
  misses: {},  // { "sub:34:8": počet chyb }
  retry: {},   // { "sub2": [[34, 8]] } – úlohy, které se mají vrátit
  fly: 0,      // kolik metrů ruka nakreslila
  got: [],     // dárky pro draka
  worn: [],    // co má drak na sobě
  hand: {},    // vzory rukopisu: { 4: [tahy, …] }
  wrote: {},   // kolikrát dítě psalo které písmeno
  next: {},    // kde pokračovat ve slovech, větách a vtipech
  books: {},   // knížky s rukopisem dítěte
  settings: { write: false, script: 0, path: true, max: { add: 20, sub: 20 }, tables: [2, 3, 4, 5, 10], sound: true, lang: '' },   // lang '' = podle zařízení
});
function load() {
  const f = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') {
      const o = { ...f, ...s, settings: { ...f.settings, lang: 'cs', ...s.settings } };   // starší uložené hry byly jen česky
      if (typeof o.settings.max === 'number') o.settings.max = { add: o.settings.max, sub: o.settings.max };
      return o;
    }
  } catch { /* začneme od začátku */ }
  return f;
}
export const state = load();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* hraje se bez ukládání */ } };
export function reset() {
  const { settings } = state;
  Object.assign(state, fresh(), { settings });
  save();
}
