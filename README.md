# Korálkov

Matematická hra pro děti od 6 let na iPad. Dítě nejdřív pracuje s korálky, teprve potom píše výsledek. Vychází z montessori materiálu (barevné tyčinky, zlatý materiál, barvy řádů). Běží v prohlížeči, bez reklam, účtů a sledování.

| Hra | 1. úroveň | 2. úroveň | 3. úroveň |
|---|---|---|---|
| Sčítání: sesyp hromádky | bez přechodu přes desítku | deset jednotek se vymění za desítku | z hlavy, korálky na požádání |
| Odčítání: nakrm draka | jednotek je dost | desítka se rozmění na deset jednotek | z hlavy, korálky na požádání |
| Násobení: stav řady | řady a průběžné součty | obdélník se otočí: 4 × 6 = 6 × 4 | z hlavy, korálky na požádání |

**Dráček píše** uvolňuje ruku před psaním. Nejdřív rozcvička ve vzduchu (rameno, loket, zápěstí, prsty), potom velké a menší plynulé tahy prstem nebo tužkou a nakonec volný let. Nehodnotí se přesnost, jen pohyb: dlouhý tah bez zastavení kouzlí duhovou stopu. Na konci se z čar dítěte stane ohňostroj.

**Písmena, slova a věty:** drak písmeno předvede, dítě ho projede po široké cestě a pak napíše samo. Písmena jdou za sebou podle podobného pohybu ruky. Krása se nehodnotí. Drak ale slaví až po zvednutí ruky a jen když je napsané všechno včetně háčků a teček (`js/judge.js`). Písma v `js/glyphs.js` jsou vlastní kresba: tiskací, nespojované a psací vázané. Není to Comenia Script ani přesná školní předloha, velká písmena jsou v psacím písmu zjednodušená. Ukrajinština má zatím jen tiskací písmo.

**Dráčkovy knížky:** čtyři příběhy po pěti stránkách. Dítě do každé stránky dopíše slovo a hotová knížka ho ukáže jeho vlastním rukopisem. **Dračí vtipy** jsou v nabídce i jako odměna po psaní. Texty všech jazyků jsou v `js/tales/`, slovo k dopsání je ve složených závorkách.

## Školka: hlásky, slabiky a první slova

Při prvním spuštění se hra zeptá, kdo si bude hrát. Školka a Škola se dají kdykoli přepnout nahoře na úvodní obrazovce. Ve školce provází jednorožec (nebo drak, volí se v části Pro rodiče) a všechny pokyny se říkají nahlas.

| Hra | Co dítě dělá |
|---|---|
| Začíná stejně | hledá obrázek, který začíná stejnou hláskou |
| Slabiky | vyťuká slabiky na buben a skládá z nich slovo |
| Skládám slovo | pohyblivá abeceda, samohlásky modré, souhlásky červené |
| Čtu a hledám | přečte slovo se slabikami ve dvou barvách a najde obrázek |
| Písmenka | obtahuje písmeno prstem, u slova s obrázkem |

Obrázek se nejdřív vybere (hra ho řekne) a potvrdí se až fajfkou. Slovo bez omylu má dva korálky, po omylu nebo s přečtenou slabikou jeden. Správné řešení hra sama neukáže: poradí, jak si ho ověřit, nabídne nové obrázky a po dalším omylu slovo odloží na konec kola. Pokud nejde ani podruhé, počká na jiný den. Slova se střídají tak, aby se vrátila až po ostatních (`state.seen`). Slov je v každém jazyce přes 80, obrázky k nim jsou v `js/tales/things.js`.

Samostatné souhlásky hra nečte, protože je hlas zařízení vyslovuje jménem („em“), ne hláskou. Slova se dělí na slabiky v `js/tales/*.js` (`pics`), výběr úloh je v `js/words.js`. Škola a Školka mají na jednom zařízení každá svůj poklad, výpravy, dárky, jméno kamaráda i nastavení. Společný je jen jazyk a zvuk.

**Jméno kamaráda** je odměna za první splněnou výpravu. Dítě ho vybere, nebo složí z písmen, a napíše jmenovku vlastní rukou. Zůstává jen v zařízení.

## Denní výprava a poklad

Každý den čekají tři krátké části v libovolném pořadí: počítání (každý druhý den to, co minule nešlo), jedna stránka příběhu na pokračování a překvapení (mise bez tabletu, hádanka nebo vtip). Pak jde drak spát. Hrát dál se dá, bonus už ale nepřibude.

