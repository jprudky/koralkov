// Texty robotovy dílny.
const N = ['', 'jedno pole', 'dvě pole', 'tři pole', 'čtyři pole'];
const BASE = { red: 'červen', blue: 'modr', green: 'zelen', yellow: 'žlut' }, END = { m: 'ý', f: 'ou', n: 'é', p: 'é', q: 'á' };
const D = { r: 'doprava', l: 'doleva', u: 'nahoru', d: 'dolů' };
export default {
  name: 'Robotova dílna', about: 'Přečti si návod a stav stroje.', kinds: { machine: 'Stroj', program: 'Program', order: 'Zakázka', diary: 'Deník' }, garage: 'Stroje v městečku',
  again: 'Přečti si to ještě jednou.', fresh: 'Zkusíme to s novým návodem.', where: 'Kam robot dojede? Ťukni na políčko.', finger: 'Projeď program prstem, řádek po řádku.', think: 'Přibývá něco, ubývá, nebo se to opakuje? Klidně si to nakresli.',
  ready: 'Stroj je hotový!', paint: 'Stroj má nový nátěr!', put: 'Postavit do městečka', well: 'Práce v dílně je hotová!', help: 'Přečíst nahlas',
  // díl: [název ve 4. pádě, rod]
  parts: { chassis: ['karoserii', 'f'], cabin: ['kabinu', 'f'], wheels: ['kola', 'q'], spoiler: ['křídlo', 'n'], light: ['světlo', 'n'], hull: ['trup', 'm'], nose: ['špičku', 'f'], wings: ['křídla', 'q'], window: ['okno', 'n'], engine: ['motor', 'm'], tracks: ['pásy', 'p'], arm: ['rameno', 'n'], scoop: ['lžíci', 'f'], trunk: ['tělo', 'n'], head: ['hlavu', 'f'], hands: ['ruce', 'p'], legs: ['nohy', 'p'], antenna: ['anténu', 'f'], boiler: ['kotel', 'm'], chimney: ['komín', 'm'], tail: ['ocas', 'm'], rotor: ['vrtuli', 'f'], skids: ['lyžiny', 'p'] },
  colour: (c, g) => BASE[c] + END[g],
  add: (c, n) => `Přidej ${c} ${n}.`, not: (n, a, b) => `Přidej ${n}. Barva není ${BASE[a]}á ani ${BASE[b]}á.`, same: (n, o) => `Přidej ${n}. Podívej se na ${o} a vyber stejnou barvu.`,
  go: (n, d) => `Jeď ${N[n]} ${D[d]}.`, loop: (a, b) => `Udělej dvakrát: jedno pole ${D[a]} a jedno pole ${D[b]}.`, back: 'Vrať se o jedno pole zpátky.',
  plural: n => n > 1 && n < 5 ? 0 : 1,
  // {a|tvary podle plural}; mul4 = násobí se čtyřmi
  orders: [
    ["add", "Robot má v kapse {a|šrouby|šroubů}. Najde ještě {b|šrouby|šroubů}. Kolik jich má teď?"],
    ["add", "Vlak veze {a|bedny|beden}. Na nádraží naloží ještě {b|bedny|beden}. Kolik jich veze dál?"],
    ["sub", "V baterii jsou dílky energie. Je jich {a}. Robot spotřebuje {b|dílky|dílků}. Kolik jich zbude?"],
    ["sub", "V dílně má robot {a|kola|kol}. Na auta namontuje {b|kola|kol}. Kolik jich zůstane v dílně?"],
    ["sub", "Modrý robot zvedne {a|bedny|beden}. Červený jich zvedne o {b} méně. Kolik beden zvedne červený?"],
    ["mul", "Robot má {a|krabice|krabic}. V každé najde {b|matky|matek}. Kolik matek má dohromady?"],
    ["mul4", "Každé auto potřebuje čtyři kola. Robot staví {a|auta|aut}. Kolik kol musí připravit?"],
    ["sub", "Raketa má tři motory a veze {a|bedny|beden}. Na Měsíci vyloží {b|bedny|beden}. Kolik beden veze domů?"],
  ],
  // text, otázka, správná odpověď, dvě špatné
  diary: [
    ["Bagr má místo kol široké pásy. Díky nim se neboří do bláta.", "Proč má bagr pásy?", "Aby se nebořil", "Aby jel rychleji", "Aby byl hezčí"],
    ["Raketa musí letět moc rychle, aby se dostala do vesmíru. Nejvíc paliva spotřebuje hned na začátku.", "Kdy raketa spotřebuje nejvíc paliva?", "Při startu", "Na Měsíci", "Při přistání"],
    ["Vlak jede po kolejích. Nemůže uhnout, a proto mu auta dávají přednost.", "Proč vlak autu neuhne?", "Drží se kolejí", "Je moc starý", "Nemá světla"],
    ["Robotický vysavač má čidla. Když narazí do židle, otočí se a jede jinam.", "Co udělá vysavač u židle?", "Změní směr", "Vysaje ji", "Vypne se"],
    ["Vrtulník má nahoře velkou vrtuli. Umí zůstat ve vzduchu na jednom místě.", "Co umí vrtulník?", "Viset ve vzduchu", "Plavat pod vodou", "Letět na Měsíc"],
    ["Když se ponorka potápí, napustí do nádrží vodu. Když chce nahoru, vodu vytlačí ven.", "Ponorka chce nahoru. Co udělá s vodou?", "Vytlačí ji", "Napustí ji", "Vypije ji"],
    ["Hasičské auto veze vodu, hadice i dlouhý žebřík. Žebřík pomáhá, když hoří vysoko.", "Hoří ve třetím patře. Co hasiči vysunou?", "Žebřík", "Kolo", "Volant"],
    ["Robot bere energii z baterie. Když se vybije, robot stojí a musí do nabíječky.", "Robot se zastavil uprostřed cesty. Co potřebuje?", "Nabít", "Umýt", "Namalovat"],
    ["Ozubená kola do sebe zapadají zuby. Když se jedno točí doprava, sousední se točí doleva.", "První kolo se točí doleva. Kam se točí druhé?", "Doprava", "Doleva", "Nikam"],
    ["Jeřáb zvedá těžké věci na laně. Vzadu má závaží, aby se nepřevrátil.", "Co by se mohlo stát bez závaží?", "Spadl by", "Vyletěl by", "Zrezivěl by"],
  ],
};
