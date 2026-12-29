// Texty robotovy dílny.
const N = ['', 'one square', 'two squares', 'three squares', 'four squares'], D = { r: 'right', l: 'left', u: 'up', d: 'down' };
export default {
  name: 'Robot workshop', about: 'Read the instructions and build machines.', kinds: { machine: 'Machine', program: 'Program', order: 'Order', diary: 'Logbook' }, garage: 'Machines in the town',
  again: 'Read it once more.', fresh: 'Let’s try a new instruction.', where: 'Where will the robot stop? Tap the square.', finger: 'Follow the program with your finger, line by line.', think: 'Is something added, taken away or repeated? You can draw it.',
  ready: 'The machine is ready!', paint: 'The machine has new paint!', put: 'Put it in the town', well: 'The workshop job is done!', help: 'Read it aloud',
  // díl: [název ve 4. pádě, rod]
  parts: { chassis: ['car body', 'x'], cabin: ['cabin', 'x'], wheels: ['wheels', 'x'], spoiler: ['spoiler', 'x'], light: ['light', 'x'], hull: ['body', 'x'], nose: ['nose', 'x'], wings: ['wings', 'x'], window: ['window', 'x'], engine: ['engine', 'x'], tracks: ['tracks', 'x'], arm: ['arm', 'x'], scoop: ['bucket', 'x'], trunk: ['body', 'x'], head: ['head', 'x'], hands: ['arms', 'x'], legs: ['legs', 'x'], antenna: ['antenna', 'x'], boiler: ['boiler', 'x'], chimney: ['chimney', 'x'], tail: ['tail', 'x'], rotor: ['rotor', 'x'], skids: ['skids', 'x'] },
  colour: c => c,
  add: (c, n) => `Add the ${c} ${n}.`, not: (n, a, b) => `Add the ${n}. The colour is not ${a} and not ${b}.`, same: (n, o) => `Add the ${n}. Look at the ${o} and choose the same colour.`,
  go: (n, d) => `Go ${N[n]} ${D[d]}.`, loop: (a, b) => `Do this twice: one square ${D[a]} and one square ${D[b]}.`, back: 'Go back one square.',
  plural: () => 0,
  // {a|tvary podle plural}; mul4 = násobí se čtyřmi
  orders: [
    ["add", "The robot has {a|screws} in his pocket. He finds {b|more screws}. How many does he have now?"],
    ["add", "A train carries {a|boxes}. At the station it takes on {b|more boxes}. How many does it carry now?"],
    ["sub", "The battery has {a|bars} of energy. The robot uses up {b|bars}. How many are left?"],
    ["sub", "The robot has {a|wheels} in the workshop. He fits {b|wheels} on cars. How many stay in the workshop?"],
    ["sub", "The blue robot lifts {a|boxes}. The red one lifts {b|fewer}. How many boxes does the red one lift?"],
    ["mul", "The robot has {a|tins}. In each one he finds {b|bolts}. How many bolts does he have altogether?"],
    ["mul4", "Every car needs four wheels. The robot is building {a|cars}. How many wheels must he get ready?"],
    ["sub", "A rocket has three engines and carries {a|boxes}. It unloads {b|boxes} on the Moon. How many boxes does it bring home?"],
  ],
  // text, otázka, správná odpověď, dvě špatné
  diary: [
    ["A digger has wide tracks instead of wheels. They stop it from sinking into mud.", "Why does a digger have tracks?", "So it doesn’t sink", "So it goes faster", "So it looks nicer"],
    ["A rocket must fly very fast to get into space. It uses the most fuel right at the start.", "When does a rocket use the most fuel?", "At lift-off", "On the Moon", "When landing"],
    ["A train runs on rails. It cannot swerve, so cars must let it go first.", "Why doesn’t a train swerve round a car?", "It stays on the rails", "It is too old", "It has no lights"],
    ["A robot vacuum has sensors. When it bumps into a chair, it turns and goes another way.", "What does the vacuum do at a chair?", "Changes direction", "Sucks it up", "Switches off"],
    ["A helicopter has a big rotor on top. It can stay in one place in the air.", "What can a helicopter do?", "Hover in the air", "Swim under water", "Fly to the Moon"],
    ["When a submarine dives, it lets water into its tanks. When it wants to go up, it pushes the water out.", "The submarine wants to go up. What does it do with the water?", "Pushes it out", "Lets it in", "Drinks it"],
    ["A fire engine carries water, hoses and a long ladder. The ladder helps when the fire is high up.", "There is a fire on the third floor. What do the firefighters raise?", "The ladder", "A wheel", "The steering wheel"],
    ["A robot gets energy from a battery. When it is flat, the robot stops and needs a charger.", "The robot stopped halfway. What does it need?", "Charging", "Washing", "Painting"],
    ["Gear wheels fit together with their teeth. When one turns right, the one next to it turns left.", "The first wheel turns left. Which way does the second one turn?", "Right", "Left", "It doesn’t turn"],
    ["A crane lifts heavy things on a cable. It has a weight at the back so it doesn’t tip over.", "What could happen without the weight?", "It would fall", "It would fly off", "It would rust"],
  ],
};
