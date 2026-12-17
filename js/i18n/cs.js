const O = ['nula', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset', 'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct'];
const T = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát'];
const words = n => n < 20 ? O[n] : n === 100 ? 'sto' : T[Math.floor(n / 10)] + (n % 10 ? ' ' + O[n % 10] : '');
const TIMES = ['', 'jednou', 'dvakrát', 'třikrát', 'čtyřikrát', 'pětkrát', 'šestkrát', 'sedmkrát', 'osmkrát', 'devětkrát', 'desetkrát'];
const BY = ['', 'jednom', 'dvou', 'třech', 'čtyřech', 'pěti', 'šesti', 'sedmi', 'osmi', 'devíti', 'deseti'];
const rows = n => n === 1 ? 'řadu' : n < 5 ? 'řady' : 'řad';
const mul = (a, b) => `${TIMES[a]} ${words(b)}`;

export default {
  name: 'Čeština', locale: 'cs-CZ', words,
  sign: { add: '+', sub: '−', mul: '×' },
  spoken: { add: (a, b) => `${a} plus ${b}`, sub: (a, b) => `${a} mínus ${b}`, mul },
  games: {
    add: { name: 'Sčítání', about: 'Sesyp dvě hromádky na jednu.', levels: ['Sesypáváme', 'Vyměňujeme', 'Z hlavy'] },
    sub: { name: 'Odčítání', about: 'Nakrm draka a zjisti, kolik korálků zbylo.', levels: ['Krmíme', 'Rozměňujeme', 'Z hlavy'] },
    mul: { name: 'Násobení', about: 'Stav řady ze stejných tyčinek.', levels: ['Stavíme', 'Otáčíme', 'Z hlavy'] },
  },
  language: 'Jazyk', upTo: 'Čísla do', tables: 'Násobilky',
  parents: 'Pro rodiče (podržte)', treasure: 'Poklad', treasureEmpty: 'Za každou úlohu přibude jeden zlatý korálek.',
  dragonAria: n => `Drak Korálek, má ${n} z 9 korálkových ostnů`,
  home: 'Domů', soundOff: 'Vypnout zvuk', soundOn: 'Zapnout zvuk', readAria: 'Přečíst příklad', del: 'Smazat', ok: 'Hotovo', next: 'Další',
  stepAria: (i, n) => `Úloha ${i} z ${n}`,
  headStart: 'Kolik to je? Kdykoli si můžeš vzít korálky.', takeBeads: 'Vzít si korálky',
  correct: (s, n) => `Ano! ${s} je ${n}.`,
  notYetBeads: 'Ještě ne. Pomůžou korálky.', notYetCount: 'Ještě ne. Spočítáme to spolu.', typeCount: 'Napiš, kolik jsme napočítali.',
  newSpine: 'Drak má nový osten!', allSpines: 'Drak má všech devět ostnů!', grew: 'Poklad zase vyrostl',
  goldTotal: n => `V pokladu je ${n} ${n === 1 ? 'zlatý korálek' : n > 1 && n < 5 ? 'zlaté korálky' : 'zlatých korálků'}.`,
  swapped: 'Deset jednotek se vyměnilo za desítku.', toDragon: 'Za drakem', again: 'Ještě jednou',
  pTitle: 'Pro rodiče', pBack: 'Zpět do hry', pHow: 'Jak to jde', pGame: 'Hra', pSolved: 'Vyřešeno úloh', pFirst: 'Správně napoprvé', pNone: 'zatím nic',
  pWrong: 'Co nešlo napoprvé', pNoWrong: 'Zatím žádná chyba.', pTables: 'Které násobilky procvičujeme', pProgress: 'Postup', pLocal: 'Ukládá se jen v tomto zařízení.',
  pErase: 'Vymazat postup', pSure: 'Opravdu vymazat ostny i poklad?',
  tensAria: n => `Desítky: ${n}`, unitsAria: n => `Jednotky: ${n}`, moveTens: 'Přesypat desítky', moveUnits: 'Přesypat jednotky',
  addStart: 'Ťukni na druhou hromádku a přesyp ji k první.', addSwap: 'Máš aspoň deset jednotek. Ťukni na ně a vyměň je za desítku.', addDone: 'Hotovo. Kolik korálků je to dohromady?',
  want: n => `Mám chuť na ${n}`, left: n => `Ještě ${n}`, full: 'Mňam, díky!',
  tensFirst: 'Začni desítkami. Ťukni na tyčinku a drak ji sní.', unitsFirst: 'Ťukej na jednotky a nakrm draka.', noUnits: 'Jednotky došly. Ťukni na desítku a rozměň ji.',
  oneByOne: 'Teď krm po jednom korálku.', tooMuch: 'Celá desítka je moc. Jednotek máš dost, krm jimi.', broke: 'Z jedné desítky je deset jednotek. Krm dál.', subDone: 'Drak je sytý. Kolik korálků zbylo?',
  // [napsat, přečíst]
  mulStart: (n, k) => [`Ťukej a postav ${n} ${rows(n)} po ${k}.`, `Ťukej a postav ${n === 2 ? 'dvě' : words(n)} ${rows(n)} po ${BY[k]}.`],
  rowNow: (i, n, k) => `${i}. řada po ${k}. Postav jich ${n}.`, rowsAria: (n, k) => `Řady: ${n}, v každé ${k}`,
  mulDone: 'Řady stojí. Kolik korálků je v nich dohromady?', turnFirst: 'Obdélník stojí. Otoč ho a podívej se, co se změní.', turn: 'Otočit',
  turned: (x, y) => [`Teď je to ${x} krát ${y}. Korálků je pořád stejně. Kolik?`, `Teď je to ${mul(x, y)}. Korálků je pořád stejně. Kolik?`],
  antics: { sneeze: 'Hapčí!', burp: 'Krk! Pardon.', giggle: 'Hihihi!', hop: 'Juchů!', spin: 'Uííí!' },
  w: {
    name: 'Dráček píše', about: 'Rozhýbej ruku a leť s drakem.', levels: ['Rozhýbej ruku', 'Písmena a slova', 'Příběhy a vtipy'], loosen: ['Rozcvička', 'Velké tahy', 'Menší tahy'],
    flown: 'Nalétáno', wardrobe: 'Dračí šatník', closet: 'Šatník', show: 'Ukaž znovu', clear: 'Smazat', write: 'Psát rukou', keys: 'Psát na klávesnici',
    arms: ['Postav se. Celou paží kresli do vzduchu velká kola. Hýbe se rameno.', 'Maluj ve vzduchu ležatou osmičku. Teď hlavně pracuje loket.', 'Udělej rukou vlnky na moři. Hýbe se zápěstí.', 'Dej prsty k sobě jako na tužce a kresli malé kličky.'],
    paths: { circle: 'Leť s drakem dokola. Čáru trefit nemusíš.', spiral: 'Namotej klubíčko. Pěkně pomalu a bez zastavení.', eight: 'Leť ležatou osmičku. Pořád dokola.', waves: 'Leť přes vlny, sem a zase zpátky.', bowls: 'Houpej se jako loďka, sem a tam.', loops: 'Dělej kličky. Klidně několikrát přes sebe.' },
    free: 'Volný let! Kresli, co chceš.', praise: ['To byl let!', 'Ruka se krásně rozhýbala.', 'Drak má z té stopy radost.', 'Krásně se to točí!'],
    landed: 'Ohňostroj z tvých čar!', got: x => `Drak dostal dárek: ${x}!`, today: m => `Teď jste spolu nalétali ${m}.`, coming: m => `Další dárek za ${m}.`,
    paper: 'Teď si to zkus tužkou na velký papír.',
    items: { nose: 'červený nos', glasses: 'brýle', hat: 'kulich', moustache: 'knír', phones: 'sluchátka', crown: 'koruna' },
  },
  s: {
    script: 'Písmo', scripts: ['Tiskací', 'Nespojované', 'Psací'], letters: 'Písmena', words: 'Slova', sentences: 'Krátké věty', choose: 'Vyber si písmenko. Další přijdou samy.',
    path: 'Projeď cestu jedním plynulým tahem.', alone: 'A teď bez cesty, jak to máš v ruce.', word: 'Napiš to svým tempem.', pathOn: 'Ukázat cestu', pathOff: 'Schovat cestu',
    stories: 'Dráčkovy knížky', jokes: 'Dračí vtipy', fill: 'Dopiš slovo do příběhu.', book: 'Tvoje knížka je hotová!', read: 'Přečíst', rewrite: 'Napsat znovu', listen: 'Přečti mi to', end: 'Konec',
    why: 'Řekni mi to!', more: 'Ještě jeden', prize: 'Vtip za odměnu', dragonSays: 'Drak vypráví',
  },
  a: { title: 'Zvuk a předčítání', tones: 'Vyzkoušet zvuky', reading: 'Vyzkoušet čtení', off: 'Zvuk je ve hře vypnutý. Zapnout', tonesOk: 'Zvuky běží. Když nic neslyšíte, přidejte hlasitost.', tonesBad: 'Zvuky se nespustily. Zavřete hru úplně a otevřete ji znovu.', readOk: 'Čtení funguje.', readBad: 'Zařízení nezačalo číst.', voice: 'Hlas', noVoice: 'Safari hlas pro tento jazyk nenabízí, hra to přesto zkusí.', help: 'Hlas stáhnete v Nastavení zařízení: Zpřístupnění, část o předčítání, Hlasy. Potom hru zavřete a znovu otevřete.', sample: 'Ahoj, já jsem dráček. Tři plus dva je pět.' },
  d: {
    quest: 'Dnešní výprava', go: 'Jdeme na to', cont: 'Pokračovat', doneToday: 'Dnes je hotovo, drak spí.', pick: 'Vyber si, čím začneš.',
    parts: { math: 'Počítání', write: 'Příběh', extra: 'Překvapení' }, finished: 'Výprava je splněná!', sleep: 'Drak jde spát. Zítra tě čeká nová výprava.', plus: n => `Do pokladu přibylo ${n} korálků.`, weekend: 'Víkendový bonus!',
    mission: 'Mise bez tabletu', did: 'Mám splněno!', riddle: 'Co je to?', tryAgain: 'Zkus jiný obrázek.', yes: 'Ano, je to ono!',
    hoard: 'Dračí poklad', week: 'Truhla týdne', month: 'Obrázek měsíce', year: 'Dračí mapa roku', chestOf: (n, g) => `${n} z ${g} korálků`, open: 'Otevřít truhlu', opened: 'Truhla je otevřená. V pondělí začne nová.', before: n => `Minulý týden: ${n}`,
    monthHint: 'Každých deset korálků odkryje kousek.', monthDone: 'Obrázek je celý!', yearTotal: n => `Letos: ${n}`, stickers: 'Samolepky z truhel',
    yawn: 'Drak zívá. Dáme si pauzu?', night: 'Dobrou noc', bit: 'Ještě chvilku', pRest: 'Kdy drak navrhne pauzu', never: 'Nikdy', min: n => `${n} min`, pToday: n => `Dnes ve hře: ${n} min`,
  },
  n: { ask: 'Vymysli mi jméno!', pick: 'Vyber jméno, nebo si slož vlastní.', hello: x => `Ahoj, já jsem ${x}!`, done: 'Tak se jmenuji', write: 'Napiš mi jmenovku.', rename: 'Změnit jméno', locked: 'Jméno si vymyslíte po první výpravě.' },
  p: {
    who: 'Kdo si bude hrát?', little: 'Školka', big: 'Škola', friend: 'Můj kamarád',
    games: { sounds: 'Začíná stejně', syll: 'Slabiky', build: 'Skládám slovo', read: 'Čtu a hledám', trace: 'Písmenka', hand: 'Kreslím ve vzduchu', tales: 'Pohádky', closet: 'Šatník' },
    sounds: 'Co začíná stejně?', clap: 'Ťukni na buben za každou slabiku.', order: 'Poskládej slabiky.', build: 'Poskládej slovo z písmenek.', read: 'Přečti slovo a najdi obrázek.', trace: 'Projeď písmenko prstem.',
    again: 'Zkus to ještě jednou.', listen: 'Poslouchej.', well: 'To se povedlo!', drum: 'Buben', check: 'Hotovo',
  },
  uni: {
    toDragon: 'Za jednorožcem',
    w: { about: 'Rozhýbej ruku a leť s jednorožcem.', wardrobe: 'Šatník', praise: ['To byl let!', 'Ruka se krásně rozhýbala.', 'Jednorožec má z té stopy radost.', 'Krásně se to točí!'], got: x => `Jednorožec dostal dárek: ${x}!`, paths: { circle: 'Leť s jednorožcem dokola. Čáru trefit nemusíš.' } },
    d: { doneToday: 'Dnes je hotovo, jednorožec spí.', sleep: 'Jednorožec jde spát. Zítra tě čeká nová výprava.', hoard: 'Poklad', year: 'Mapa roku', yawn: 'Jednorožec zívá. Dáme si pauzu?', parts: { math: 'Slova', write: 'Písmenko' } },
  },
  x: { stop: 'Ukončit', title: 'Vyzkoušet bez čekání', text: 'Hra vám dá plné hrnečky, celý šatník a novou výpravu, kdykoli chcete. Zkoušíte na kopii, postup dítěte se nezmění. Po ukončení nebo zavření hry se vše vrátí.', start: 'Spustit zkoušení', on: 'Zkoušíme', beads: '+100 korálků', day: 'Další den', end: 'Ukončit zkoušení' },
  m: {
    pour: 'Přesypat a rozdělit znovu', look: 'Podívat se do městečka', allGiven: 'Všichni kamarádi mají, co potřebují. Děkují!', allDreams: 'Všechny sny se splnily!', full: 'Městečko je plné. Novou věc můžeš vyměnit za jinou, ta půjde do skladu.',
    tell: 'Pověz mi vtip', tap: 'Ťukni na kamaráda. Poví ti vtip.',
    title: 'Městečko', share: 'Rozdělit korálky', how: 'Kolik utratíš, kolik ušetříš a kolik daruješ?', left: n => `Zbývá rozdělit: ${n}`, redo: 'Znovu', done: 'Hotovo',
    pots: { spend: 'Utratit', save: 'Ušetřit', give: 'Darovat' }, say: { spend: 'Na věci, které si koupíš hned.', save: 'Na velký sen.', give: 'Pro kamarády, kteří něco potřebují.' }, split: 'Rozděleno! Je to tvoje rozhodnutí.',
    shop: 'Obchod', have: n => `V hrnečku: ${n}`, missing: n => `Ještě chybí ${n}.`, deal: (a, b) => `Máš ${a}. Stojí to ${b}.`, rest: 'Kolik ti zbude?', rests: n => `Zbude ti ${n}.`, sure: 'Opravdu to chceš?', buy: 'Koupit', later: 'Počkám', good: 'Dobře. Korálky na tebe počkají.', count: 'Spočítej korálky, které nejsou přeškrtnuté.',
    dream: 'Můj sen', choose: 'Na co budeš šetřit?', saved: (a, b) => `Ušetřeno ${a} z ${b}.`, trips: n => `Když ušetříš pokaždé jako minule, zbývá rozdělit korálky ještě ${n}×.`, come: 'Splnit sen!', yes: 'Sen se splnil!',
    help: 'Pomáháme', give: n => `Darovat ${n}`, needs: { owl: ['Sově foukalo do hnízda. Potřebuje novou střechu.', 'Sova si ráda čte, ale v noci nevidí na písmenka. Přála by si lucernu.', 'Je zima a sovu zebe krk. Potřebuje šálu.'], mouse: ['Myška nemá na zimu deku.', 'Myška má narozeniny. Chybí jí dort.', 'Myšce mrznou uši. Potřebuje čepici.'], fish: ['Rybka potřebuje vyčistit rybník.', 'Rybka by se ráda svezla. Přála by si lodičku.', 'Rybka jde na karneval. Chybí jí klobouk.'], bee: ['Včelka potřebuje opravit úl.', 'Včelka nemá kde sbírat med. Přála by si kytičku k úlu.', 'Včelka jde na tancovačku. Chybí jí mašle.'] }, thanks: 'Děkuju! To mi moc pomůže.', jar: (a, b) => `V hrnečku je ${a}, potřeba je ${b}.`,
    place: 'Ťukni, kam to postavíš.', empty: 'Městečko je ještě prázdné. Rozděl korálky a něco si pro něj vyber.', shed: 'Ve skladu', move: 'Věci můžeš ťuknutím přesouvat.',
  },
  g: { title: 'K čemu jsou hry a co zkusit doma', intro: 'Každá hra má svůj důvod. Nejvíc pomůže, když si ji dítě vyzkouší i s opravdovými věcmi a s vámi. Stačí pět minut a konec dřív, než přestane bavit.', idea: 'Myšlenka', home: 'Doma jako hra', note: 'Jsou to nápady, ne náhrada školy ani odborníka. Když má dítě s něčím dlouhodobě potíže nebo se trápí, poraďte se s učitelem.' },
};