- **Týden:** truhla se otevře po 100 korálcích, zhruba za čtyři výpravy ze sedmi dnů. Je v ní samolepka.
- **Měsíc:** každých 10 korálků odkryje dílek obrázku.
- **Rok:** mapa dvanácti měsíců.

Vynechaný den nic nebere a příběh počká. Hra nepočítá dny v řadě. Po nastavené době (výchozích 20 minut, mění se v části Pro rodiče) drak nabídne pauzu.

Obsah: 28 stránek příběhu, 20 misí, 12 hádanek a 10 vtipů (a dalších 10, které vypráví jednorožec) v každém jazyce (`js/tales/`), potom se opakuje. Pravidla dne jsou v `js/day.js`.

## Počítání a chyby

- Dítě staví úlohu podle příkladu samo (počet, tyčinku i to, kdy je hotovo). Bez přečtení příkladu se dál nedostane.
- Druhá úroveň násobení: jeden obdélník a jeho dva příklady.
- Bez pomoci jsou za úlohu dva korálky, s radou nebo po chybě jeden, po společném počítání žádný.
- Chyba výsledek neprozradí: nový pokus → první krok (`firstStep`) → korálky → počítání bez posledního čísla. Úloha se vrátí na konec kola.
- Tři úlohy za sebou bez pomoci ukončí kolo dřív a zbytek se připíše. Čistá kola zvedají obtížnost (`state.sharp`).
- Nový vtip je odměna za dokončenou věc, slyšené vtipy jsou v Knize vtipů.

## Robotova dílna

Čtení s porozuměním (`js/robot/`): **Stroj** se staví podle psaného návodu a pak patří do městečka, **Program** (kam robot dojede), **Zakázka** (slovní úlohy), **Deník** (krátké texty o strojích). Zadání skládá `plan.js`, texty jsou v souboru každého jazyka. Předčítání je pomoc za jeden korálek.

## Najdi chybu

Kamarád ukáže postup výpočtu, řadu nebo tvrzení (ve Školce obrázky) a dítě posoudí, jestli to sedí. Chybu samo ukáže a opraví. Logika je v `js/doubt.js`, obrazovka v `js/sleuth.js`, tvrzení v textech `t.z`. V každém kole je něco správně i špatně, omyl jen poradí, jak si to ověřit.

## Hudba a výtvarka

V obou světech, ve Školce jednodušší. Logika je v `js/arts.js`, obrazovky v `js/music.js` a `js/art.js`, odměna a závěr v `js/studio.js`.

- **Hudba:** ozvěna, písničky (lidové a volné melodie; barvy → názvy tónů → jen noty), kam jde melodie, vlastní skladba. Všechny zvuky vznikají v zařízení.
- **Výtvarka:** malování se zrcadlením, mandala, dokreslování, míchání barev po kapkách, galerie na 24 obrázků.
- Obrázky se ukládají jako tahy jen do zařízení, zvlášť od postupu (`…-art`). Nic se nehodnotí.
- Plná odměna je za každou činnost jednou denně, potom jeden korálek.

## Městečko

Nové korálky se kromě pokladu připíšou i do peněženky městečka (`js/purse.js`, obrazovky `js/town.js`). Dítě je rozdělí do tří hrnečků: utratit, ušetřit, darovat. Utrácení nikdy nezmenší poklad.

- **Obchod**: před nákupem dítě vidí, co mu zbude (ve Škole to samo určí), a může počkat.
- **Sen**: velká věc jen z ušetřených korálků, dá se kdykoli změnit.
- **Pomáháme**: deset korálků pro kamaráda v nesnázích, který se pak přistěhuje. Kamarádi (`js/folk.js`) chodí po městečku, hrají si a na ťuknutí vyprávějí vtipy.
- Každý kamarád má tři přání (dohromady 12 darů), pak darování skončí. Sen se plní jen jednou. Korálky z hrnečku jdou kdykoli přesypat zpět a rozdělit znovu.
- **Zkušební režim** v části pro rodiče (`js/trial.js`): plné hrnečky, další den na tlačítko. Hraje se na kopii v paměti, postup dítěte zůstává beze změny.
- Žádné skutečné peníze, půjčky, náhodné balíčky ani mizející nabídky.

Průvodce pro rodiče (proč která hra je a co zkusit doma) je v `js/guide/`, pro každý jazyk jeden soubor.

