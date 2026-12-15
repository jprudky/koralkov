// Postup se ukládá jen v tomto zařízení (localStorage). Nic se nikam neposílá.
const KEY = 'koralkov-v1';
const fresh = () => ({
  done: {},    // { "sub2": kolikrát dokončeno }
  gold: 0,     // zlaté korálky v pokladu
  stats: {},   // { sub: { n, first } }
  misses: {},  // { "sub:34:8": počet chyb }
  retry: {},   // { "sub2": [[34, 8]] } – úlohy, které se mají vrátit
  settings: { max: 20, tables: [2, 3, 4, 5, 10], sound: true },
});
function load() {
  const f = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') return { ...f, ...s, settings: { ...f.settings, ...s.settings } };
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
