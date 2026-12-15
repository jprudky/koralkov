const O = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const T = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const words = n => n < 30 ? O[n] : n === 100 ? 'cien' : T[Math.floor(n / 10)] + (n % 10 ? ' y ' + O[n % 10] : '');

export default {
  name: 'Español', locale: 'es-ES', words,
  sign: { add: '+', sub: '−', mul: '×' },
  spoken: { add: (a, b) => `${a} más ${b}`, sub: (a, b) => `${a} menos ${b}`, mul: (a, b) => `${a} por ${b}` },
  games: {
    add: { name: 'Suma', about: 'Junta dos montones en uno.', levels: ['Juntar', 'Canjear', 'De cabeza'] },
    sub: { name: 'Resta', about: 'Da de comer al dragón y mira cuántas cuentas quedan.', levels: ['Dar de comer', 'Deshacer', 'De cabeza'] },
    mul: { name: 'Multiplicación', about: 'Construye filas con barras iguales.', levels: ['Construir', 'Girar', 'De cabeza'] },
  },
  language: 'Idioma', upTo: 'Números hasta', tables: 'Tablas',
  parents: 'Padres (mantener)', treasure: 'Tesoro del dragón', treasureEmpty: 'Cada ejercicio añade una cuenta dorada.',
  dragonAria: n => `El dragón tiene ${n} de 9 púas de cuentas`,
  home: 'Inicio', soundOff: 'Quitar el sonido', soundOn: 'Activar el sonido', readAria: 'Leer la operación', del: 'Borrar', ok: 'Listo', next: 'Siguiente',
  stepAria: (i, n) => `Ejercicio ${i} de ${n}`,
  headStart: '¿Cuánto es? Puedes usar las cuentas cuando quieras.', takeBeads: 'Usar las cuentas',
  correct: (s, n) => `¡Sí! ${s} son ${n}.`,
  notYetBeads: 'Todavía no. Las cuentas te ayudarán.', notYetCount: 'Todavía no. Vamos a contar juntos.', typeCount: 'Escribe cuántas hemos contado.',
  newSpine: '¡El dragón tiene una púa nueva!', allSpines: '¡El dragón tiene sus nueve púas!', grew: 'El tesoro ha crecido',
  goldTotal: n => `En el tesoro hay ${n} ${n === 1 ? 'cuenta dorada' : 'cuentas doradas'}.`,
  swapped: 'Diez unidades se han canjeado por una decena.', toDragon: 'Ver al dragón', again: 'Otra vez',
  pTitle: 'Para padres', pBack: 'Volver al juego', pHow: 'Cómo va', pGame: 'Juego', pSolved: 'Ejercicios resueltos', pFirst: 'Bien a la primera', pNone: 'nada todavía',
  pWrong: 'Lo que no salió a la primera', pNoWrong: 'Ningún error todavía.', pTables: 'Tablas que practicamos', pProgress: 'Progreso', pLocal: 'Se guarda solo en este dispositivo.',
  pErase: 'Borrar el progreso', pSure: '¿Borrar de verdad las púas y el tesoro?',
  tensAria: n => `Decenas: ${n}`, unitsAria: n => `Unidades: ${n}`, moveTens: 'Pasar las decenas', moveUnits: 'Pasar las unidades',
  addStart: 'Toca el segundo montón para juntarlo con el primero.', addSwap: 'Tienes al menos diez unidades. Tócalas y cambia diez por una decena.', addDone: 'Listo. ¿Cuántas cuentas hay en total?',
  want: n => `Quiero ${n}`, left: n => `Faltan ${n}`.replace(/^Faltan 1$/, 'Falta 1'), full: '¡Ñam, gracias!',
  tensFirst: 'Empieza por las decenas. Toca una barra y el dragón se la comerá.', unitsFirst: 'Toca las unidades y da de comer al dragón.', noUnits: 'No quedan unidades. Toca una decena para deshacerla.',
  oneByOne: 'Ahora dale las cuentas de una en una.', tooMuch: 'Una decena entera es demasiado. Tienes bastantes unidades, usa esas.', broke: 'Una decena son diez unidades. Sigue dándole.', subDone: 'El dragón está lleno. ¿Cuántas cuentas quedan?',
  mulStart: (n, k) => `Toca y construye ${n} filas de ${k}.`,
  rowNow: (i, n, k) => `Fila ${i} de ${n}, con ${k} en cada una.`, rowsAria: (n, k) => `Filas: ${n}, cuentas en cada una: ${k}`,
  mulDone: 'Las filas están listas. ¿Cuántas cuentas hay en total?', turnFirst: 'El rectángulo está listo. Gíralo y mira qué cambia.', turn: 'Girar',
  turned: (x, y) => `Ahora es ${x} por ${y}. Hay las mismas cuentas. ¿Cuántas?`,
};
