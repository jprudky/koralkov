# Korálkov

Matematická hra pro děti od 6 let na iPad. Dítě nejdřív pracuje s korálky, teprve potom píše výsledek. Vychází z montessori materiálu (barevné tyčinky, zlatý materiál, barvy řádů). Běží v prohlížeči, bez reklam, účtů a sledování.

| Hra | 1. úroveň | 2. úroveň | 3. úroveň |
|---|---|---|---|
| Sčítání: sesyp hromádky | bez přechodu přes desítku | deset jednotek se vymění za desítku | z hlavy, korálky na požádání |
| Odčítání: nakrm draka | jednotek je dost | desítka se rozmění na deset jednotek | z hlavy, korálky na požádání |
| Násobení: stav řady | řady a průběžné součty | obdélník se otočí: 4 × 6 = 6 × 4 | z hlavy, korálky na požádání |

## Pravidla hry

- Kolo má pět úloh. Není tu čas, životy ani prohra.
- Po chybě hra spočítá korálky spolu s dítětem. Úloha se vrátí na začátku některého dalšího kola.
- Každá z devíti úrovní dá drakovi jeden osten. Za každou úlohu přibude korálek do pokladu, který sám ukazuje desítkovou soustavu.
- Úrovně nejsou zamčené, pořadí si dítě volí samo.

**Pro rodiče:** podržte tlačítko vpravo nahoře. Je tam přehled chyb, obor do 20, 50 nebo 100 a výběr násobilek. Začíná se do 20 a s násobilkami 2, 3, 4, 5 a 10.

## Spuštění na iPadu

1. V repozitáři: Settings → Pages → Deploy from a branch → `main` / `(root)`. Na bezplatném účtu musí být repozitář veřejný.
2. Otevřete adresu `https://JMENO.github.io/koralkov/` v Safari.
3. Sdílet → Přidat na plochu. Po prvním otevření hra funguje i offline.

Postup se ukládá jen v daném zařízení. Předčítání používá český hlas iPadu (Nastavení → Zpřístupnění).

## Vývoj

Bez závislostí a bez sestavování.

```
npm start   # http://localhost:8000
npm test    # kontrola výběru úloh
```

### Přidání další hry

1. Vytvořte `js/games/nazev.js` podle `sub.js`. Exportuje `id`, `name`, `about`, `levels` (tři názvy), `sign`, `spoken()`, `solve()`, `candidates()` a `mount()`.
2. `mount({ mat, a, b, level, say, ready, tone, turn })` vykreslí práci na podložce, po dokončení zavolá `ready()` a vrátí `{ off, count }`.
3. Přidejte hru do `js/games/index.js` a soubor do seznamu v `sw.js`.
4. Barvu nastavte v `css/style.css` (`[data-g=nazev]`).

Drak má nyní místo pro devět ostnů (3 hry × 3 úrovně). Se čtvrtou hrou je potřeba rozšířit `spines()` v `main.js` a `dragonSVG()`.

### Možné další kroky

- Dělení: spravedlivé rozdělování korálků a zbytek
- Porovnávání: o kolik je víc, o kolik míň
- Slovní úlohy, čísla do 1000, hodiny, zlomky
- Další obory: čeština, příroda
