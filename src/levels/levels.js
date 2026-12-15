// Level definitions.
//
// Coordinates are in TILES.  (0,0) is top-left.  Levels are 20 tiles tall and
// the camera is locked vertically.
//
//   ground   [x, w, topRow]   solid from topRow down to the bottom of the level
//   blocks   [x, y, w, h, 'kind']   solid rectangles floating in the air
//   plats    [x, y, w, 'kind']      one-way / moving platforms
//   spikes   [x, y, w]              hazards (y = row the spikes sit on)
//   water    [x, y, w, h]           swimmable volume
//   crates   [x, y]                 breakable
//   enemies  [x, y, type, opts?]    y = row where their feet rest
//   items    [x, y, type]           'spark' | 'bigspark' | 'health' | 'shard'
//   lore     [x, y, id]
//   cp       [x, y]                 checkpoint lantern
//   npc      [x, y, id]
//   signs    [x, y, text]
//   decor    [x, y, type]           optional hand-placed scenery
//   goal     [x, y]                 exit door
//   boss     [x, y, id]             boss spawn (level ends when it dies)

const GROUND_TOP = 16

const L = (o) => ({
  h: 20,
  groundTop: GROUND_TOP,
  ...o,
})

export const LEVELS = [
  // =====================================================================
  // WORLD 1 - BOSQUE DE RAÍZ
  // =====================================================================
  L({
    id: 1, world: 1, name: 'Bosque de Raíz', theme: 'forest',
    w: 178, start: [3, 15], goal: [171, 15],
    hint: 'flechas para moverte · espacio para saltar · x para golpear',
    ground: [
      [0, 18, 16], [21, 12, 16], [36, 10, 16], [49, 8, 16],
      [59, 14, 16], [76, 6, 16], [85, 14, 16], [102, 8, 16],
      [113, 12, 16], [128, 7, 16], [138, 10, 16], [151, 27, 16],
    ],
    plats: [
      [19, 14, 2, 'wood'], [46, 14, 3, 'wood'],
      [73, 14, 3, 'wood', { move: 'x', dist: 2, time: 2600 }],
      [99, 14, 3, 'wood'],
      [125, 14, 3, 'wood', { move: 'y', dist: 2, time: 2200 }],
      [148, 14, 2, 'wood'],
      [11, 14, 3, 'wood'], [41, 14, 3, 'wood'], [63, 14, 3, 'wood'],
      [93, 14, 3, 'wood'], [116, 14, 3, 'wood'], [141, 14, 3, 'wood'],
      [157, 13, 3, 'wood'],
    ],
    blocks: [
      [41, 15, 1, 1, 'wood'], [111, 15, 1, 1, 'wood'],
    ],
    spikes: [[26, 15, 2], [55, 15, 2], [91, 15, 2], [119, 15, 3], [145, 15, 2]],
    crates: [[8, 15], [9, 15], [30, 15], [65, 15], [66, 14], [108, 15], [142, 15]],
    enemies: [
      [14, 15, 'broto'], [24, 15, 'broto'], [39, 15, 'broto'],
      [52, 15, 'saltarin'], [62, 15, 'broto'], [64, 15, 'broto'],
      [80, 15, 'saltarin'], [88, 15, 'broto'], [105, 15, 'broto'],
      [116, 15, 'saltarin'], [118, 15, 'broto'], [140, 15, 'broto'],
      [154, 15, 'broto'], [158, 15, 'saltarin'],
    ],
    items: [
      [6, 14, 'spark'], [7, 14, 'spark'], [12, 13, 'spark'], [13, 13, 'spark'],
      [19, 13, 'spark'], [20, 13, 'spark'], [32, 15, 'spark'], [33, 15, 'spark'],
      [36, 15, 'spark'], [42, 13, 'spark'], [43, 13, 'spark'], [47, 13, 'spark'],
      [57, 15, 'spark'], [58, 15, 'spark'], [64, 13, 'bigspark'], [75, 13, 'bigspark'],
      [81, 15, 'spark'], [89, 14, 'spark'], [94, 13, 'spark'], [95, 13, 'spark'],
      [100, 13, 'spark'], [106, 15, 'health'], [117, 13, 'spark'], [118, 13, 'spark'],
      [126, 13, 'spark'], [127, 13, 'spark'], [139, 15, 'spark'], [142, 13, 'spark'],
      [149, 13, 'spark'], [160, 15, 'bigspark'],
    ],
    lore: [[41, 14, 'lore1'], [111, 14, 'lore2']],
    cp: [[23, 15], [77, 15], [130, 15]],
    npc: [[9, 15, 'tilo']],
    signs: [[4, 15, 'Tilo: el farol todavía tiene chispa.\nMientras haya una, hay camino.']],
    decor: [],
    boss: [166, 15, 'raiz'],
  }),

  // =====================================================================
  // WORLD 2 - CAÑÓN DE OCRE
  // =====================================================================
  L({
    id: 2, world: 2, name: 'Cañón de Ocre', theme: 'canyon',
    w: 190, start: [3, 15], goal: [183, 15],
    hint: 'doble salto desbloqueado: saltá otra vez en el aire',
    ground: [
      [0, 16, 16], [20, 10, 15], [34, 8, 16], [46, 6, 14],
      [56, 12, 16], [72, 8, 15], [84, 10, 16], [98, 14, 13],
      [118, 8, 16], [130, 12, 15], [146, 8, 16], [158, 6, 14],
      [168, 22, 16],
    ],
    plats: [
      [17, 13, 2, 'stone'], [32, 14, 2, 'stone', { move: 'x', dist: 4, time: 3000 }],
      [43, 12, 3, 'stone'], [53, 13, 2, 'stone'],
      [65, 12, 3, 'stone', { move: 'y', dist: 3, time: 2400 }],
      [70, 13, 2, 'stone'],
      [81, 12, 2, 'stone'], [95, 11, 3, 'stone'],
      [109, 12, 2, 'stone'], [114, 13, 2, 'stone', { move: 'x', dist: 3, time: 2600 }],
      [127, 13, 3, 'stone'], [143, 12, 2, 'stone'], [155, 12, 2, 'stone'],
      [165, 13, 2, 'stone'],
    ],
    blocks: [
      [27, 12, 2, 3, 'stone'], [91, 12, 1, 4, 'stone'], [166, 12, 1, 4, 'stone'],
      [136, 11, 3, 1, 'stone'],
    ],
    spikes: [[24, 15, 2], [39, 15, 2], [60, 15, 3], [88, 15, 2], [104, 15, 2],
    [123, 15, 3], [141, 15, 2], [154, 15, 2]],
    crates: [[10, 15], [11, 15], [58, 15], [59, 15], [86, 15], [132, 14], [133, 14]],
    enemies: [
      [8, 15, 'broto'], [13, 15, 'volador', { y: 11 }], [22, 14, 'broto'],
      [29, 15, 'escupidor'], [37, 15, 'saltarin'], [50, 13, 'volador', { y: 10 }],
      [57, 15, 'broto'], [62, 15, 'escupidor'], [75, 14, 'saltarin'],
      [86, 15, 'broto'], [92, 15, 'volador', { y: 10 }], [100, 12, 'broto'],
      [110, 15, 'escupidor'], [121, 15, 'broto'], [124, 15, 'saltarin'],
      [133, 14, 'broto'], [147, 15, 'volador', { y: 10 }], [150, 15, 'saltarin'],
      [161, 13, 'broto'], [172, 15, 'volador', { y: 11 }], [176, 15, 'broto'],
    ],
    items: [
      [6, 14, 'spark'], [17, 12, 'spark'], [18, 12, 'spark'], [26, 11, 'spark'],
      [32, 13, 'spark'], [33, 13, 'spark'], [43, 11, 'spark'], [44, 11, 'spark'],
      [55, 12, 'spark'], [65, 11, 'bigspark'], [70, 12, 'spark'], [81, 11, 'spark'],
      [95, 10, 'spark'], [96, 10, 'spark'], [109, 11, 'spark'], [114, 12, 'bigspark'],
      [127, 12, 'spark'], [128, 12, 'spark'], [136, 10, 'spark'], [143, 11, 'spark'],
      [155, 11, 'spark'], [162, 13, 'health'], [165, 12, 'spark'], [173, 14, 'bigspark'],
    ],
    lore: [[27, 11, 'lore3'], [98, 12, 'lore4']],
    cp: [[36, 15], [84, 15], [131, 14]],
    npc: [[7, 15, 'tilo']],
    signs: [[14, 15, 'Cartel: "Cañón de Ocre. Cuidado con el viento.\nEl viento sube; los pies no."']],
    boss: [186, 15, 'wasp'],
  }),

  // =====================================================================
  // WORLD 3 - CIÉNAGA DE MUSGO
  // =====================================================================
  L({
    id: 3, world: 3, name: 'Ciénaga de Musgo', theme: 'swamp',
    w: 196, start: [3, 15], goal: [189, 15],
    hint: 'impulso con Shift: atravesá pinchos y enemigos',
    ground: [
      [0, 20, 16], [24, 8, 16], [36, 16, 15], [56, 10, 16],
      [70, 14, 16], [88, 8, 16], [100, 18, 15], [122, 10, 16],
      [136, 14, 16], [154, 10, 16], [168, 28, 16],
    ],
    water: [
      [30, 13, 6, 3], [84, 14, 4, 2], [118, 13, 4, 3], [150, 14, 4, 2],
    ],
    plats: [
      [21, 13, 2, 'wood'], [34, 12, 2, 'wood'], [53, 13, 3, 'wood'],
      [67, 13, 2, 'wood', { move: 'y', dist: 3, time: 2200 }],
      [86, 13, 2, 'wood'], [97, 12, 3, 'wood', { move: 'x', dist: 4, time: 2800 }],
      [119, 12, 2, 'wood'], [133, 13, 3, 'wood'],
      [151, 12, 2, 'wood'], [164, 13, 3, 'wood'],
    ],
    blocks: [
      [12, 11, 4, 1, 'wood'], [45, 12, 3, 1, 'wood'], [60, 11, 2, 1, 'wood'],
      [76, 12, 4, 1, 'wood'], [108, 11, 4, 1, 'wood'], [143, 12, 3, 1, 'wood'],
      [176, 12, 2, 1, 'wood'],
    ],
    spikes: [[17, 15, 3], [40, 14, 2], [58, 15, 2], [74, 15, 2], [104, 14, 3],
    [126, 15, 2], [140, 15, 3], [158, 15, 2], [172, 15, 2]],
    crates: [[7, 15], [8, 15], [47, 11], [48, 11], [111, 10], [112, 10], [137, 15]],
    enemies: [
      [6, 15, 'broto'], [13, 10, 'volador', { y: 9 }], [26, 15, 'perseguidor'],
      [37, 14, 'broto'], [50, 14, 'saltarin'], [62, 15, 'bomba'],
      [72, 15, 'perseguidor'], [78, 11, 'escupidor'], [90, 15, 'broto'],
      [102, 14, 'acorazado'], [110, 10, 'volador', { y: 9 }], [124, 15, 'perseguidor'],
      [138, 15, 'bomba'], [145, 11, 'saltarin'], [160, 15, 'acorazado'],
      [170, 15, 'broto'], [178, 15, 'perseguidor'],
    ],
    items: [
      [5, 14, 'spark'], [12, 10, 'spark'], [13, 10, 'spark'], [21, 12, 'spark'],
      [34, 11, 'bigspark'], [45, 11, 'spark'], [46, 11, 'spark'], [53, 12, 'spark'],
      [60, 10, 'spark'], [67, 12, 'bigspark'], [76, 11, 'spark'], [86, 12, 'spark'],
      [97, 11, 'spark'], [98, 11, 'spark'], [108, 10, 'health'], [119, 11, 'spark'],
      [133, 12, 'spark'], [134, 12, 'spark'], [143, 11, 'spark'], [151, 11, 'bigspark'],
      [164, 12, 'spark'], [176, 11, 'spark'], [182, 14, 'spark'],
    ],
    lore: [[12, 10, 'lore5'], [76, 11, 'lore6'], [108, 10, 'lore7']],
    cp: [[38, 14], [90, 15], [138, 15]],
    npc: [[8, 15, 'ocre']],
    signs: [[15, 15, 'Maese Ocre: "El agua no borra el color.\nLo guarda. Por eso hay que bucear."']],
    boss: [192, 15, 'ceniza'],
  }),

  // =====================================================================
  // WORLD 4 - EL MUNDO SIN COLOR  (grey / 1-bit / lantern)
  // =====================================================================
  L({
    id: 4, world: 4, name: 'El Mundo sin Color', theme: 'mono',
    w: 168, start: [3, 15], goal: [161, 15],
    hint: 'el farol revela: lo que no está iluminado no existe todavía',
    dark: true,
    ground: [
      [0, 14, 16], [18, 10, 16], [32, 8, 15], [44, 12, 16],
      [60, 10, 16], [74, 14, 15], [92, 8, 16], [104, 12, 16],
      [120, 10, 16], [134, 8, 15], [146, 16, 16],
    ],
    plats: [
      [15, 13, 2, 'rock'], [30, 12, 2, 'rock'], [42, 13, 2, 'rock'],
      [58, 13, 2, 'rock', { move: 'y', dist: 2, time: 2600 }],
      [72, 12, 3, 'rock'], [90, 12, 2, 'rock'],
      [102, 13, 2, 'rock', { move: 'x', dist: 3, time: 2800 }],
      [118, 12, 2, 'rock'], [132, 12, 3, 'rock'], [144, 13, 2, 'rock'],
    ],
    // ghost platforms only collide while lit
    ghost: [
      [24, 12, 3], [36, 11, 3], [50, 12, 2], [66, 11, 3],
      [82, 12, 2], [96, 11, 3], [110, 12, 3], [126, 11, 2], [140, 12, 3],
    ],
    spikes: [[12, 15, 2], [39, 14, 2], [56, 15, 2], [70, 15, 2], [100, 15, 2],
    [115, 15, 2], [130, 14, 2], [153, 15, 2]],
    crates: [],
    enemies: [
      [8, 15, 'arania'], [22, 15, 'eco'], [34, 14, 'arania'], [47, 15, 'eco'],
      [62, 15, 'arania'], [78, 14, 'eco'], [84, 15, 'arania'], [106, 15, 'eco'],
      [122, 15, 'arania'], [136, 14, 'eco'], [150, 15, 'arania'],
    ],
    items: [
      [6, 14, 'spark'], [15, 12, 'spark'], [24, 11, 'spark'], [30, 11, 'bigspark'],
      [36, 10, 'spark'], [42, 12, 'spark'], [50, 11, 'spark'], [58, 12, 'spark'],
      [66, 10, 'bigspark'], [72, 11, 'spark'], [82, 11, 'spark'], [90, 11, 'health'],
      [96, 10, 'spark'], [102, 12, 'spark'], [110, 11, 'spark'], [118, 11, 'spark'],
      [126, 10, 'spark'], [132, 11, 'bigspark'], [140, 11, 'spark'], [144, 12, 'spark'],
      [155, 14, 'spark'],
    ],
    lore: [[30, 11, 'lore8'], [96, 10, 'lore9']],
    cp: [[36, 14], [92, 15], [134, 14]],
    npc: [[7, 15, 'custodia']],
    signs: [[13, 15, 'La Custodia no habla. Señala el farol\ny después el suelo que todavía no está.']],
    boss: [165, 15, 'vacio'],
  }),

  // =====================================================================
  // WORLD 5 - LA GRIETA DEL PRISMA
  // =====================================================================
  L({
    id: 5, world: 5, name: 'La Grieta del Prisma', theme: 'prism',
    w: 210, start: [3, 15], goal: [202, 15],
    hint: 'todo junto. el prisma está arriba.',
    ground: [
      [0, 14, 16], [18, 8, 15], [30, 10, 16], [44, 6, 14],
      [54, 10, 16], [68, 8, 13], [82, 12, 16], [98, 10, 15],
      [114, 8, 16], [126, 12, 14], [142, 8, 16], [154, 10, 15],
      [168, 8, 16], [180, 30, 16],
    ],
    water: [[24, 13, 4, 3], [60, 14, 5, 2], [108, 14, 6, 2]],
    plats: [
      [16, 13, 2, 'crystal'], [27, 12, 2, 'crystal'], [42, 12, 2, 'crystal'],
      [52, 13, 2, 'crystal', { move: 'x', dist: 4, time: 2400 }],
      [65, 12, 2, 'crystal'], [80, 13, 2, 'crystal'],
      [95, 12, 2, 'crystal', { move: 'y', dist: 3, time: 2000 }],
      [104, 11, 2, 'crystal'], [110, 13, 2, 'crystal'], [122, 12, 2, 'crystal'],
      [139, 13, 2, 'crystal'], [152, 12, 2, 'crystal', { move: 'x', dist: 3, time: 2200 }],
      [164, 13, 2, 'crystal'], [177, 12, 2, 'crystal'],
    ],
    blocks: [
      [8, 11, 3, 1, 'crystal'], [36, 12, 2, 4, 'crystal'], [74, 11, 3, 1, 'crystal'],
      [90, 12, 1, 4, 'crystal'], [134, 11, 3, 1, 'crystal'], [160, 12, 2, 4, 'crystal'],
      [186, 12, 2, 1, 'crystal'],
    ],
    spikes: [[11, 15, 2], [34, 15, 2], [48, 13, 2], [56, 15, 3], [78, 15, 2],
    [88, 15, 2], [102, 14, 2], [120, 15, 3], [138, 15, 2], [150, 14, 2],
    [162, 15, 3], [174, 15, 2]],
    crates: [[6, 15], [7, 15], [70, 15], [128, 14], [129, 14]],
    enemies: [
      [6, 14, 'broto'], [12, 10, 'volador', { y: 9 }], [20, 14, 'saltarin'],
      [32, 15, 'perseguidor'], [38, 15, 'espora'], [39, 15, 'espora'], [40, 15, 'espora'],
      [45, 13, 'escupidor'], [58, 15, 'acorazado'], [72, 12, 'bomba'],
      [84, 15, 'cristal'], [100, 14, 'saltarin'], [110, 15, 'perseguidor'],
      [118, 15, 'espora'], [119, 15, 'espora'], [130, 13, 'volador', { y: 9 }],
      [144, 15, 'acorazado'], [156, 14, 'cristal'], [170, 15, 'bomba'],
      [181, 15, 'perseguidor'], [190, 15, 'saltarin'], [194, 15, 'volador', { y: 11 }],
    ],
    items: [
      [5, 13, 'spark'], [8, 10, 'spark'], [9, 10, 'spark'], [16, 12, 'spark'],
      [24, 12, 'bigspark'], [27, 11, 'spark'], [42, 11, 'spark'], [52, 12, 'spark'],
      [65, 11, 'bigspark'], [74, 10, 'spark'], [75, 10, 'spark'], [80, 12, 'spark'],
      [95, 11, 'spark'], [104, 10, 'bigspark'], [122, 11, 'spark'], [134, 10, 'spark'],
      [139, 12, 'spark'], [152, 11, 'spark'], [164, 12, 'health'], [177, 11, 'spark'],
      [186, 11, 'spark'], [196, 14, 'bigspark'],
    ],
    lore: [[8, 10, 'lore10'], [74, 10, 'lore11'], [134, 10, 'lore12']],
    cp: [[30, 15], [82, 15], [142, 15]],
    npc: [[5, 14, 'iris']],
    signs: [],
    boss: [206, 15, 'silencio'],
  }),
]