## Bezpečí

- Žádné fotky, jména, účty, chat, reklama, nákupy ani odkazy ven.
- Nic se neodesílá. `Content-Security-Policy` v `index.html` dovoluje načítat jen vlastní soubory hry.
- Postup i rukopis zůstávají v zařízení.

## Pravidla hry

- Kolo má pět úloh. Není tu čas, životy ani prohra.
- Po chybě hra spočítá korálky spolu s dítětem. Úloha se vrátí na začátku některého dalšího kola.
- Každá z devíti úrovní dá drakovi jeden osten. Za každou úlohu přibude korálek do pokladu, který sám ukazuje desítkovou soustavu.
- Úrovně nejsou zamčené, pořadí si dítě volí samo.

**Odměna za snahu:** hra měří, kolik metrů ruka nakreslila, i při psaní výsledků. Za metry dostává drak dárky do šatníku (`GIFTS` v `js/dragon.js`). Za celou rozcvičku ve vzduchu se připíší 2 metry.

**Psaní výsledků rukou:** zapíná se tužkou vpravo nahoře ve hře. Každý řád má své okénko. Přečtená číslice se hned ukáže v příkladu a potvrzuje se fajfkou. Rozpoznávání (`js/digits.js`) běží v zařízení a ze správných odpovědí si ukládá až tři vzory rukopisu na číslici. Po prvním doteku Apple Pencil hra přestane reagovat na kreslení prstem a dlaní.

**Obtížnost** si dítě volí u každé hry zvlášť na úvodní obrazovce: čísla do 10, 20, 50 nebo 100, u násobení násobilky 2, 5, 10, dále 2–5 a 10, nebo 1–10. Začíná se do 20 a s násobilkami 2–5 a 10.

**Pro rodiče:** podržte tlačítko vpravo nahoře. Je tam přehled chyb a vlastní výběr násobilek.

**Jazyky:** čeština, angličtina, španělština, němčina a ukrajinština, včetně předčítání. Při prvním spuštění se použije jazyk zařízení. Znaménko i pořadí činitelů se řídí zvyklostí jazyka: 4 řady po 6 jsou česky 4 × 6, německy 4 · 6, ukrajinsky 6 · 4.

## Spuštění na iPadu

1. V repozitáři: Settings → Pages → Deploy from a branch → `main` / `(root)`. Na bezplatném účtu musí být repozitář veřejný.
2. Otevřete adresu `https://JMENO.github.io/koralkov/` v Safari.
3. Sdílet → Přidat na plochu. Po prvním otevření hra funguje i offline.

Postup se ukládá jen v daném zařízení. Předčítání používá hlas iPadu pro zvolený jazyk (Nastavení → Zpřístupnění). Zvuk i čtení jde vyzkoušet v části Pro rodiče.

## Vývoj

Bez závislostí a bez sestavování.

```
npm start   # http://localhost:8000
npm test    # kontrola úloh, překladů a offline seznamu
```

### Přidání další hry

1. Vytvořte `js/games/nazev.js` podle `sub.js`. Exportuje `id`, `solve()`, `candidates()` a `mount()`.
2. `mount({ mat, a, b, level, say, ready, tone, turn })` vykreslí práci na podložce, po dokončení zavolá `ready()` a vrátí `{ off, count }`.
3. Do všech souborů v `js/i18n/` doplňte název, popis, úrovně, znaménko, čtení příkladu a pokyny.
4. Přidejte hru do `js/games/index.js` a soubor do seznamu v `sw.js`.
5. Barvu nastavte v `css/style.css` (`[data-g=nazev]`).

Drak má nyní místo pro devět ostnů (3 hry × 3 úrovně). Se čtvrtou hrou je potřeba rozšířit `spines()` v `main.js` a `dragonSVG()`.

### Přidání dalšího jazyka

Zkopírujte `js/i18n/en.js`, přeložte texty a přidejte soubor do `js/i18n/index.js` a `sw.js`. Testy ohlídají, že nic nechybí.

### Možné další kroky

- Dělení: spravedlivé rozdělování korálků a zbytek
- Porovnávání: o kolik je víc, o kolik míň
- Slovní úlohy, čísla do 1000, hodiny, zlomky
- Comenia Script (jen se souhlasem autorky), ukrajinské psací písmo, další knížky
- Další obory: čeština, příroda
