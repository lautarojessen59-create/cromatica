// Procedural parallax backgrounds. Everything is drawn with Canvas at 1x so it
// stays crisp, and each layer tiles seamlessly over 640px (the game width).
import Phaser from 'phaser'
import { GAME_W, GAME_H, THEMES } from '../core/constants.js'

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A seamless rounded hill made of 2px columns.
function hill(g, w, h, base, amp, waves, color, opts = {}) {
  g.fillStyle = color
  const tops = []
  for (let x = 0; x < w; x += 2) {
    let y = base
    for (const [k, a, p] of waves) y += Math.sin((x / w) * Math.PI * 2 * k + p) * a
    y = Math.round(y)
    tops.push(y)
    g.fillRect(x, y, 2, h - y)
  }
  if (opts.edge) {
    g.fillStyle = opts.edge
    for (let i = 0; i < tops.length; i++) g.fillRect(i * 2, tops[i], 2, opts.edgeH || 1)
  }
  return tops
}

function pine(g, x, y, s, color) {
  g.fillStyle = color
  for (let i = 0; i < 3; i++) {
    const w = (s - i * 2) * 2
    g.fillRect(Math.round(x - w / 2), Math.round(y - i * s), w, Math.max(2, s - 2))
  }
  g.fillRect(Math.round(x - 1), Math.round(y), 2, 3)
}

function tree(g, x, y, s, color) {
  g.fillStyle = color
  g.fillRect(Math.round(x - 1), Math.round(y - s * 0.6), 2, s * 0.6)
  g.beginPath()
  g.arc(Math.round(x), Math.round(y - s * 0.8), s * 0.42, 0, Math.PI * 2)
  g.fill()
}

function mesa(g, x, w, y, h, color) {
  g.fillStyle = color
  g.fillRect(x, y, w, h)
  g.fillRect(x + 4, y - 5, w - 8, 5)
}

function crystal(g, x, y, s, color) {
  g.fillStyle = color
  g.beginPath()
  g.moveTo(x, y - s)
  g.lineTo(x + s * 0.42, y - s * 0.2)
  g.lineTo(x, y)
  g.lineTo(x - s * 0.42, y - s * 0.2)
  g.closePath()
  g.fill()
}

function clouds(g, w, r, color) {
  g.fillStyle = color
  for (let i = 0; i < 5; i++) {
    const x = 30 + r() * (w - 120)
    const y = 34 + r() * 70
    const s = 8 + r() * 12
    g.fillRect(x, y, s * 2.4, 4)
    g.fillRect(x + 6, y - 3, s, 3)
    g.fillRect(x + 16, y - 5, s * 0.8, 5)
  }
}

function stars(g, w, h, r, color, count = 40) {
  g.fillStyle = color
  for (let i = 0; i < count; i++) {
    const x = Math.floor(r() * w)
    const y = Math.floor(r() * h * 0.65)
    g.globalAlpha = 0.25 + r() * 0.6
    g.fillRect(x, y, 1, 1)
  }
  g.globalAlpha = 1
}

const CFG = {
  forest: {
    sky: ['#d7f2ea', '#8fd3d0'], sun: '#fff3c4', sunY: 58, sunR: 16,
    far: '#63b79f', farBase: 232, farAmp: 14, farWaves: [[1, 8, 0.4], [2, 5, 2.1], [3, 3, 4.4]],
    near: '#2c7d66', nearBase: 292, nearAmp: 12,
    details: 'pines', detailColor: '#1c5a4a',
  },
  canyon: {
    sky: ['#ffd9a0', '#f4ac66'], sun: '#fff0c0', sunY: 52, sunR: 22,
    far: '#c47a5b', farBase: 236, farAmp: 10, farWaves: [[1, 10, 1.2], [2, 6, 3.1], [3, 2, 0.2]],
    near: '#8f4f47', nearBase: 300, nearAmp: 8, details: 'mesas', detailColor: '#6f3733',
  },
  swamp: {
    sky: ['#254f5c', '#4a8a86'], sun: '#cfe8d8', sunY: 48, sunR: 12,
    far: '#17403f', farBase: 240, farAmp: 12, farWaves: [[1, 8, 2.2], [2, 4, 0.4], [3, 3, 5.1]],
    near: '#0d2b2d', nearBase: 302, nearAmp: 9, details: 'mangrove', detailColor: '#081d1f',
  },
  mono: {
    sky: ['#050505', '#111111'], sun: '#ffffff', sunY: 54, sunR: 9,
    far: '#1b1b1b', farBase: 226, farAmp: 16, farWaves: [[1, 12, 0.7], [2, 6, 2.6], [4, 3, 1.1]],
    near: '#0e0e0e', nearBase: 296, nearAmp: 12, details: 'spikes', detailColor: '#080808',
    edge: '#ffffff', edgeH: 1,
  },
  prism: {
    sky: ['#140f26', '#39245c'], sun: '#ffe9a8', sunY: 46, sunR: 20,
    far: '#5c3a8f', farBase: 230, farAmp: 20, farWaves: [[1, 10, 0.3], [2, 6, 3.3], [5, 4, 1.7]],
    near: '#2a1a4d', nearBase: 300, nearAmp: 12, details: 'crystals', detailColor: '#7e52be',
    stars: true, sunAlpha: 0.7,
  },
}

