// All narrative text lives here so the scenes stay readable.
// Voice: rioplatense, warm, a little melancholy. Short lines: they are read
// while walking, not while sitting.

export const INTRO = [
  { who: 'nima', text: 'Antes, el mundo tenía color hasta en los rincones\nque nadie miraba.' },
  { who: 'nima', text: 'El Prisma lo sostenía. No sé cómo. Nadie sabía cómo.' },
  { who: 'nima', text: 'Una noche se rajó. No de golpe: despacio, como un vaso\nque alguien aprieta sin querer.' },
  { who: 'iris', text: 'Nima. Si el color se va, vos seguí encendiendo faroles.\nPrometémelo.' },
  { who: 'nima', text: 'Iris se metió en la grieta antes de que pudiera contestarle.' },
  { who: 'nima', text: 'Desde entonces el mundo se apaga de a poco. Y yo tengo\nun farol, una hermana allá arriba y ningún plan.' },
  { who: 'nima', text: 'Voy a cruzar los cinco mundos. Si el color se está yendo,\nlo voy a seguir.' },
]

export const ENDING = [
  { who: 'silencio', text: 'No viniste a arreglarlo. Viniste a verlo.' },
  { who: 'nima', text: '...Iris?' },
  { who: 'iris', text: 'Hola, hermanito. Llegaste tarde y llegaste igual.' },
  { who: 'iris', text: 'El Prisma no se rompió porque alguien lo rompiera.\nSe rompió porque estaba solo sosteniendo todo.' },
  { who: 'iris', text: 'Yo me metí para ayudarlo. No estoy atrapada: estoy\nsosteniendo. Es distinto.' },
  { who: 'nima', text: 'Entonces te llevo a casa.' },
  { who: 'iris', text: 'No. Todavía no. Pero podés hacer algo mejor que\nsacarme de acá.' },
  { who: 'iris', text: 'Encendé el farol. No para mí. Para el que viene\ndetrás tuyo en la oscuridad.' },
  { who: 'nima', text: 'Y eso hice.' },
  { who: 'nima', text: 'El color no volvió de golpe. Volvió en las manos\nde los que se animaron a encender el suyo.' },
  { who: 'nima', text: 'Iris sigue allá arriba. A veces, cuando el cielo está\nlimpio, se ve una luz que parpadea dos veces.' },
  { who: 'nima', text: 'Las máquinas no parpadean dos veces.' },
]

export const EPILOGUE = {
  title: 'FIN',
  lines: [
    'CROMÁTICA - El Último Color',
    '',
    'Gracias por jugar.',
    'El color está en la mano que lo enciende.',
  ],
}

export const BOSS_INTRO = {
  raiz: [
    { who: 'raiz', text: 'La raíz no se mueve. La raíz aguanta.' },
    { who: 'nima', text: 'Yo también aguanto. Pero yo tengo un farol.' },
  ],
  wasp: [
    { who: 'wasp', text: 'Zzzz... el ocre se lleva todo el calor.' },
    { who: 'nima', text: 'Tomá. Te devuelvo la picadura.' },
  ],
  ceniza: [
    { who: 'ceniza', text: 'FUEGO. HORNOS. NADA VERDE.' },
    { who: 'nima', text: 'Ocre dice que el color también se recuerda.' },
  ],
  vacio: [
    { who: 'vacio', text: '..............................' },
    { who: 'nima', text: 'No necesito que digas nada. Necesito que me dejes pasar.' },
  ],
  silencio: [
    { who: 'silencio', text: 'Si me ganás, la perdés para siempre.' },
    { who: 'nima', text: 'Si no te gano, la pierdo igual.' },
  ],
}

export const BOSS_OUTRO = {
  raiz: [
    { who: 'raiz', text: '...pasá. Pero llevá una semilla.' },
    { who: 'nima', text: 'La llevo. Y la planto donde no llegue el sol.' },
  ],
  wasp: [
    { who: 'wasp', text: 'Zzz... el cañón queda callado.' },
    { who: 'nima', text: 'El cañón nunca estuvo callado. Estabas vos.' },
  ],
  ceniza: [
    { who: 'ceniza', text: '...frío.' },
    { who: 'nima', text: 'Todavía no. Pero casi.' },
  ],
  vacio: [
    { who: 'vacio', text: '...me acuerdo de un color.' },
    { who: 'nima', text: 'Se llama verde. Te lo presto cuando quieras.' },
  ],
  silencio: [
    { who: 'silencio', text: 'No sos mi enemigo. Sos mi cansancio.' },
    { who: 'nima', text: 'Entonces descansá. Yo sigo.' },
  ],
}

const D = (lines) => lines

