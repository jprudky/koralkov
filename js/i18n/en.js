const O = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = n => n < 20 ? O[n] : n === 100 ? 'one hundred' : T[Math.floor(n / 10)] + (n % 10 ? '-' + O[n % 10] : '');

export default {
  name: 'English', locale: 'en-GB', words,
  sign: { add: '+', sub: '−', mul: '×' },
  spoken: { add: (a, b) => `${a} plus ${b}`, sub: (a, b) => `${a} minus ${b}`, mul: (a, b) => `${a} times ${b}` },
  games: {
    add: { name: 'Addition', about: 'Put two piles together.', levels: ['Put together', 'Swap for a ten', 'In my head'] },
    sub: { name: 'Subtraction', about: 'Feed the dragon and see how many beads are left.', levels: ['Feed', 'Break a ten', 'In my head'] },
    mul: { name: 'Multiplication', about: 'Build rows from equal bars.', levels: ['Build', 'Turn', 'In my head'] },
  },
  language: 'Language', upTo: 'Numbers to', tables: 'Times tables',
  parents: 'Parents (hold)', treasure: 'Dragon treasure', treasureEmpty: 'Every answer adds one golden bead.',
  dragonAria: n => `The dragon has ${n} of 9 bead spikes`,
  home: 'Home', soundOff: 'Turn sound off', soundOn: 'Turn sound on', readAria: 'Read the problem aloud', del: 'Delete', ok: 'Done', next: 'Next',
  stepAria: (i, n) => `Problem ${i} of ${n}`,
  headStart: 'How much is it? You can take the beads any time.', takeBeads: 'Take the beads',
  correct: (s, n) => `Yes! ${s} is ${n}.`,
  notYetBeads: 'Not yet. The beads will help.', notYetCount: 'Not yet. Let’s count together.', typeCount: 'Type the number we counted.',
  newSpine: 'The dragon has a new spike!', allSpines: 'The dragon has all nine spikes!', grew: 'The treasure has grown',
  goldTotal: n => `The treasure has ${n} golden ${n === 1 ? 'bead' : 'beads'}.`,
  swapped: 'Ten ones were swapped for a ten.', toDragon: 'See the dragon', again: 'Play again',
  pTitle: 'For parents', pBack: 'Back to the game', pHow: 'How it is going', pGame: 'Game', pSolved: 'Problems solved', pFirst: 'Right first time', pNone: 'nothing yet',
  pWrong: 'Not right the first time', pNoWrong: 'No mistakes yet.', pTables: 'Times tables to practise', pProgress: 'Progress', pLocal: 'Saved on this device only.',
  pErase: 'Erase progress', pSure: 'Really erase the spikes and treasure?',
  tensAria: n => `Tens: ${n}`, unitsAria: n => `Ones: ${n}`, moveTens: 'Move the tens', moveUnits: 'Move the ones',
  addStart: 'Tap the second pile to move it to the first.', addSwap: 'You have at least ten ones. Tap them to swap ten for a bar.', addDone: 'Done. How many beads are there altogether?',
  want: n => `I want ${n}`, left: n => `${n} more`, full: 'Yum, thank you!',
  tensFirst: 'Start with the tens. Tap a bar and the dragon will eat it.', unitsFirst: 'Tap the ones to feed the dragon.', noUnits: 'No ones left. Tap a ten to break it.',
  oneByOne: 'Now feed one bead at a time.', tooMuch: 'A whole ten is too much. You have enough ones, so use them.', broke: 'One ten makes ten ones. Keep feeding.', subDone: 'The dragon is full. How many beads are left?',
  mulStart: (n, k) => `Tap to build ${n} rows of ${k}.`,
  rowNow: (i, n, k) => `Row ${i} of ${n}, with ${k} in each.`, rowsAria: (n, k) => `Rows: ${n}, beads in each: ${k}`,
  mulDone: 'The rows are ready. How many beads are there altogether?', turnFirst: 'The rectangle is ready. Turn it and see what changes.', turn: 'Turn',
  turned: (x, y) => `Now it is ${x} times ${y}. The number of beads is the same. How many?`,
};
