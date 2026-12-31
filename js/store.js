// Postup se ukládá jen v tomto zařízení (localStorage). Nic se nikam neposílá.
// Škola a Školka mají každá svůj poklad, výpravy, dárky i nastavení. Společný je jen jazyk a zvuk.
import { dayKey } from './day.js';
const KEY = 'koralkov-v1';
const fresh = () => ({
  done: {},    // { "sub2": kolikrát dokončeno }
  gold: 0,     // zlaté korálky v pokladu
  stats: {},   // { sub: { n, first } }
  misses: {},  // { "sub:34:8": počet chyb }
  sharp: {},   // { sub2: kolik kol po sobě bez pomoci }
  told: {},    // kolik vtipů z řady už zaznělo: { jokescs: 4 }
  folk: '',    // den, kdy kamarádi v městečku řekli nový vtip
  built: 0,    // kolik strojů je z robotovy dílny
  retry: {},   // { "sub2": [[34, 8]] } – úlohy, které se mají vrátit
  fly: 0,      // kolik metrů ruka nakreslila
  got: [],     // dárky pro draka
  worn: [],    // co má drak na sobě
  hand: {},    // vzory rukopisu: { 4: [tahy, …] }
  wrote: {},   // kolikrát dítě psalo které písmeno
  next: {},    // kde pokračovat ve slovech, větách a vtipech
  books: {},   // knížky s rukopisem dítěte
  log: {},     // korálky po dnech: { '2026-12-15': 30 }
  day: null,   // dnešní výprava
  chests: {},  // otevřené týdenní truhly: { pondělí: samolepka }
  names: {},   // jména kamarádů: { dragon: { text, hand }, unicorn: … }
  trips: 0,    // kolik výprav je hotových
  pre: {},     // kola předškolních her: { sounds: 3 }
  seen: {},    // naposledy hraná slova: { cs: ['sun', …] }
  purse: { fresh: 10, spend: 0, save: 0, give: 0, last: 0 },   // korálky do městečka, 10 na začátek
  town: [],    // věci v městečku: [{ id, at }], at = místo nebo null
  dream: '',   // na co se šetří
  given: 0,    // kolikrát dítě darovalo
  arts: { day: '', done: {} },   // co z hudby a výtvarky už dnes přineslo plnou odměnu
  songs: {},   // kolikrát dítě zahrálo kterou písničku
  tune: null,  // vlastní skladba: { cells: [řádek políček jako bity], fast }
  paint: [],   // vlastní namíchané barvy
  serial: {},  // příběh na pokračování: { cs: { n, hand } }
  settings: { world: '', friend: 'unicorn', rest: 20, write: false, script: 0, path: true, max: { add: 20, sub: 20 }, tables: [2, 3, 4, 5, 10], sound: true, lang: '' },   // lang '' = podle zařízení
});
const PRE = 'koralkov-pre-v1', APP = 'koralkov-app-v1', SHARED = ['world', 'lang', 'sound'];
const read = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : null; } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* hraje se bez ukládání */ } };
const only = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));

/**
 * Rozdělí starší společné uložení na školu a školku. Vrací { app, school, pre }.
 * Poklad zůstane škole; jen kdo hrál pouze školku, toho postup jde celý do ní.
 */