function drawSky(g, cfg, w, h) {
  const grd = g.createLinearGradient(0, 0, 0, h)
  grd.addColorStop(0, cfg.sky[0])
  grd.addColorStop(1, cfg.sky[1])
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  const r = rng(99)
  if (cfg.stars) stars(g, w, h, r, '#ffffff', 60)
  if (cfg.sun) {
    const sx = w * 0.72
    const sy = cfg.sunY
    const rr = parseInt(cfg.sun.slice(1), 16)
    const rgba = (a) => `rgba(${(rr >> 16) & 255},${(rr >> 8) & 255},${rr & 255},${a})`
    // soft halo first: a flat disc leaves a hard, muddy ring when the canvas is upscaled
    const halo = g.createRadialGradient(sx, sy, cfg.sunR * 0.6, sx, sy, cfg.sunR * 3.2)
    halo.addColorStop(0, rgba(0.3))
    halo.addColorStop(0.55, rgba(0.12))
    halo.addColorStop(1, rgba(0))
    g.fillStyle = halo
    g.beginPath(); g.arc(sx, sy, cfg.sunR * 3.2, 0, Math.PI * 2); g.fill()
    g.globalAlpha = cfg.sunAlpha ?? 1
    g.fillStyle = cfg.sun
    g.beginPath(); g.arc(sx, sy, cfg.sunR, 0, Math.PI * 2); g.fill()
    g.globalAlpha = 1
  }
}

function drawLayer(g, cfg, w, h, which) {
  const r = rng(which === 'far' ? 1337 : 4242)
  const color = which === 'far' ? cfg.far : cfg.near
  const base = which === 'far' ? cfg.farBase : cfg.nearBase
  const amp = which === 'far' ? cfg.farAmp : cfg.nearAmp
  const waves = cfg.farWaves
  const tops = hill(g, w, h, base, amp, waves, color, {
    edge: which === 'near' ? cfg.edge : null, edgeH: cfg.edgeH,
  })

  if (which === 'far' && cfg.details === 'crystals') {
    for (let i = 0; i < 7; i++) {
      const x = 40 + r() * (w - 80)
      crystal(g, x, 120 + r() * 110, 10 + r() * 16, cfg.detailColor)
    }
    g.globalAlpha = 0.35
    for (let i = 0; i < 5; i++) crystal(g, 30 + r() * (w - 60), 90 + r() * 80, 6 + r() * 8, '#b48cf2')
    g.globalAlpha = 1
  }

  if (which === 'near') {
    for (let i = 0; i < 22; i++) {
      const x = 20 + r() * (w - 40)
      const idx = Math.max(0, Math.min(tops.length - 1, Math.round(x / 2)))
      const y = tops[idx] + 2
      if (cfg.details === 'pines') pine(g, x, y + 6, 8 + r() * 10, cfg.detailColor)
      else if (cfg.details === 'mesas') mesa(g, Math.round(x), 10 + r() * 18, y - 6, 7, cfg.detailColor)
      else if (cfg.details === 'mangrove') {
        g.fillStyle = cfg.detailColor
        g.fillRect(Math.round(x), y - 10, 2, 12)
        g.fillRect(Math.round(x) - 5, y - 10, 12, 2)
      } else if (cfg.details === 'crystals') crystal(g, x, y - 2, 6 + r() * 10, cfg.detailColor)
      else if (cfg.details === 'spikes') {
        g.fillStyle = '#000000'
        for (let k = 0; k < 4; k++) {
          const sx = Math.round(x + k * 4)
          for (let j = 0; j < 9; j++) g.fillRect(sx + (j >> 1), y + 6 - j, Math.max(1, 4 - (j >> 1)), 1)
        }
      }
    }
    if (cfg.edge) {
      g.fillStyle = cfg.edge
      // white contour again over the silhouettes
      for (let i = 0; i < tops.length; i++) g.fillRect(i * 2, tops[i], 2, cfg.edgeH || 1)
    }
  }
}

