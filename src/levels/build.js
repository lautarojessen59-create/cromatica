import { TILE, T, THEMES } from '../core/constants.js'

const PIXEL_TILESET = { firstgid: 0, tw: 18, th: 18, margin: 0, spacing: 1 }
const BIT_TILESET = { tw: 18, th: 18, margin: 0, spacing: 1 }

function rnd(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function isPixel(level) { return THEMES[level.theme].tile === 'pixel' }
export function isMono(level) { return THEMES[level.theme].tile === 'mono' }
export function tileKey(level) {
  const t = THEMES[level.theme].tile
  return t === 'pixel' ? 'tiles' : t
}

// ---------------------------------------------------------------- tile sets
function groundTopTile(level, x) {
  if (isPixel(level)) {
    const set = THEMES[level.theme].ground
    return set[(x * 7 + 3) % set.length]
  }
  if (isMono(level)) return 0
  return 7
}

function groundFillTile(level, x, y) {
  if (isPixel(level)) {
    const set = THEMES[level.theme].fill
    return set[(x * 5 + y * 3) % set.length]
  }
  if (isMono(level)) return (x + y * 3) % 2 === 0 ? 1 : 2
  return (x + y) % 3 === 0 ? 8 : 9
}

export function platTile(level, kind) {
  if (isPixel(level)) {
    switch (kind) {
      case 'stone': return 41
      case 'crystal': return 93
      case 'rock': return 90
      default: return 110
    }
  }
  if (isMono(level)) return 3
  return 181
}

// ---------------------------------------------------------------- main build
export function buildLevel(level) {
  const W = level.w
  const H = level.h
  const data = []
  for (let y = 0; y < H; y++) data.push(new Array(W).fill(-1))
  const decor = []
  for (let y = 0; y < H; y++) decor.push(new Array(W).fill(-1))

  const set = (x, y, v) => {
    if (x >= 0 && x < W && y >= 0 && y < H) data[y][x] = v
  }
  const setDecor = (x, y, v) => {
    if (x >= 0 && x < W && y >= 0 && y < H) decor[y][x] = v
  }

  // ground: solid from `top` down
  for (const [x0, w, top] of level.ground || []) {
    for (let x = x0; x < x0 + w; x++) {
      for (let y = top; y < H; y++) {
        set(x, y, y === top ? groundTopTile(level, x) : groundFillTile(level, x, y))
      }
    }
  }

  // solid blocks
  for (const [x0, y0, w, h, kind] of level.blocks || []) {
    for (let x = x0; x < x0 + w; x++) {
      for (let y = y0; y < y0 + h; y++) {
        const top = y === y0
        if (isPixel(level) && kind === 'crystal') set(x, y, top ? 93 : [93, 94, 95][(x + y) % 3])
        else set(x, y, top ? groundTopTile(level, x) : groundFillTile(level, x, y))
      }
    }
  }

  // decorations on top of terrain
  const r = rnd(level.w * 31 + level.id * 977)
  for (let x = 1; x < W - 1; x++) {
    for (let y = 1; y < H - 1; y++) {
      const here = data[y][x]
      if (here < 0) continue
      const above = data[y - 1][x]
      if (above >= 0) continue
      if (r() > 0.26) continue
      const kind = isPixel(level) ? T.plants[Math.floor(r() * T.plants.length)]
        : (isMono(level) ? [4, 5][Math.floor(r() * 2)] : [163, 164, 165][Math.floor(r() * 3)])
      setDecor(x, y - 1, kind)
      break
    }
  }

  // --- entity descriptors ------------------------------------------------
  const objs = []
  for (const [x, y, w, kind, opts] of level.plats || []) {
    objs.push({
      type: 'plat', x, y, w, kind: kind || 'wood', move: opts?.move || null,
      dist: opts?.dist || 0, time: opts?.time || 2000,
      oneway: kind !== 'stone' && kind !== 'crystal',
    })
  }
  for (const [x, y, w] of level.ghost || []) objs.push({ type: 'ghost', x, y, w })
  for (const [x, y, w] of level.spikes || []) objs.push({ type: 'spike', x, y, w })
  for (const [x, y, w, h] of level.water || []) objs.push({ type: 'water', x, y, w, h })
  for (const [x, y] of level.crates || []) objs.push({ type: 'crate', x, y })
  for (const [x, y, type, opts] of level.enemies || []) {
    objs.push({ type: 'enemy', x, y, enemy: type, opts: opts || {} })
  }
  for (const [x, y, type] of level.items || []) objs.push({ type: 'item', x, y, item: type })
  for (const [x, y, id] of level.lore || []) objs.push({ type: 'lore', x, y, id })
  for (const [x, y] of level.cp || []) objs.push({ type: 'cp', x, y })
  for (const [x, y, id] of level.npc || []) objs.push({ type: 'npc', x, y, id })
  for (const [x, y, text] of level.signs || []) objs.push({ type: 'sign', x, y, text })
  for (const [x, y, kind] of level.decor || []) objs.push({ type: 'decor', x, y, kind })
  if (level.boss) objs.push({ type: 'boss', x: level.boss[0], y: level.boss[1], boss: level.boss[2] })

  // goodies: sprinkle sparks over the empty sky above surfaces for visual life
  return { data, decor, objs, width: W, height: H, tilemap: tileKey(level) }
}

export function tilemapConfig(level) {
  return isPixel(level) ? PIXEL_TILESET : BIT_TILESET
}

// height (in tiles) of the first solid tile in a column, or -1
export function columnTop(level, x) {
  for (let y = 0; y < level.h; y++) {
    if (isSolid(level, x, y)) return y
  }
  return -1
}

export function isSolid(level, x, y) {
  for (const [x0, w, top] of level.ground || []) {
    if (x >= x0 && x < x0 + w && y >= top) return true
  }
  for (const [x0, y0, w, h] of level.blocks || []) {
    if (x >= x0 && x < x0 + w && y >= y0 && y < y0 + h) return true
  }
  return false
}
