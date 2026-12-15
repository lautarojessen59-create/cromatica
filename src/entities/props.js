import Phaser from 'phaser'
import { TILE, THEMES } from '../core/constants.js'
import { isPixel, isMono, platTile, tileKey } from '../levels/build.js'
import { audio } from '../core/audio.js'

const NPC_FRAME = { tilo: 0, ocre: 2, custodia: 4, iris: 6 }

// Adds a solid, invisible collision rectangle to a group.
function solidRect(scene, group, cx, cy, w, h, oneWay = false) {
  const r = scene.add.rectangle(cx, cy, w, h, 0xffffff, 0)
  scene.physics.add.existing(r, true)
  const b = r.body
  b.position.set(cx - w / 2, cy - h / 2)
  b.updateCenter()
  if (oneWay) {
    b.checkCollision.down = false
    b.checkCollision.left = false
    b.checkCollision.right = false
  }
  group.add(r)
  return r
}

export class Props {
  constructor(scene, level, built) {
    this.scene = scene
    this.level = level
    this.pixel = isPixel(level)
    this.mono = isMono(level)
    this.tex = tileKey(level)
    this.platforms = scene.physics.add.staticGroup()
    this.crates = scene.physics.add.staticGroup()
    this.spikeBodies = scene.physics.add.staticGroup()
    this.moverGroup = scene.physics.add.group({ allowGravity: false, immovable: true })
    this.movers = []
    this.ghosts = []
    this.water = []
    this.items = []
    this.lore = []
    this.checkpoints = []
    this.npcs = []
    this.signs = []
    this.spikesVisual = []
    this.door = null
    this.boss = null
    this.goalTile = level.goal
    this.build(built.objs)
  }

  build(objs) {
    for (const o of objs) {
      switch (o.type) {
        case 'plat': this.addPlat(o); break
        case 'ghost': this.addGhost(o); break
        case 'spike': this.addSpikes(o); break
        case 'water': this.addWater(o); break
        case 'crate': this.addCrate(o); break
        case 'enemy': break // handled by the Game scene
        case 'item': this.addItem(o); break
        case 'lore': this.addLore(o); break
        case 'cp': this.addCheckpoint(o); break
        case 'npc': this.addNpc(o); break
        case 'sign': this.addSign(o); break
        case 'boss': this.boss = o; break
      }
    }
    this.addDoor()
  }

  // ------------------------------------------------------------------ solids
  platFrame(kind) {
    return platTile(this.level, kind)
  }

  addPlat(o) {
    const x = o.x * TILE, y = o.y * TILE, w = o.w * TILE
    const frame = this.platFrame(o.kind)
    const vis = this.scene.add.tileSprite(x + w / 2, y + TILE / 2, w, TILE, this.tex, frame).setDepth(3)
    if (o.oneway) {
      const body = solidRect(this.scene, this.platforms, x + w / 2, y + 4, w, 8, true)
      body.setData('vis', vis)
    } else {
      const b = this.scene.add.rectangle(x + w / 2, y + 4, w, 8, 0xffffff, 0)
      this.scene.physics.add.existing(b, true)
      this.platforms.add(b)
    }
    if (o.move) {
      // real moving platform
      const hold = this.scene.add.rectangle(x + w / 2, y + 4, w, 8, 0xffffff, 0)
      this.scene.physics.add.existing(hold)
      hold.body.setAllowGravity(false)
      hold.body.setImmovable(true)
      hold.body.checkCollision.down = false
      hold.body.checkCollision.left = false
      hold.body.checkCollision.right = false
      this.moverGroup.add(hold)
      const d = o.dist * TILE
      const tween = { duration: o.time, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }
      if (o.move === 'x') tween.x = hold.x + d
      else tween.y = hold.y - d
      this.scene.tweens.add({ targets: hold, ...tween })
      this.movers.push({ vis, hold, w, prevX: hold.x, prevY: hold.y, dx: 0, dy: 0 })
      // remove the static body added above (we keep only the moving one)
      const dupe = this.platforms.getChildren().slice(-1)[0]
      if (dupe) dupe.destroy()
    }
    return vis
  }