export function buildBackground(scene, themeName) {
  const name = THEMES[themeName] ? themeName : 'forest'
  const cfg = CFG[name]
  const base = `bg-${name}`
  const mk = (suffix, draw) => {
    const key = `${base}-${suffix}`
    if (!scene.textures.exists(key)) {
      const t = scene.textures.createCanvas(key, GAME_W, GAME_H)
      const g = t.getContext()
      g.imageSmoothingEnabled = false
      draw(g)
      t.refresh()
    }
    return key
  }

  const skyKey = mk('sky', (g) => drawSky(g, cfg, GAME_W, GAME_H))
  const farKey = mk('far', (g) => drawLayer(g, cfg, GAME_W, GAME_H, 'far'))
  const nearKey = mk('near', (g) => drawLayer(g, cfg, GAME_W, GAME_H, 'near'))

  const sky = scene.add.image(0, 0, skyKey).setOrigin(0).setScrollFactor(0).setDepth(-30)
  const far = scene.add.tileSprite(0, 0, GAME_W, GAME_H, farKey).setOrigin(0).setScrollFactor(0).setDepth(-25)
  const near = scene.add.tileSprite(0, 0, GAME_W, GAME_H, nearKey).setOrigin(0).setScrollFactor(0).setDepth(-20)

  // a few clouds/seeds drifting above the hills
  let drift = null
  if (['forest', 'canyon'].includes(name)) {
    const ck = `clouds-${name}`
    if (!scene.textures.exists(ck)) {
      const t = scene.textures.createCanvas(ck, 640, 120)
      const g = t.getContext()
      g.clearRect(0, 0, 640, 120)
      clouds(g, 640, rng(name === 'forest' ? 7 : 11), name === 'forest' ? 'rgba(255,255,255,0.55)' : 'rgba(255,245,220,0.42)')
      t.refresh()
    }
    drift = scene.add.tileSprite(0, 0, GAME_W, 120, ck).setOrigin(0).setScrollFactor(0).setDepth(-26)
  }

  return {
    sky, far, near, drift,
    update(cam) {
      far.tilePositionX = cam.scrollX * 0.22
      near.tilePositionX = cam.scrollX * 0.5
      if (drift) drift.tilePositionX = cam.scrollX * 0.08
    },
    destroy() { [sky, far, near, drift].forEach(o => o && o.destroy()) },
  }
}

// Floating ambience, kept cheap.
export function buildAmbience(scene, themeName) {
  const cfg = {
    forest: { tint: 0xfff2a8, speed: -14, alpha: 0.55, life: 5200, freq: 260, size: 1 },
    canyon: { tint: 0xffe0b0, speed: -8, alpha: 0.3, life: 4200, freq: 120, size: 2 },
    swamp: { tint: 0xb8ffd8, speed: -5, alpha: 0.22, life: 6000, freq: 300, size: 2 },
    mono: { tint: 0xffffff, speed: 6, alpha: 0.18, life: 7000, freq: 420, size: 1 },
    prism: { tint: 0xd9b8ff, speed: -18, alpha: 0.5, life: 4600, freq: 200, size: 1 },
  }[themeName] || { tint: 0xffffff, speed: -10, alpha: 0.4, life: 5000, freq: 250, size: 1 }

  const em = scene.add.particles(0, 0, 'px4', {
    x: { min: 0, max: GAME_W },
    y: { min: 40, max: GAME_H - 20 },
    lifespan: cfg.life,
    speedY: { min: cfg.speed - 8, max: cfg.speed + 8 },
    speedX: { min: -6, max: 6 },
    scale: { start: cfg.size, end: 0 },
    alpha: { start: cfg.alpha, end: 0 },
    tint: cfg.tint,
    frequency: cfg.freq,
    blendMode: 'ADD',
  })
  em.setScrollFactor(0).setDepth(-10)
  return em
}
