import Phaser from 'phaser'

export const FONT = 'kenney'

// The game renders at 640x360 and is displayed at ~0.76x on most laptops, so
// anything below 12px is unreadable in practice: clamp small requests up.
export const TXT = (size = 16, color = '#f2eede') => ({
  fontFamily: FONT, fontSize: `${Math.max(12, size)}px`, color, resolution: 2,
})

export const TXT_S = (size = 8, color = '#f2eede') => ({
  fontFamily: FONT, fontSize: `${size}px`, color, resolution: 3,
})

// ---------------------------------------------------------------------------
// asset manifest
// ---------------------------------------------------------------------------
export const SFX = [
  'attack', 'break', 'checkpoint', 'coin', 'coin2', 'dash', 'die', 'explode',
  'frame', 'glass', 'glitch', 'hit', 'hurt', 'jump', 'jump2', 'pause', 'pluck',
  'shard', 'shoot', 'shoot2', 'splash', 'stomp', 'switch', 'tick', 'toggle',
  'uiBack', 'uiClose', 'uiError', 'uiMove', 'uiOpen', 'uiSelect', 'unpause',
]
export const MUSIC = ['jingleWorld', 'jingleBoss', 'jingleVictory', 'jingleShard', 'jingleUnlock', 'jingleGameOver']

export function preloadAssets(scene) {
  const L = scene.load
  L.font('kenney', 'assets/fonts/KenneyPixel.ttf')

  L.spritesheet('tiles', 'assets/kenney/pixel-platformer/tiles.png', { frameWidth: 18, frameHeight: 18, spacing: 1, margin: 0 })
  L.spritesheet('tiles1b', 'assets/generated/1bit18.png', { frameWidth: 18, frameHeight: 18, spacing: 1, margin: 0 })
  L.spritesheet('mono', 'assets/generated/mono18.png', { frameWidth: 18, frameHeight: 18, margin: 0 })
  L.spritesheet('chars', 'assets/kenney/pixel-platformer/chars.png', { frameWidth: 24, frameHeight: 24, spacing: 1, margin: 0 })
  L.spritesheet('bit_actors', 'assets/generated/1bit_actors.png', { frameWidth: 18, frameHeight: 18, margin: 0 })
  L.spritesheet('nima', 'assets/generated/nima.png', { frameWidth: 24, frameHeight: 24, margin: 0 })
  L.spritesheet('npcs', 'assets/generated/npcs.png', { frameWidth: 24, frameHeight: 24, margin: 0 })
  L.spritesheet('props', 'assets/generated/props.png', { frameWidth: 32, frameHeight: 32, margin: 0 })
  L.spritesheet('extra', 'assets/generated/enemies_extra.png', { frameWidth: 24, frameHeight: 24, margin: 0 })
  L.spritesheet('boss_raiz', 'assets/generated/boss_raiz.png', { frameWidth: 48, frameHeight: 48, margin: 0 })
  L.spritesheet('boss_wasp', 'assets/generated/boss_wasp.png', { frameWidth: 48, frameHeight: 44, margin: 0 })
  L.spritesheet('boss_ceniza', 'assets/generated/boss_ceniza.png', { frameWidth: 48, frameHeight: 48, margin: 0 })
  L.spritesheet('boss_vacio', 'assets/generated/boss_vacio.png', { frameWidth: 56, frameHeight: 56, margin: 0 })
  L.spritesheet('boss_silencio', 'assets/generated/boss_silencio.png', { frameWidth: 48, frameHeight: 56, margin: 0 })
  L.image('logo', 'assets/generated/logo.png')
  L.image('bgpix', 'assets/kenney/pixel-platformer/bg.png')

  for (const k of SFX) L.audio(k, [`assets/audio/sfx/${k}.ogg`, `assets/audio/sfx/${k}.m4a`])
  for (const k of MUSIC) L.audio(k, [`assets/audio/music/${k}.ogg`, `assets/audio/music/${k}.m4a`])
}

// ---------------------------------------------------------------------------
// generated textures (buttons, particles, light, panels)
// ---------------------------------------------------------------------------
function canvasTex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return
  const t = scene.textures.createCanvas(key, w, h)
  const ctx = t.getContext()
  ctx.imageSmoothingEnabled = false
  draw(ctx, w, h)
  t.refresh()
}

function arrow(ctx, cx, cy, dir, s, col) {
  ctx.fillStyle = col
  if (dir === 'left' || dir === 'right') {
    const d = dir === 'left' ? -1 : 1
    for (let i = 0; i < s; i++) ctx.fillRect(cx + d * i - (d < 0 ? 1 : 0), cy - s + i, 2, (s - i) * 2)
  } else {
    const d = dir === 'up' ? -1 : 1
    for (let i = 0; i < s; i++) ctx.fillRect(cx - s + i, cy + d * i - (d < 0 ? 1 : 0), (s - i) * 2, 2)
  }
}