export const NPC_DIALOGUE = {
  tilo: (world) => D(world <= 1 ? [
    { who: 'tilo', text: 'Nima. El farol tiene chispa todavía. Yo lo revisé\ndos veces, como cuando era más joven y más ciego.' },
    { who: 'nima', text: 'Tilo, Iris se metió en el Prisma.' },
    { who: 'tilo', text: 'Ya sé. Y vos vas a ir a buscarla. No te voy a\ndecir que no: te voy a decir que comas antes.' },
    { who: 'tilo', text: 'Una cosa más. El camino se apaga por partes.\nLos faroles que encuentres, encendelos. Los demás\nte van a seguir por la luz, no por vos.' },
  ] : [
    { who: 'tilo', text: '¿Viste? Uno enciende y el otro se anima. Así\nfunciona esto. Así funcionaba antes.' },
    { who: 'nima', text: 'Voy a llegar hasta ella.' },
    { who: 'tilo', text: 'Yo sé. Por eso te guardé el farol bueno.' },
  ]),

  ocre: (world) => D(world < 3 ? [
    { who: 'ocre', text: '¿Quién anda? Ah. El aprendiz del farol. Se te\nescucha la chispa.' },
    { who: 'nima', text: 'Maese Ocre, usted no ve nada y pintó todo esto.' },
    { who: 'ocre', text: 'Pinto lo que recuerdo. El rojo de una frutilla.\nEl verde de después de la lluvia. El color se\npuede recordar, Nima. Y si se recuerda, existe.' },
    { who: 'nima', text: '¿Y si ya no queda nada que recordar?' },
    { who: 'ocre', text: 'Entonces me sentás al lado y me lo describís.\nPara eso están los hermanos.' },
  ] : [
    { who: 'ocre', text: 'La ciénaga guarda lo que se le tira. Bajá.\nEl color está en el fondo, esperando.' },
    { who: 'nima', text: 'El agua está fría.' },
    { who: 'ocre', text: 'Todo lo que vale la pena está frío al principio.' },
  ]),

  custodia: () => D([
    { who: 'custodia', text: '..........................' },
    { who: 'nima', text: 'No habla. Pero cuando le hablé, su ojo\nparpadeó dos veces.' },
    { who: 'custodia', text: '(La Custodia levanta un brazo y señala el farol.)' },
    { who: 'nima', text: '¿Que lo encienda? ¿Acá, en la oscuridad?' },
    { who: 'custodia', text: '(El ojo vuelve a parpadear. Dos veces.)' },
  ]),

  iris: () => D([
    { who: 'iris', text: 'Llegaste hasta acá. Sabía que ibas a llegar.' },
    { who: 'nima', text: 'Bajá. Te llevo a casa.' },
    { who: 'iris', text: 'Todavía no. El Prisma no aguanta solo y yo\naprendí a sostenerlo.' },
    { who: 'iris', text: 'Pero hay algo que solo podés hacer vos:\nencender el último farol. El que está arriba.' },
    { who: 'nima', text: '¿Y si no puedo?' },
    { who: 'iris', text: 'Entonces te quedás conmigo. Y eso tampoco\nestaría tan mal.' },
  ]),
}

export const HINTS = {
  1: 'flechas / A D para moverte · espacio salta · X golpea · Shift impulsa',
  2: 'nuevo: doble salto. Volvé a apretar salto en el aire.',
  3: 'nuevo: impulso. Shift atraviesa enemigos y pinchos por un instante.',
  4: 'nuevo: el farol. Lo que no está iluminado, todavía no existe.',
  5: 'todo junto. El Prisma está arriba y El Silencio también.',
}

export const GREY_INTRO = [
  { who: 'nima', text: 'Acá no hay color. Hay formas, y después nada.' },
  { who: 'nima', text: 'El farol alumbra poco. Pero alumbra.' },
  { who: 'custodia', text: '(La Custodia señala el suelo que todavía no está.)' },
  { who: 'nima', text: 'Ah. Entonces esto no es un mundo apagado.\nEs un mundo a medio dibujar.' },
]

export const DEATH_LINES = [
  'La oscuridad no duele. Pero no me quiero acostumbrar.',
  'Otra vez. El farol tiene chispa de sobra.',
  'Iris me está esperando. Arriba. Siempre arriba.',
  'Si me caigo, me levanto. Eso me enseñó Tilo.',
  'El color no se pierde. Se posterga.',
]

export const MEMORY_INTRO = 'Pergaminos que encontré en el camino. Si alguien los lee, que sepa que no estaba solo.'

export const CREDITS = [
  ['CROMÁTICA', 'El Último Color'],
  ['', ''],
  ['Un juego hecho con', 'Phaser 3 · HTML5 · pixel art'],
  ['Arte de personajes', 'generado por código (Python + Pillow)'],
  ['Packs base', 'Kenney.nl - CC0 1.0'],
  ['Música', 'chiptune procedural en WebAudio'],
  ['Sonido', 'Kenney Audio (CC0)'],
  ['Texto y diseño', 'para Iris, que sostiene todo'],
]

export const MAP_LABELS = [
  'Bosque de Raíz',
  'Cañón de Ocre',
  'Ciénaga de Musgo',
  'El Mundo sin Color',
  'La Grieta del Prisma',
]
