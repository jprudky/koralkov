// Texty robotovy dílny.
const N = ['', 'ein Feld', 'zwei Felder', 'drei Felder', 'vier Felder'], D = { r: 'nach rechts', l: 'nach links', u: 'nach oben', d: 'nach unten' };
const BASE = { red: 'rot', blue: 'blau', green: 'grün', yellow: 'gelb' }, END = { m: 'en', f: 'e', n: 'e', p: 'en' }, ART = { m: 'den', f: 'die', n: 'das', p: 'die' };
export default {
  name: 'Roboterwerkstatt', about: 'Lies die Anleitung und baue Maschinen.', kinds: { machine: 'Maschine', program: 'Programm', order: 'Auftrag', diary: 'Logbuch' }, garage: 'Maschinen im Dorf',
  again: 'Lies es noch einmal.', fresh: 'Wir versuchen es mit einer neuen Anleitung.', where: 'Wo kommt der Roboter an? Tippe auf das Feld.', finger: 'Fahre das Programm mit dem Finger nach, Zeile für Zeile.', think: 'Kommt etwas dazu, geht etwas weg oder wiederholt es sich? Du kannst es malen.',
  ready: 'Die Maschine ist fertig!', paint: 'Die Maschine hat neue Farbe!', put: 'Ins Dorf stellen', well: 'Die Arbeit in der Werkstatt ist fertig!', help: 'Vorlesen',
  // díl: [název ve 4. pádě, rod]
  parts: { chassis: ['Karosserie', 'f'], cabin: ['Kabine', 'f'], wheels: ['Räder', 'p'], spoiler: ['Spoiler', 'm'], light: ['Licht', 'n'], hull: ['Rumpf', 'm'], nose: ['Spitze', 'f'], wings: ['Flügel', 'p'], window: ['Fenster', 'n'], engine: ['Motor', 'm'], tracks: ['Ketten', 'p'], arm: ['Arm', 'm'], scoop: ['Schaufel', 'f'], trunk: ['Körper', 'm'], head: ['Kopf', 'm'], hands: ['Arme', 'p'], legs: ['Beine', 'p'], antenna: ['Antenne', 'f'], boiler: ['Kessel', 'm'], chimney: ['Schornstein', 'm'], tail: ['Heck', 'n'], rotor: ['Rotor', 'm'], skids: ['Kufen', 'p'] },
  colour: (c, g) => `${ART[g]} ${BASE[c]}${END[g]}`,
  add: (c, n) => `Nimm ${c} ${n}.`, not: (n, a, b, g) => `Nimm ${ART[g]} ${n}. Die Farbe ist nicht ${BASE[a]} und nicht ${BASE[b]}.`, same: (n, o, g, h) => `Nimm ${ART[g]} ${n}. Schau dir ${ART[h]} ${o} an und wähle dieselbe Farbe.`,
  go: (n, d) => `Fahre ${N[n]} ${D[d]}.`, loop: (a, b) => `Mach das zweimal: ein Feld ${D[a]} und ein Feld ${D[b]}.`, back: 'Fahre ein Feld zurück.',
  plural: () => 0,
  // {a|tvary podle plural}; mul4 = násobí se čtyřmi
  orders: [
    ["add", "Der Roboter hat {a|Schrauben} in der Tasche. Er findet noch {b|Schrauben}. Wie viele hat er jetzt?"],
    ["add", "Ein Zug fährt mit {a|Kisten} los. Am Bahnhof kommen noch {b|Kisten} dazu. Wie viele fahren jetzt mit?"],
    ["sub", "Die Batterie hat {a|Striche} Energie. Der Roboter verbraucht {b|Striche}. Wie viele bleiben übrig?"],
    ["sub", "Der Roboter hat {a|Räder} in der Werkstatt. Er baut {b|Räder} an Autos an. Wie viele bleiben in der Werkstatt?"],
    ["sub", "Der blaue Roboter hebt {a|Kisten}. Der rote hebt {b} weniger. Wie viele Kisten hebt der rote?"],
    ["mul", "Der Roboter hat {a|Dosen}. In jeder findet er {b|Muttern}. Wie viele Muttern sind es zusammen?"],
    ["mul4", "Jedes Auto braucht vier Räder. Der Roboter baut {a|Autos}. Wie viele Räder muss er bereitlegen?"],
    ["sub", "Eine Rakete hat drei Motoren und {a|Kisten} an Bord. Auf dem Mond lädt sie {b|Kisten} aus. Wie viele Kisten bringt sie nach Hause?"],
  ],
  // text, otázka, správná odpověď, dvě špatné
  diary: [
    ["Der Bagger hat breite Ketten statt Räder. So sinkt er nicht im Matsch ein.", "Warum hat der Bagger Ketten?", "Damit er nicht einsinkt", "Damit er schneller ist", "Damit er schöner ist"],
    ["Eine Rakete muss sehr schnell fliegen, um ins Weltall zu kommen. Am meisten Treibstoff braucht sie ganz am Anfang.", "Wann braucht die Rakete am meisten Treibstoff?", "Beim Start", "Auf dem Mond", "Beim Landen"],
    ["Der Zug fährt auf Schienen. Er kann nicht ausweichen, darum müssen Autos ihn vorlassen.", "Warum weicht der Zug dem Auto nicht aus?", "Er bleibt auf den Schienen", "Er ist zu alt", "Er hat kein Licht"],
    ["Der Saugroboter hat Sensoren. Stößt er an einen Stuhl, dreht er sich und fährt woanders hin.", "Was macht der Saugroboter am Stuhl?", "Er ändert die Richtung", "Er saugt ihn ein", "Er geht aus"],
    ["Der Hubschrauber hat oben einen großen Rotor. Er kann in der Luft an einer Stelle bleiben.", "Was kann der Hubschrauber?", "In der Luft stehen", "Unter Wasser schwimmen", "Zum Mond fliegen"],
    ["Wenn das U-Boot taucht, lässt es Wasser in die Tanks. Will es nach oben, drückt es das Wasser hinaus.", "Das U-Boot will nach oben. Was macht es mit dem Wasser?", "Es drückt es hinaus", "Es lässt es hinein", "Es trinkt es"],
    ["Das Feuerwehrauto hat Wasser, Schläuche und eine lange Leiter dabei. Die Leiter hilft, wenn es weit oben brennt.", "Es brennt im dritten Stock. Was fährt die Feuerwehr aus?", "Die Leiter", "Ein Rad", "Das Lenkrad"],
    ["Der Roboter bekommt Energie aus einer Batterie. Ist sie leer, bleibt er stehen und muss ans Ladegerät.", "Der Roboter ist mitten auf dem Weg stehen geblieben. Was braucht er?", "Neue Energie", "Ein Bad", "Neue Farbe"],
    ["Zahnräder greifen mit ihren Zähnen ineinander. Dreht sich eines nach rechts, dreht sich das daneben nach links.", "Das erste Rad dreht sich nach links. Wohin dreht sich das zweite?", "Nach rechts", "Nach links", "Gar nicht"],
    ["Der Kran hebt schwere Dinge an einem Seil. Hinten hat er ein Gewicht, damit er nicht umkippt.", "Was könnte ohne das Gewicht passieren?", "Er fällt um", "Er fliegt weg", "Er rostet"],
  ],
};