export function buildTextures(scene) {
  // 2x2 particle
  canvasTex(scene, 'px', 2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2) })
  canvasTex(scene, 'px4', 4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4) })
  // 8x8 ring sparkle
  canvasTex(scene, 'sparkle', 9, 9, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(4, 0, 1, 9); c.fillRect(0, 4, 9, 1)
    c.fillRect(3, 3, 3, 3)
  })

  // radial light for the grey world (big enough to erase in one pass)
  canvasTex(scene, 'light', 320, 320, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.52, 'rgba(255,255,255,1)')
    g.addColorStop(0.72, 'rgba(255,255,255,0.94)')
    g.addColorStop(0.88, 'rgba(255,255,255,0.6)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  // wide ambient halo so the world ahead is readable, not just the player's feet
  canvasTex(scene, 'light-wide', 520, 520, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,0.9)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.84)')
    g.addColorStop(0.72, 'rgba(255,255,255,0.68)')
    g.addColorStop(0.88, 'rgba(255,255,255,0.38)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  // faint ambient so terrain silhouettes read outside the lantern, without killing the mood
  canvasTex(scene, 'light-amb', 900, 900, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,0.36)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.3)')
    g.addColorStop(0.8, 'rgba(255,255,255,0.2)')
    g.addColorStop(1, 'rgba(255,255,255,0.12)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  canvasTex(scene, 'glow', 64, 64, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.5)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })

  // touch buttons
  const dial = (name, draw) => canvasTex(scene, name, 56, 56, (c) => {
    c.strokeStyle = 'rgba(242,238,222,0.85)'
    c.lineWidth = 3
    c.beginPath(); c.arc(28, 28, 24, 0, Math.PI * 2); c.stroke()
    c.fillStyle = 'rgba(18,16,31,0.35)'
    c.beginPath(); c.arc(28, 28, 22, 0, Math.PI * 2); c.fill()
    draw(c)
  })
  dial('touch-left', (c) => arrow(c, 28, 28, 'left', 8, '#f2eede'))
  dial('touch-right', (c) => arrow(c, 28, 28, 'right', 8, '#f2eede'))
  dial('touch-up', (c) => arrow(c, 28, 28, 'up', 8, '#f2eede'))
  dial('touch-down', (c) => arrow(c, 28, 28, 'down', 8, '#f2eede'))
  dial('touch-jump', (c) => { arrow(c, 28, 28, 'up', 8, '#fee481'); c.fillStyle = '#fee481'; c.fillRect(18, 38, 20, 3) })
  dial('touch-attack', (c) => {
    c.strokeStyle = '#2cc5f6'; c.lineWidth = 4
    c.beginPath(); c.moveTo(19, 19); c.lineTo(37, 37); c.moveTo(37, 19); c.lineTo(19, 37); c.stroke()
  })
  dial('touch-dash', (c) => {
    c.fillStyle = '#7e52be'
    c.beginPath(); c.moveTo(14, 18); c.lineTo(26, 28); c.lineTo(14, 38); c.closePath(); c.fill()
    c.beginPath(); c.moveTo(26, 18); c.lineTo(38, 28); c.lineTo(26, 38); c.closePath(); c.fill()
  })
  dial('touch-pause', (c) => { c.fillStyle = '#f2eede'; c.fillRect(20, 17, 6, 22); c.fillRect(30, 17, 6, 22) })

  // soft shadows / dust
  canvasTex(scene, 'shadow', 24, 8, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(0,0,0,0.45)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
  })

  // 1-bit spikes for the grey world (white teeth, no outlines)
  canvasTex(scene, 'spike1b', 18, 18, (c) => {
    c.fillStyle = '#ffffff'
    for (const bx of [0, 6, 12]) {
      for (let i = 0; i < 11; i++) {
        const w = Math.max(1, 6 - Math.round(i * 0.52))
        c.fillRect(bx + ((6 - w) >> 1), 17 - i, w, 1)
      }
    }
    c.fillRect(0, 17, 18, 1)
  })

  // colour spikes: dark base plate with three steel teeth
  canvasTex(scene, 'spike', 18, 18, (c) => {
    c.fillStyle = '#3d2a1c'; c.fillRect(0, 14, 18, 4)
    c.fillStyle = '#8a5a3b'; c.fillRect(0, 14, 18, 1)
    c.fillStyle = '#5a3a28'; c.fillRect(0, 15, 18, 1)
    for (const bx of [1, 7, 13]) {
      for (let i = 0; i < 11; i++) {
        const w = Math.max(1, 6 - Math.round(i * 0.45))
        const x = bx + ((6 - w) >> 1)
        const y = 13 - i
        c.fillStyle = i < 3 ? '#eef0f6' : (i < 7 ? '#c9c9d6' : '#8e8ea6')
        c.fillRect(x, y, w, 1)
        if (w > 1) {
          c.fillStyle = '#6a6a82'
          c.fillRect(x + w - 1, y, 1, 1)
        }
      }
    }
  })
}

