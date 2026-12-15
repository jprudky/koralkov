const O = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const T = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const words = n => n < 20 ? O[n] : n === 100 ? 'hundert' : (n % 10 ? (n % 10 === 1 ? 'ein' : O[n % 10]) + 'und' : '') + T[Math.floor(n / 10)];
const mul = (a, b) => a === 1 ? `einmal ${b}` : `${a} mal ${b}`;

export default {
  name: 'Deutsch', locale: 'de-DE', words,
  sign: { add: '+', sub: '−', mul: '·' },
  spoken: { add: (a, b) => `${a} plus ${b}`, sub: (a, b) => `${a} minus ${b}`, mul },
  games: {
    add: { name: 'Addieren', about: 'Lege zwei Haufen zusammen.', levels: ['Sammeln', 'Tauschen', 'Im Kopf'] },
    sub: { name: 'Subtrahieren', about: 'Füttere den Drachen. Wie viele Perlen bleiben?', levels: ['Füttern', 'Wechseln', 'Im Kopf'] },
    mul: { name: 'Malnehmen', about: 'Baue Reihen aus gleichen Stäbchen.', levels: ['Bauen', 'Drehen', 'Im Kopf'] },
  },
  language: 'Sprache', upTo: 'Zahlen bis', tables: 'Einmaleins',
  parents: 'Für Eltern (halten)', treasure: 'Drachenschatz', treasureEmpty: 'Für jede Aufgabe kommt eine goldene Perle dazu.',
  dragonAria: n => `Der Drache hat ${n} von 9 Perlenstacheln`,
  home: 'Start', soundOff: 'Ton ausschalten', soundOn: 'Ton einschalten', readAria: 'Aufgabe vorlesen', del: 'Löschen', ok: 'Fertig', next: 'Weiter',
  stepAria: (i, n) => `Aufgabe ${i} von ${n}`,
  headStart: 'Wie viel ist das? Du kannst jederzeit die Perlen nehmen.', takeBeads: 'Perlen nehmen',
  correct: (s, n) => `Ja! ${s} ist ${n}.`,
  notYetBeads: 'Noch nicht. Die Perlen helfen dir.', notYetCount: 'Noch nicht. Wir zählen zusammen.', typeCount: 'Schreib auf, wie viele wir gezählt haben.',
  newSpine: 'Der Drache hat einen neuen Stachel!', allSpines: 'Der Drache hat alle neun Stacheln!', grew: 'Der Schatz ist gewachsen',
  goldTotal: n => `Im Schatz ${n === 1 ? 'ist 1 goldene Perle' : `sind ${n} goldene Perlen`}.`,
  swapped: 'Zehn Einer wurden gegen einen Zehner getauscht.', toDragon: 'Zum Drachen', again: 'Noch einmal',
  pTitle: 'Für Eltern', pBack: 'Zurück zum Spiel', pHow: 'So läuft es', pGame: 'Spiel', pSolved: 'Gelöste Aufgaben', pFirst: 'Beim ersten Mal richtig', pNone: 'noch nichts',
  pWrong: 'Beim ersten Mal nicht geschafft', pNoWrong: 'Noch kein Fehler.', pTables: 'Diese Einmaleins-Reihen üben wir', pProgress: 'Fortschritt', pLocal: 'Wird nur auf diesem Gerät gespeichert.',
  pErase: 'Fortschritt löschen', pSure: 'Stacheln und Schatz wirklich löschen?',
  tensAria: n => `Zehner: ${n}`, unitsAria: n => `Einer: ${n}`, moveTens: 'Zehner verschieben', moveUnits: 'Einer verschieben',
  addStart: 'Tippe auf den zweiten Haufen und lege ihn zum ersten.', addSwap: 'Du hast mindestens zehn Einer. Tippe sie an und tausche zehn gegen einen Zehner.', addDone: 'Fertig. Wie viele Perlen sind es zusammen?',
  want: n => `Ich möchte ${n}`, left: n => `Noch ${n}`, full: 'Lecker, danke!',
  tensFirst: 'Beginne mit den Zehnern. Tippe auf ein Stäbchen und der Drache frisst es.', unitsFirst: 'Tippe auf die Einer und füttere den Drachen.', noUnits: 'Keine Einer mehr da. Tippe auf einen Zehner und wechsle ihn.',
  oneByOne: 'Jetzt füttere Perle für Perle.', tooMuch: 'Ein ganzer Zehner ist zu viel. Du hast genug Einer, nimm die.', broke: 'Aus einem Zehner werden zehn Einer. Füttere weiter.', subDone: 'Der Drache ist satt. Wie viele Perlen bleiben übrig?',
  mulStart: (n, k) => `Tippe und baue ${n} Reihen mit je ${k}.`,
  rowNow: (i, n, k) => `Reihe ${i} von ${n}, immer ${k}.`, rowsAria: (n, k) => `Reihen: ${n}, Perlen in jeder: ${k}`,
  mulDone: 'Die Reihen stehen. Wie viele Perlen sind es zusammen?', turnFirst: 'Das Rechteck steht. Drehe es und schau, was sich ändert.', turn: 'Drehen',
  turned: (x, y) => [`Jetzt ist es ${x} mal ${y}. Es sind gleich viele Perlen. Wie viele?`, `Jetzt ist es ${mul(x, y)}. Es sind gleich viele Perlen. Wie viele?`],
  antics: { sneeze: 'Hatschi!', burp: 'Rülps! Pardon.', giggle: 'Hihihi!', hop: 'Juhu!', spin: 'Huiii!' },
  w: {
    name: 'Drache schreibt', about: 'Lockere deine Hand und flieg mit dem Drachen.', levels: ['Aufwärmen', 'Große Schwünge', 'Kleine Schwünge'],
    flown: 'Geflogen', wardrobe: 'Drachengarderobe', closet: 'Garderobe', show: 'Noch mal zeigen', clear: 'Löschen', write: 'Mit der Hand schreiben', keys: 'Tastatur benutzen',
    arms: ['Steh auf. Male mit dem ganzen Arm große Kreise in die Luft. Die Schulter bewegt sich.', 'Male eine liegende Acht in die Luft. Jetzt arbeitet der Ellbogen.', 'Mach Wellen wie im Meer. Das Handgelenk bewegt sich.', 'Halte die Finger wie mit einem Stift und male kleine Schleifen.'],
    paths: { circle: 'Flieg mit dem Drachen im Kreis. Du musst die Linie nicht treffen.', spiral: 'Wickle ein Wollknäuel. Schön langsam und ohne Pause.', eight: 'Flieg eine liegende Acht, immer wieder.', waves: 'Flieg über die Wellen, hin und zurück.', bowls: 'Schaukle wie ein Boot, hin und her.', loops: 'Mach Schleifen. Gern mehrmals übereinander.' },
    free: 'Freiflug! Male, was du willst.', praise: ['Was für ein Flug!', 'Deine Hand bewegt sich wunderbar.', 'Der Drache liebt diese Spur.', 'Das dreht sich toll!'],
    landed: 'Feuerwerk aus deinen Linien!', got: x => `Ein Geschenk für den Drachen: ${x}!`, today: m => `Dieses Mal seid ihr zusammen ${m} geflogen.`, coming: m => `Nächstes Geschenk in ${m}.`,
    paper: 'Probier es jetzt mit einem Stift auf großem Papier.',
    items: { nose: 'rote Nase', glasses: 'Brille', hat: 'Bommelmütze', moustache: 'Schnurrbart', phones: 'Kopfhörer', crown: 'Krone' },
  },
};
