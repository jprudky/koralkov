// Peněženka městečka: utratit, ušetřit, darovat. Čistá logika bez DOM.
// Dračí poklad (týden, měsíc, rok) se utrácením nikdy nezmenší.
export const POTS = ['spend', 'save', 'give'];
export const SHOP = [['flower', 5], ['mushroom', 6], ['flag', 8], ['tree', 10], ['lantern', 12], ['bench', 15], ['swing', 20], ['house', 25]].map(([id, price]) => ({ id, price }));
/** Velké věci, na které se šetří. Pro školku jsou zhruba za polovinu, aby čekání nebylo moc dlouhé. */
export const dreams = little => [['windmill', 60, 30], ['treehouse', 80, 40], ['balloon', 100, 50], ['castle', 150, 70]].map(([id, a, b]) => ({ id, price: little ? b : a }));
export const isBig = id => dreams().some(d => d.id === id);
export const GIVE = 10;
export const FRIENDS = ['owl', 'mouse', 'fish', 'bee'];

/** Kolik korálků se přesune jedním ťuknutím. */
export const scoop = left => Math.min(5, left);
export function settle(purse, draft) {
  for (const p of POTS) purse[p] += draft[p];
  purse.fresh -= POTS.reduce((n, p) => n + draft[p], 0);
  if (draft.save) purse.last = draft.save;
}
/** Kolik dalších rozdělení chybí ke snu, když dítě ušetří pokaždé jako minule. Bez minulého šetření null. */
export const wait = (purse, price) => purse.save >= price ? 0 : purse.last ? Math.ceil((price - purse.save) / purse.last) : null;
export function buy(purse, pot, price) {
  if (purse[pot] < price) return false;
  purse[pot] -= price;
  return true;
}
/** Tři možné odpovědi na „Kolik zbude?“ */
export function options(right, rnd = Math.random) {
  const near = [right + 1, right + 2, right - 1, right + 10, right - 2].filter(n => n >= 0), a = near[Math.floor(rnd() * 3)], b = near.find(n => n !== a);
  return [right, a, b].sort((x, y) => x - y);
}
