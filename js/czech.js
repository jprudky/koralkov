// Čísla slovy. Hlas v iPadu čte „2.“ jako „druhý“, proto mu číslice vůbec neposíláme.
const ONES = ['nula', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset',
  'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct'];
const TENS = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát'];
const HUNDREDS = ['', 'sto', 'dvě stě', 'tři sta', 'čtyři sta', 'pět set', 'šest set', 'sedm set', 'osm set', 'devět set'];

export function words(n) {
  n = +n;
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return HUNDREDS[Math.floor(n / 100)] + (n % 100 ? ' ' + words(n % 100) : '');
  return String(n);
}
/** Text pro předčítání: všechna čísla nahradí slovy. */
export const readable = text => text.replace(/\d+/g, words);
/** „po dvou, po třech…“ (1–10) */
export const BY = ['', 'jednom', 'dvou', 'třech', 'čtyřech', 'pěti', 'šesti', 'sedmi', 'osmi', 'devíti', 'deseti'];