  addGhost(o) {
    const x = o.x * TILE, y = o.y * TILE, w = o.w * TILE
    const vis = this.scene.add.tileSprite(x + w / 2, y + TILE / 2, w, TILE, this.tex, this.mono ? 3 : 181)
      .setDepth(2).setAlpha(0.16)
    const b = this.scene.add.rectangle(x + w / 2, y + 4, w, 8, 0xffffff, 0)
    this.scene.physics.add.existing(b, true)
    b.body.checkCollision.down = false
    b.body.checkCollision.left = false
    b.body.checkCollision.right = false
    this.platforms.add(b)
    b.body.enable = false
    this.ghosts.push({ vis, body: b, cx: x + w / 2, cy: y + TILE / 2, w, lit: false })
  }

  addSpikes(o) {
    for (let i = 0; i < o.w; i++) {
      const bx = (o.x + i) * TILE
      const by = (o.y + 1) * TILE
      if (this.pixel) {
        const img = this.scene.add.image(bx + TILE / 2, by, 'spike')
          .setOrigin(0.5, 1).setDepth(4)
        this.spikesVisual.push(img)
      } else {
        const img = this.scene.add.image(bx + TILE / 2, by, 'spike1b').setOrigin(0.5, 1).setDepth(4)
        this.spikesVisual.push(img)
      }
      solidRect(this.scene, this.spikeBodies, bx + TILE / 2, by - 5, 14, 8)
    }
  }

  addWater(o) {
    const x = o.x * TILE, y = o.y * TILE, w = o.w * TILE, h = o.h * TILE
    const topFrame = this.pixel ? 53 : (this.mono ? 7 : 163)
    const bodyFrame = this.pixel ? 74 : (this.mono ? 7 : 164)
    const top = this.scene.add.tileSprite(x, y, w, TILE, this.tex, topFrame)
      .setOrigin(0).setDepth(9).setAlpha(0.85)
    const body = this.scene.add.tileSprite(x, y + TILE, w, h - TILE, this.tex, bodyFrame)
      .setOrigin(0).setDepth(9).setAlpha(0.75)
    this.scene.tweens.add({ targets: [top, body], alpha: 0.55, duration: 1400, yoyo: true, repeat: -1 })
    this.water.push({ rect: new Phaser.Geom.Rectangle(x, y + 6, w, h - 6), top, body })
  }

  addCrate(o) {
    const x = o.x * TILE + TILE / 2, y = o.y * TILE + TILE
    const img = this.scene.add.image(x, y, 'tiles', 47).setOrigin(0.5, 1).setDepth(4)
    this.scene.physics.add.existing(img, true)
    img.body.setSize(16, 16)
    img.body.position.set(x - 8, y - 16)
    img.body.updateCenter()
    this.crates.add(img)
    img.setData('hp', 1)
  }

  // ------------------------------------------------------------------ pickups
  addItem(o) {
    const x = o.x * TILE + TILE / 2, y = o.y * TILE + TILE / 2
    let key = 'props', frame = 11, scale = 1, tint = null
    let value = 5
    if (o.item === 'bigspark') { frame = 4; tint = 0xffd166; scale = 1.35; value = 25 }
    else if (o.item === 'health') { frame = 7; value = 0 }
    else if (o.item === 'shard') { frame = 2; tint = 0xd9b8ff; scale = 1.6 }
    const spr = this.scene.add.image(x, y, key, frame).setDepth(5).setScale(scale)
    if (tint) spr.setTint(tint)
    this.scene.tweens.add({
      targets: spr, y: y - 4, duration: 900 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    })
    if (o.item === 'shard') {
      this.scene.tweens.add({ targets: spr, angle: 360, duration: 6000, repeat: -1 })
      this.scene.add.image(x, y, 'glow').setTint(0xd9b8ff).setAlpha(0.35).setScale(1.4).setDepth(4)
    }
    this.items.push({ spr, type: o.item, value, taken: false, x, y })
  }

