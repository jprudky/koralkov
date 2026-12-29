// Texty robotovy dílny.
const N = ['', 'una casilla', 'dos casillas', 'tres casillas', 'cuatro casillas'], D = { r: 'a la derecha', l: 'a la izquierda', u: 'hacia arriba', d: 'hacia abajo' };
const C = { red: { m: 'rojo', f: 'roja', p: 'rojos', q: 'rojas' }, blue: { m: 'azul', f: 'azul', p: 'azules', q: 'azules' }, green: { m: 'verde', f: 'verde', p: 'verdes', q: 'verdes' }, yellow: { m: 'amarillo', f: 'amarilla', p: 'amarillos', q: 'amarillas' } };
export default {
  name: 'El taller del robot', about: 'Lee las instrucciones y construye máquinas.', kinds: { machine: 'Máquina', program: 'Programa', order: 'Encargo', diary: 'Cuaderno' }, garage: 'Máquinas en el pueblo',
  again: 'Léelo otra vez.', fresh: 'Probamos con otra instrucción.', where: '¿Adónde llega el robot? Toca la casilla.', finger: 'Sigue el programa con el dedo, línea a línea.', think: '¿Se añade algo, se quita o se repite? Puedes dibujarlo.',
  ready: '¡La máquina está lista!', paint: '¡La máquina tiene pintura nueva!', put: 'Ponerla en el pueblo', well: '¡Trabajo terminado en el taller!', help: 'Leer en voz alta',
  // díl: [název ve 4. pádě, rod]
  parts: { chassis: ['la carrocería', 'f'], cabin: ['la cabina', 'f'], wheels: ['las ruedas', 'q'], spoiler: ['el alerón', 'm'], light: ['la luz', 'f'], hull: ['el fuselaje', 'm'], nose: ['la punta', 'f'], wings: ['las alas', 'q'], window: ['la ventana', 'f'], engine: ['el motor', 'm'], tracks: ['las orugas', 'q'], arm: ['el brazo', 'm'], scoop: ['la pala', 'f'], trunk: ['el cuerpo', 'm'], head: ['la cabeza', 'f'], hands: ['los brazos', 'p'], legs: ['las piernas', 'q'], antenna: ['la antena', 'f'], boiler: ['la caldera', 'f'], chimney: ['la chimenea', 'f'], tail: ['la cola', 'f'], rotor: ['la hélice', 'f'], skids: ['los patines', 'p'] },
  colour: (c, g) => C[c][g],
  add: (c, n) => `Añade ${n} ${c}.`, not: (n, a, b) => `Añade ${n}. El color no es ${C[a].m} ni ${C[b].m}.`, same: (n, o) => `Añade ${n}. Mira ${o} y elige el mismo color.`,
  go: (n, d) => `Avanza ${N[n]} ${D[d]}.`, loop: (a, b) => `Haz esto dos veces: una casilla ${D[a]} y una casilla ${D[b]}.`, back: 'Retrocede una casilla.',
  plural: () => 0,
  // {a|tvary podle plural}; mul4 = násobí se čtyřmi
  orders: [
    ["add", "El robot tiene {a|tornillos} en el bolsillo. Encuentra {b|tornillos} más. ¿Cuántos tiene ahora?"],
    ["add", "Un tren lleva {a|cajas}. En la estación carga {b|cajas} más. ¿Cuántas lleva ahora?"],
    ["sub", "La batería tiene {a|rayas} de energía. El robot gasta {b|rayas}. ¿Cuántas quedan?"],
    ["sub", "El robot tiene {a|ruedas} en el taller. Pone {b|ruedas} en los coches. ¿Cuántas quedan en el taller?"],
    ["sub", "El robot azul levanta {a|cajas}. El rojo levanta {b} menos. ¿Cuántas cajas levanta el rojo?"],
    ["mul", "El robot tiene {a|cajas}. En cada una encuentra {b|tuercas}. ¿Cuántas tuercas tiene en total?"],
    ["mul4", "Cada coche necesita cuatro ruedas. El robot construye {a|coches}. ¿Cuántas ruedas debe preparar?"],
    ["sub", "Un cohete tiene tres motores y lleva {a|cajas}. En la Luna descarga {b|cajas}. ¿Cuántas cajas trae a casa?"],
  ],
  // text, otázka, správná odpověď, dvě špatné
  diary: [
    ["La excavadora tiene orugas anchas en lugar de ruedas. Así no se hunde en el barro.", "¿Por qué tiene orugas la excavadora?", "Para no hundirse", "Para ir más rápido", "Para ser más bonita"],
    ["Un cohete tiene que volar muy rápido para llegar al espacio. Gasta más combustible justo al principio.", "¿Cuándo gasta más combustible el cohete?", "Al despegar", "En la Luna", "Al aterrizar"],
    ["El tren va por raíles. No puede apartarse, por eso los coches le dejan pasar.", "¿Por qué el tren no se aparta de un coche?", "Sigue los raíles", "Es muy viejo", "No tiene luces"],
    ["El robot aspirador tiene sensores. Cuando choca con una silla, gira y va por otro lado.", "¿Qué hace el aspirador ante una silla?", "Cambia de dirección", "La aspira", "Se apaga"],
    ["El helicóptero tiene una hélice grande arriba. Puede quedarse quieto en el aire.", "¿Qué sabe hacer el helicóptero?", "Quedarse en el aire", "Nadar bajo el agua", "Volar a la Luna"],
    ["Cuando el submarino baja, llena sus tanques de agua. Cuando quiere subir, echa el agua fuera.", "El submarino quiere subir. ¿Qué hace con el agua?", "La echa fuera", "La deja entrar", "Se la bebe"],
    ["El camión de bomberos lleva agua, mangueras y una escalera larga. La escalera ayuda cuando el fuego está muy alto.", "Hay fuego en el tercer piso. ¿Qué suben los bomberos?", "La escalera", "Una rueda", "El volante"],
    ["El robot saca energía de una batería. Cuando se gasta, el robot se para y necesita el cargador.", "El robot se ha parado a mitad de camino. ¿Qué necesita?", "Cargarse", "Lavarse", "Pintarse"],
    ["Los engranajes encajan con sus dientes. Si uno gira a la derecha, el de al lado gira a la izquierda.", "El primero gira a la izquierda. ¿Hacia dónde gira el segundo?", "A la derecha", "A la izquierda", "No gira"],
    ["La grúa levanta cosas pesadas con un cable. Detrás lleva un peso para no volcar.", "¿Qué podría pasar sin ese peso?", "Se caería", "Saldría volando", "Se oxidaría"],
  ],
};