export function divide(old) {
  const set = { lang: 'cs', ...old.settings };                       // nejstarší uložené hry byly jen česky
  if (typeof set.max === 'number') set.max = { add: set.max, sub: set.max };
  const school = Object.keys(old.done || {}).length || Object.keys(old.stats || {}).length || set.world !== 'pre';
  const app = { ...only(set, SHARED), world: set.world || 'school' };
  if (!school) return { app, school: null, pre: { ...old, settings: set } };
  const names = only(old.names || {}, ['unicorn']), played = Object.keys(old.pre || {}).length || names.unicorn;
  const { pre, ...rest } = old;
  return {
    app,
    school: { ...rest, names: only(old.names || {}, ['dragon']), settings: set },
    pre: played ? { pre: pre || {}, names, trips: names.unicorn ? 1 : 0, settings: only(set, ['friend', 'script', 'rest']) } : null,
  };
}
if (!read(APP)) {
  const old = read(KEY);
  if (old) {
    const d = divide(old);
    if (d.pre) write(PRE, d.pre);
    if (d.school) write(KEY, d.school); else try { localStorage.removeItem(KEY); } catch { /* nic */ }
    write(APP, d.app);
  }
}
const app = read(APP) || {};
const slot = () => app.world === 'pre' ? PRE : KEY;
/** Zkušební režim pro rodiče: hraje se na kopii v paměti, uložený postup dítěte se nezmění. */
export const trial = { on: false, days: 0 };
let sandbox = {};
/** Dnešní datum. Ve zkušebním režimu se dá posunout o den dál. */
export const clock = () => { const d = new Date(); d.setDate(d.getDate() + trial.days); return d; };
const BIG = { fresh: 60, spend: 100, save: 160, give: 120, last: 20 };
export function setTrial(on, gifts = []) {
  if (on === trial.on) return;
  if (on) save();
  Object.assign(trial, { on, days: 0 }); sandbox = {}; trial.gifts = gifts;
  if (!on) Object.assign(app, { world: undefined }, read(APP));
  fill();
}
function load() {
  if (trial.on && sandbox[slot()]) { const s = JSON.parse(sandbox[slot()]); Object.assign(s.settings, only(app, SHARED)); return s; }
  const s = stored();
  if (trial.on) Object.assign(s, { purse: { ...BIG }, got: trial.gifts.map(g => g.id), fly: Math.max(s.fly, ...trial.gifts.map(g => g.at)), day: null });
  return s;
}
function fill() {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, load());
}
function stored() {
  const f = fresh(), s = read(slot()) || {};
  return { ...f, ...s, settings: { ...f.settings, ...s.settings, ...only(app, SHARED) } };
}
/** Postup právě zvoleného světa. */
export const state = load();
export const pre = () => state.settings.world === 'pre';
let soon = 0;
export function save() {
  clearTimeout(soon); soon = 0;
  if (!state.settings.world) return;                                 // ještě se neví, kdo hraje
  Object.assign(app, only(state.settings, SHARED));
  if (trial.on) { sandbox[slot()] = JSON.stringify(state); return; }
  write(APP, app); write(slot(), state);
}
/** Uloží, až bude chvilka klid: zápis při kreslení by zdržoval ruku. */
export function saveSoon() { clearTimeout(soon); soon = setTimeout(save, 1500); }
if (typeof addEventListener === 'function') {
  const flush = () => { if (soon) save(); };
  addEventListener('pagehide', flush);
  globalThis.document?.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
}
/** Přepne mezi školou a školkou: uloží jednu a načte druhou. */
export function enterWorld(w) {
  save();
  Object.assign(app, only(state.settings, SHARED), { world: w });
  fill(); save();
}
/** Připíše korálky do pokladu i do dnešního dne. */
export function earn(n) {
  const k = dayKey(clock());
  state.gold += n; state.purse.fresh += n; state.log[k] = (state.log[k] || 0) + n;
}
/* Obrázky jsou uložené zvlášť, aby je hra nepřepisovala při každém uložení postupu. */
const ART = () => slot() + '-art';
export const FULL = 24;
export const pictures = () => { const v = trial.on ? sandbox[ART()] : read(ART()); return Array.isArray(v) ? v : []; };
/** Uloží galerii. false = do zařízení se už nevejde. */
export function hang(list) {
  if (trial.on) { sandbox[ART()] = list; return true; }
  try { localStorage.setItem(ART(), JSON.stringify(list)); return true; } catch { return false; }
}
export function reset() {
  hang([]);
  const { settings } = state;
  Object.assign(state, fresh(), { settings });
  save();
}