  addLore(o) {
    const x = o.x * TILE + TILE / 2, y = o.y * TILE + TILE / 2
    const glow = this.scene.add.image(x, y, 'glow').setTint(0xfee481).setAlpha(0.22).setScale(0.9).setDepth(4)
    const spr = this.scene.add.image(x, y, 'props', 6).setDepth(5)
    this.scene.tweens.add({ targets: spr, y: y - 3, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.scene.tweens.add({ targets: glow, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 })
    this.lore.push({ spr, glow, id: o.id, x, y, taken: false })
  }

  addCheckpoint(o) {
    const x = o.x * TILE + TILE / 2, y = o.y * TILE + TILE
    const spr = this.scene.add.image(x, y, 'props', 0).setOrigin(0.5, 1).setDepth(4)
    const glow = this.scene.add.image(x, y - 44, 'glow').setTint(0xffe9a8).setAlpha(0).setScale(1.1).setDepth(3)
    this.checkpoints.push({ spr, glow, x, y, active: false })
  }

  activateCheckpoint(cp) {
    cp.active = true
    cp.spr.setFrame(1)
    cp.glow.setAlpha(0.55)
    this.scene.tweens.add({ targets: cp.glow, alpha: 0.28, duration: 1100, yoyo: true, repeat: -1 })
    const a = audio(); if (a) a.sfx('checkpoint')
  }

  addNpc(o) {
    const x = o.x * TILE + TILE / 2, y = o.y * TILE + TILE
    const spr = this.scene.add.sprite(x, y, 'npcs', NPC_FRAME[o.id] || 0).setOrigin(0.5, 1).setDepth(4)
    spr.play(`npc-${o.id}`)
    const marker = this.scene.add.text(x, y - 30, '!', {
      fontFamily: 'kenney', fontSize: '16px', color: '#fee481', stroke: '#0b0a14', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(5).setAlpha(0)
    this.scene.tweens.add({ targets: marker, y: y - 34, duration: 700, yoyo: true, repeat: -1 })
    this.npcs.push({ spr, marker, id: o.id, x, y })
  }

  addSign(o) {
    const x = o.x * TILE + TILE / 2, y = o.y * TILE + TILE
    const spr = this.scene.add.image(x, y, 'tiles', 84).setOrigin(0.5, 1).setDepth(4)
    this.signs.push({ spr, x, y, text: o.text })
  }

  addDoor() {
    const t = this.level.goal
    const x = t[0] * TILE + TILE / 2, y = t[1] * TILE + TILE
    const spr = this.scene.add.image(x, y, 'props', 9).setOrigin(0.5, 1).setDepth(4)
    const glow = this.scene.add.image(x, y - 24, 'glow').setTint(0xffe9a8).setAlpha(0).setScale(1.6).setDepth(3)
    this.door = { spr, glow, x, y, open: false }
  }

  openDoor() {
    if (!this.door || this.door.open) return
    this.door.open = true
    this.door.spr.setFrame(10)
    this.door.glow.setAlpha(0.5)
    this.scene.tweens.add({ targets: this.door.glow, alpha: 0.24, duration: 1200, yoyo: true, repeat: -1 })
    this.scene.fx.ring(this.door.x, this.door.y - 18, 0xffe9a8, 60)
    const a = audio(); if (a) a.sfx('switch')
  }

  // ------------------------------------------------------------------ update
  update(time, delta, player) {
    // moving platforms: sync visuals + carry the player
    for (const m of this.movers) {
      const dx = m.hold.x - m.prevX
      const dy = m.hold.y - m.prevY
      m.prevX = m.hold.x; m.prevY = m.hold.y
      m.dx = dx; m.dy = dy
      m.vis.x = m.hold.x
      m.vis.y = m.hold.y + 5
      if (!player || !player.body) continue
      const half = m.w / 2
      const riding = Math.abs(player.body.bottom - (m.hold.y - 4)) < 12 &&
        Math.abs(player.x - m.hold.x) < half + 8
      if (riding) {
        if (dx) player.x += dx
        if (dy) {
          player.y += dy
          if (dy < 0) player.body.velocity.y = Math.min(player.body.velocity.y, 0)
        }
      }
    }

    // ghost platforms only exist while the lantern touches them
    for (const g of this.ghosts) {
      const lit = player
        ? Phaser.Math.Distance.Between(player.x, player.y, g.cx, g.cy) < 132
        : false
      if (lit !== g.lit) {
        g.lit = lit
        g.body.body.enable = lit
        this.scene.tweens.killTweensOf(g.vis)
        this.scene.tweens.add({ targets: g.vis, alpha: lit ? 0.9 : 0.16, duration: 160 })
      }
      if (lit && Math.random() < 0.06) {
        this.scene.fx.burst(g.cx + (Math.random() - 0.5) * g.w, g.cy, 0xffffff, 1, 12)
      }
    }
  }

  inWater(x, y) {
    for (const w of this.water) if (w.rect.contains(x, y)) return w
    return null
  }

  nearest(prefix, x, y, range) {
    const arr = this[prefix]
    let best = null, bestD = range
    for (const o of arr) {
      if (o.taken) continue
      const d = Phaser.Math.Distance.Between(x, y, o.x, o.y)
      if (d < bestD) { best = o; bestD = d }
    }
    return best
  }
}