export const LORE = {
  lore1: {
    title: 'Pergamino I - La noche del estallido',
    text: 'El Prisma no se rompió de golpe. Se agrietó despacio, como un vaso\nque alguien aprieta sin querer. Iris estuvo toda la noche abrazada a él\npara que no se abriera. No alcanzó.',
  },
  lore2: {
    title: 'Pergamino II - Sobre los faroles',
    text: 'Un farol no da luz para uno. Da luz para que los demás se animen a\nencender el suyo. Eso me lo enseñó Iris antes de que se fuera.\nLo escribo acá para no olvidarlo.',
  },
  lore3: {
    title: 'Pergamino III - Ocre, pintor ciego',
    text: 'Cuando perdí la vista dejé de pintar paisajes. Ahora pinto lo que\nrecuerdo del color: el rojo de una frutilla, el verde de después de la\nlluvia. Al final el color también se puede recordar.',
  },
  lore4: {
    title: 'Pergamino IV - El viento del cañón',
    text: 'Dicen que el viento que sube en el cañón es el Prisma respirando.\nYo creo que es Iris: todavía respira, todavía sostiene algo allá arriba.',
  },
  lore5: {
    title: 'Pergamino V - Ciénaga',
    text: 'El agua guarda lo que se le tira. Por eso el color no se perdió del\ntodo: está en el fondo de la ciénaga, esperando que alguien se anime\na bajar.',
  },
  lore6: {
    title: 'Pergamino VI - Las siete puertas',
    text: 'Siete puertas, siete colores, siete maneras de mirar el mismo mundo.\nOcre dice que el que junta todas las puertas no encuentra una salida:\nencentra un pasillo.',
  },
  lore7: {
    title: 'Pergamino VII - La Custodia',
    text: 'La Custodia fue máquina y después fue otra cosa. Dice Ocre que\nescucha. Yo le creo: cuando le hablé, la luz de su ojo parpadeó dos\nveces, y las máquinas no parpadean dos veces.',
  },
  lore8: {
    title: 'Pergamino VIII - Donde se guarda el color',
    text: 'Este mundo no perdió el color: lo escondió. Hay que apagar la luz\npara encontrarlo, dicen las paredes. Es al revés de lo que parece:\nprimero se mira en la oscuridad.',
  },
  lore9: {
    title: 'Pergamino IX - Eco',
    text: 'Los ecos no son fantasmas. Son las cosas que dijimos y no dijimos,\nrepitiéndose en espejo. Si les pegás, se callan. Si les hablás,\nse callan igual.',
  },
  lore10: {
    title: 'Pergamino X - La grieta',
    text: 'Llegué a la grieta. Desde acá se ve todo el mundo de una vez y no se\nparece a nada de lo que recorrí. Se parece a un mapa. Se parece a una\npromesa que alguien no pudo cumplir.',
  },
  lore11: {
    title: 'Pergamino XI - Lo que dijo Iris',
    text: '"No viniste a arreglarlo. Viniste a verlo."\nNo sé si eso es bueno o malo. Pero ya no tengo miedo de la oscuridad:\ntengo un farol.',
  },
  lore12: {
    title: 'Pergamino XII - Último',
    text: 'Si alguien lee esto y todavía queda noche: el color no está en el\nPrisma. Está en la mano que lo enciende. Probá. Se ve distinto.',
  },
}

export function levelById(id) {
  return LEVELS.find(l => l.id === id) || LEVELS[0]
}