// ---------------------------------------------------------------------------
// animations
// ---------------------------------------------------------------------------
const A = (scene, key, frames, rate, repeat = -1) => {
  if (scene.anims.exists(key)) return
  scene.anims.create({ key, frames: frames.map(f => ({ key: f[0], frame: f[1] })), frameRate: rate, repeat })
}

export function buildAnims(scene) {
  const n = (i) => ['nima', i]
  A(scene, 'nima-idle', [n(0), n(1), n(2), n(3)], 6)
  A(scene, 'nima-run', [n(4), n(5), n(6), n(7), n(8), n(9)], 13)
  A(scene, 'nima-jump', [n(10)], 1)
  A(scene, 'nima-fall', [n(11)], 1)
  A(scene, 'nima-djump', [n(12)], 1)
  A(scene, 'nima-dash', [n(13), n(14)], 22)
  A(scene, 'nima-attack', [n(15), n(16), n(17)], 24)
  A(scene, 'nima-hurt', [n(18)], 1)
  A(scene, 'nima-dead', [n(19), n(20), n(21), n(22)], 9, 0)

  // Kenney characters (24x24, 9 cols)
  const c = (i) => ['chars', i]
  A(scene, 'critter-walk', [c(13), c(14)], 7)
  A(scene, 'box-walk', [c(11), c(12)], 6)
  A(scene, 'robot-walk', [c(21), c(22)], 7)
  A(scene, 'rocket-walk', [c(15), c(16)], 8)
  A(scene, 'bluebot-walk', [c(18), c(19)], 8)
  A(scene, 'flyer-fly', [c(24), c(25)], 10)
  A(scene, 'human-idle', [c(9), c(10)], 4)
  A(scene, 'greybot-idle', [c(8)], 1)

  // generated extras
  A(scene, 'cristal-idle', [['extra', 0], ['extra', 1], ['extra', 2], ['extra', 3]], 6)
  A(scene, 'eco-idle', [['extra', 4], ['extra', 5]], 4)

  // 1-bit actors (4 x 4 grid)
  for (let row = 0; row < 4; row++) {
    A(scene, `bit-actor-${row}`, [0, 1, 2, 3].map(i => ['bit_actors', row * 4 + i]), 8)
  }

  // bosses
  A(scene, 'raiz-idle', [0, 1, 2].map(i => ['boss_raiz', i]), 5)
  A(scene, 'wasp-fly', [0, 1, 2, 3].map(i => ['boss_wasp', i]), 9)
  A(scene, 'ceniza-idle', [0, 1, 2].map(i => ['boss_ceniza', i]), 6)
  A(scene, 'vacio-idle', [0, 1, 2, 3].map(i => ['boss_vacio', i]), 5)
  A(scene, 'silencio-idle', [0, 1, 2, 3].map(i => ['boss_silencio', i]), 8)

  // props
  A(scene, 'coin-spin', [11, 12, 13, 14].map(i => ['props', i]), 9)
  A(scene, 'shard-spin', [2, 3, 4, 5].map(i => ['props', i]), 8)
  A(scene, 'door-idle', [['props', 9]], 1)
  A(scene, 'door-open', [['props', 10]], 1)
  A(scene, 'lantern-off', [['props', 0]], 1)
  A(scene, 'lantern-on', [['props', 1]], 1)
  A(scene, 'heart-full', [['props', 7]], 1)
  A(scene, 'heart-empty', [['props', 8]], 1)
  A(scene, 'scroll', [['props', 6]], 1)

  // npcs (4 cols x 2 rows: tilo0, tilo1, ocre0, ocre1, custodia0, custodia1, iris0, iris1)
  A(scene, 'npc-tilo', [['npcs', 0], ['npcs', 1]], 3)
  A(scene, 'npc-ocre', [['npcs', 2], ['npcs', 3]], 3)
  A(scene, 'npc-custodia', [['npcs', 4], ['npcs', 5]], 2)
  A(scene, 'npc-iris', [['npcs', 6], ['npcs', 7]], 3)
}

// small helper for text objects that should never blur
export function text(scene, x, y, str, opts = {}) {
  const t = scene.add.text(x, y, str, { ...TXT(opts.size || 16, opts.color || '#f2eede'), ...opts.style })
  t.setResolution(2)
  if (opts.origin !== undefined) t.setOrigin(opts.origin, opts.originY ?? opts.origin)
  return t
}

export const DEPTH = {
  bg: -20, far: -15, terrain: 0, decor: -1, props: 4, enemy: 6, player: 8,
  fx: 30, hud: 100, dialogue: 200, dark: 90, ui: 300,
}

export function px(scene) { return scene.scale.width }
