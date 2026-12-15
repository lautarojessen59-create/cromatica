// Global tuning constants. Everything that affects feel lives here.
export const GAME_W = 640
export const GAME_H = 360
export const TILE = 18

export const PHYS = {
  gravity: 1500,
  fallMul: 1.22,
  runSpeed: 152,
  accel: 1500,
  drag: 1900,
  airAccel: 900,
  airDrag: 700,
  jump: 432,
  jumpCut: 0.42,
  doubleJump: 356,
  coyote: 110,
  buffer: 130,
  dashSpeed: 300,
  dashTime: 140,
  dashCooldown: 520,
  attackTime: 110,
  attackCooldown: 300,
  maxFall: 620,
  hurtTime: 900,
  invuln: 1300,
}

export const PLAYER_W = 12
export const PLAYER_H = 20

// Level tilesets ------------------------------------------------------------
export const TILESET_PIXEL = {
  key: 'tiles',
  tw: 18, th: 18, margin: 0, spacing: 1,
}

export const TILESET_1BIT = {
  key: 'tiles1b',
  tw: 18, th: 18, margin: 0, spacing: 1,
}

// Tile index helpers for the Kenney Pixel Platformer sheet (20 cols x 9 rows)
// Verified against docs/tiles_labeled.png (every index checked by eye).
export const T = {
  grassTop: [0, 1, 2, 3],
  dirt: [4, 5, 6, 24, 25, 26, 29, 30, 31, 104, 120, 121, 122, 123, 140, 141, 142, 143],
  dirtDark: [6, 26],
  sandTop: [40, 41, 42, 43],
  snowTop: [80, 81, 82, 83],
  stone: [41, 42],
  brick: [12, 13, 14, 15],
  hedge: [16, 17, 18, 19, 36, 37, 38, 39, 56, 57, 58, 59],
  plank: [110],
  wood: [47, 48, 49, 50],
  sign: [84, 85, 86],
  waterTop: [33, 34, 35],
  water: [53, 54, 55, 73, 74, 75],
  cloud: [153, 154, 155],
  door: 150,
  coin: 151,
  gem: 67,
  heart: [44, 45, 46],
  plants: [96, 97, 124, 125, 144, 145, 148],
  tree: 126,
  cactus: 127,
  pole: 129,
  crate: 111,
  crystal: [93, 94, 95],
  crystalTop: 93,
}

export const COLORS = {
  bgDark: 0x1a182e,
  bgDeep: 0x12101f,
  ink: 0xf2eede,
  gold: 0xfee481,
  goldDark: 0xf4b41b,
  teal: 0x2cc5f6,
  coral: 0xdd442c,
  green: 0x2eb082,
  violet: 0x7e52be,
  grey: 0x959ab1,
  shadow: 0x2b2b3f,
}

export const THEMES = {
  forest: {
    sky: 0x8fd3d0, sky2: 0xcff0ea, hill: 0x2eb082, hill2: 0x1d7a63,
    tile: 'pixel', ground: T.grassTop, fill: T.dirt, accent: T.hedge,
    music: 'forest', amb: 0x000000,
  },
  canyon: {
    sky: 0xf4ac66, sky2: 0xffd9a0, hill: 0xcb815e, hill2: 0x9f5a52,
    tile: 'pixel', ground: T.sandTop, fill: T.dirt, accent: T.dirtDark,
    music: 'canyon', amb: 0x000000,
  },
  swamp: {
    sky: 0x2b5b6b, sky2: 0x4a8a86, hill: 0x1d4a4f, hill2: 0x123436,
    tile: 'pixel', ground: T.grassTop, fill: T.dirt, accent: T.water,
    music: 'swamp', amb: 0x0a1a1c,
  },
  mono: {
    sky: 0x000000, sky2: 0x101010, hill: 0xffffff, hill2: 0x888888,
    tile: 'mono', ground: [0], fill: [1, 2], accent: [1],
    music: 'mono', amb: 0x000000,
  },
  prism: {
    sky: 0x241b3f, sky2: 0x4a2f6b, hill: 0x6b3fa0, hill2: 0x3b2166,
    tile: 'pixel', ground: [T.crystalTop], fill: T.crystal, accent: T.crystal,
    music: 'prism', amb: 0x120a22,
  },
}

export const WORLD_NAMES = [
  'Bosque de Raíz',
  'Cañón de Ocre',
  'Ciénaga de Musgo',
  'El Mundo sin Color',
  'La Grieta del Prisma',
]

export const SAVE_KEY = 'cromatica.save.v1'
export const VERSION = '1.0.0'
