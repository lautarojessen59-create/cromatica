import Phaser from 'phaser'
import {
  TILE, GAME_W, GAME_H, THEMES, WORLD_NAMES, PLAYER_H,
} from '../core/constants.js'
import { buildLevel } from '../levels/build.js'
import { levelById, LEVELS, LORE } from '../levels/levels.js'
import { Player } from '../entities/player.js'
import { Enemy } from '../entities/enemies.js'
import { Boss } from '../entities/bosses.js'
import { Props } from '../entities/props.js'
import { InputKit } from '../core/input.js'
import { FX } from '../core/fx.js'
import { Dialogue } from '../ui/dialogue.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { get, save, addLore, addAchievement, unlockWorld, setSeen, seen } from '../core/save.js'
import { audio, musicThemeFor } from '../core/audio.js'
import { panel, label } from '../ui/widgets.js'
import { TXT } from '../core/tex.js'
import {
  HINTS, NPC_DIALOGUE, BOSS_INTRO, BOSS_OUTRO, GREY_INTRO, DEATH_LINES, INTRO,
} from '../data/story.js'

const ACH = {
  firstSpark: ['primera-chispa', 'Primera chispa'],
  firstBoss: ['primer-guardian', 'Primer guardián'],
  noHit: ['sin-raspones', 'Sin un rasguño'],
  speed: ['pies-ligeros', 'Pies ligeros'],
  allBosses: ['cinco-guardianes', 'Los cinco guardianes'],
  allLore: ['memoria-completa', 'Memoria completa'],
  grey: ['en-la-oscuridad', 'En la oscuridad'],
  finish: ['ultimo-color', 'El último color'],
}

export class GameScene extends Phaser.Scene {
  constructor() { super('Game') }

  init(data) {
    this.levelId = data.level || get().level || 1
    this.cpIndex = data.cp ?? -1
    this.runSparks = this.registry.get('runSparks') || 0
    this.lives = this.registry.get('lives') || 3
    this.busy = false
    this.reading = false
    this.ended = false
    this.bossActive = false
    this.bossDefeated = false
    this.damageTaken = 0
    this.time0 = 0
  }

  create() {
    this.level = levelById(this.levelId)
    this.built = buildLevel(this.level)
    this.levelWidth = this.built.width * TILE
    this.levelHeight = this.built.height * TILE
    this.theme = THEMES[this.level.theme]

    this.physics.world.setBounds(0, 0, this.levelWidth, this.levelHeight + 400)
    this.cameras.main.setBounds(0, 0, this.levelWidth, GAME_H)
    this.cameras.main.setBackgroundColor(this.theme.sky)

    this.fx = new FX(this)
    this.inp = new InputKit(this)

    this.bg = buildBackground(this, this.level.theme)
    this.amb = buildAmbience(this, this.level.theme)

    // ------------------------------------------------------------ tilemaps
    const map = this.make.tilemap({
      data: this.built.data, tileWidth: TILE, tileHeight: TILE,
    })
    const spacing = this.built.tilemap === 'mono' ? 0 : 1
    const ts = map.addTilesetImage('level', this.built.tilemap, TILE, TILE, 0, spacing)
    this.layer = map.createLayer(0, ts, 0, 0).setDepth(0)
    this.layer.setCollisionByExclusion([-1])

    const dmap = this.make.tilemap({
      data: this.built.decor, tileWidth: TILE, tileHeight: TILE,
    })
    const dts = dmap.addTilesetImage('decor', this.built.tilemap, TILE, TILE, 0, spacing)
    dmap.createLayer(0, dts, 0, 0).setDepth(1)

    // ------------------------------------------------------------ objects
    this.props = new Props(this, this.level, this.built)
    this.dlg = new Dialogue(this)

    // groups
    this.enemies = this.physics.add.group()
    this.shots = this.physics.add.group({ allowGravity: false })
    this.waves = this.physics.add.group({ allowGravity: false })

    // spawn point: checkpoint or level start
    let sx = this.level.start[0] * TILE + TILE / 2
    let sy = (this.level.start[1] + 1) * TILE - PLAYER_H / 2
    if (this.cpIndex >= 0 && this.props.checkpoints[this.cpIndex]) {
      const cp = this.props.checkpoints[this.cpIndex]
      sx = cp.x
      sy = cp.y - PLAYER_H / 2 - 2
    }
    this.player = new Player(this, sx, sy)
    this.player.canDouble = this.player.canDouble || get().unlocked.djump || this.level.world >= 2
    this.player.canDash = get().unlocked.dash || this.level.world >= 3

    this.cameras.main.startFollow(this.player, true, 0.12, 0.1)
    this.cameras.main.setDeadzone(40, 160)
    this.cameras.main.fadeIn(320, 7, 6, 15)

    // enemies from the level file
    for (const o of this.built.objs) {
      if (o.type === 'enemy') {
        this.spawnEnemy((o.x + 0.5) * TILE, (o.y + 1) * TILE, o.enemy, o.opts)
      }
    }

    // boss
    this.boss = null
    if (this.level.boss) {
      const [bx, by, kind] = this.level.boss
      this.boss = new Boss(this, bx, by, kind)
      this.boss.body.enable = true
    }

    // ------------------------------------------------------------ colliders
    this.physics.add.collider(this.player, this.layer)
    this.physics.add.collider(this.player, this.props.platforms)
    this.physics.add.collider(this.player, this.props.moverGroup)
    this.physics.add.collider(this.player, this.props.crates)
    this.physics.add.overlap(this.player, this.props.spikeBodies, (p, s) => this.hurtPlayer(1, s.x))
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyTouch, null, this)
    this.physics.add.collider(this.enemies, this.layer)
    this.physics.add.collider(this.enemies, this.props.platforms)
    this.physics.add.collider(this.enemies, this.props.moverGroup)
    this.physics.add.collider(this.enemies, this.props.crates)
    this.physics.add.collider(this.enemies, this.enemies)
    this.physics.add.overlap(this.player, this.shots, (p, s) => { this.killShot(s); this.hurtPlayer(1, s.x) })
    this.physics.add.overlap(this.player, this.waves, (p, s) => this.hurtPlayer(1, s.x))
    this.physics.add.collider(this.shots, this.layer, (s) => this.killShot(s))
    if (this.boss) {
      this.physics.add.collider(this.boss, this.layer)
      this.physics.add.collider(this.boss, this.props.platforms)
      this.physics.add.overlap(this.player, this.boss, () => {
        if (this.bossActive) this.hurtPlayer(1, this.boss.x)
      })
    }

    // ------------------------------------------------------------ darkness
    this.dark = null
    if (this.level.dark) {
      this.dark = this.add.renderTexture(0, 0, GAME_W, GAME_H).setOrigin(0).setScrollFactor(0).setDepth(90)
      this.player.lantern.setDepth(91).setAlpha(0.5)
    }

    this.prompt = this.add.text(0, 0, '', {
      ...TXT(16, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(0.5).setResolution(2).setDepth(60).setVisible(false)

    // checkpoint visuals already reached
    for (let i = 0; i <= this.cpIndex && i < this.props.checkpoints.length; i++) {
      const cp = this.props.checkpoints[i]
      cp.active = true
      cp.spr.setFrame(1)
      cp.glow.setAlpha(0.3)
    }

    this.time0 = this.time.now
    this.scene.launch('HUD')
    audio()?.music(musicThemeFor(this.level.world))
    this.events.emit('hud', this.hudState())
    this.events.emit('hint', HINTS[this.level.world] || '')

    this.events.on('boss-hp', () => this.events.emit('hud', this.hudState()))

    this.events.once('shutdown', () => {
      document.body.classList.remove('playing')
      this.scene.stop('HUD')
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
    document.body.classList.add('playing')

    // story beats
    this.time.delayedCall(420, () => {
      if (this.cpIndex >= 0) return
      if (this.level.id === 1 && !seen('intro')) {
        setSeen('intro')
        this.say(INTRO)
      } else if (this.level.dark && !seen('grey')) {
        setSeen('grey')
        this.say(GREY_INTRO)
        this.award(ACH.grey)
      }
    })
  }

  // ================================================================= helpers
  hudState() {
    return {
      hp: this.player ? this.player.health : 3,
      maxHp: 3,
      sparks: this.runSparks,
      lives: this.lives,
      shard: get().cleared.length,
      level: this.level.id,
      boss: this.boss && this.bossActive && !this.bossDefeated
        ? { name: this.boss.cfg.name, hp: this.boss.hp, max: this.boss.maxHp }
        : null,
    }
  }

  addScore(n) {
    this.runSparks += n
    this.registry.set('runSparks', this.runSparks)
    this.events.emit('hud', this.hudState())
  }

  award([id, labelText]) {
    if (addAchievement(id)) {
      this.events.emit('toast', `Logro - ${labelText}`)
      const a = audio(); if (a) a.sfx('unlock')
    }
  }

  hud() { this.events.emit('hud', this.hudState()) }

  say(lines, done) {
    if (this.dlg.active) return
    if (!lines || !lines.length) { done && done(); return }
    this.busy = true
    this.physics.pause()
    this.events.emit('hud-mode', 'dialog')
    this.dlg.play(lines, () => {
      this.busy = false
      this.physics.resume()
      this.events.emit('hud-mode', 'play')
      if (done) done()
    })
  }

  delayed(ms, fn) { this.time.delayedCall(ms, fn) }

  solidAt(x, y) {
    const t = this.layer.getTileAtWorldXY(x, y)
    return !!(t && t.index >= 0)
  }

  // ================================================================= enemies
  spawnEnemy(x, y, type, opts = {}) {
    if (this.enemies.getLength() > 40) return null
    const e = new Enemy(this, x, y, type, opts)
    this.enemies.add(e)
    return e
  }

  onEnemyTouch(p, e) {
    if (!e.active || e.dead || this.player.dead || this.player.dashT > 0) return
    const falling = this.player.body.velocity.y > 30
    const above = this.player.y < e.y - 10
    if (falling && above && e.canStomp) {
      e.stomp()
      this.player.bounce()
      this.fx.burst(e.x, e.y - 14, 0xffffff, 8, 80)
      this.fx.shake(0.006, 90)
    } else {
      this.hurtPlayer(1, e.x)
    }
  }

  hurtPlayer(n = 1, fromX = 0) {
    if (this.player.dead) return
    if (this.player.hurt(n, fromX)) {
      this.damageTaken++
      this.hud()
    }
  }

  enemyShot(x, y, vx, vy, tint = 0xffffff, gravity = false) {
    const s = this.physics.add.image(x, y, 'glow').setTint(tint).setScale(0.3).setDepth(7)
    s.body.setAllowGravity(gravity)
    s.body.setSize(12, 12)
    s.body.setOffset((s.width - 12) / 2, (s.height - 12) / 2)
    s.body.setVelocity(vx, vy)
    s.setData('life', 4200)
    this.shots.add(s)
    return s
  }

  killShot(s) {
    if (!s.active) return
    this.fx.burst(s.x, s.y, 0xffffff, 3, 40)
    s.destroy()
  }

  shockwave(x, y, dir, scale = 1) {
    const w = this.physics.add.image(x, y - 10, 'glow').setTint(0xffa14a).setScale(0.55 * scale).setDepth(7)
    w.body.setAllowGravity(false)
    w.body.setSize(20, 26)
    w.body.setOffset((w.width - 20) / 2, (w.height - 26) / 2)
    w.body.setVelocityX(dir * 170)
    w.setData('life', 1300)
    this.waves.add(w)
    this.fx.burst(x, y - 10, 0xffa14a, 8, 100)
  }

  fireRain(x) {
    this.enemyShot(x, 8, 0, 30, 0xff6a3c, true)
    this.fx.ring(x, 30, 0xff6a3c, 18)
  }

  dropSpark(x, y) {
    this.props.addItem({ x: Math.floor(x / TILE), y: Math.floor(y / TILE), item: 'spark' })
  }

  // ================================================================= player
  playerAttack() {
    const box = this.player.attackBox()
    const px = this.player.x
    let hit = false
    for (const e of this.enemies.getChildren()) {
      if (!e.active || e.dead) continue
      if (Phaser.Geom.Intersects.RectangleToRectangle(box, e.getBounds())) {
        e.hurt(1, px); hit = true
      }
    }
    if (this.boss && this.bossActive && this.boss.active && !this.bossDefeated) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(box, this.boss.getBounds())) {
        this.boss.hurt(1, px); hit = true
      }
    }
    for (const c of this.props.crates.getChildren()) {
      if (!c.active) continue
      const r = new Phaser.Geom.Rectangle(c.body.x, c.body.y, c.body.width, c.body.height)
      if (Phaser.Geom.Intersects.RectangleToRectangle(box, r)) { this.breakCrate(c); hit = true }
    }
    for (const s of this.shots.getChildren()) {
      if (s.active && Phaser.Math.Distance.Between(box.centerX, box.centerY, s.x, s.y) < 30) {
        this.killShot(s); hit = true
      }
    }
    const slash = this.add.image(px + this.player.facing * 16, this.player.y, 'sparkle')
      .setTint(0xffffff).setAlpha(0.9).setDepth(30).setFlipX(this.player.facing < 0)
    this.tweens.add({ targets: slash, alpha: 0, scale: 1.6, duration: 140, onComplete: () => slash.destroy() })
    if (hit) this.fx.hitstop(45)
  }

  breakCrate(c) {
    this.fx.burst(c.x, c.y - 10, 0xb06a3c, 10, 110)
    this.fx.shake(0.006, 100)
    const a = audio(); if (a) a.sfx('break')
    if (Math.random() < 0.4) this.props.addItem({
      x: Math.floor(c.x / TILE), y: Math.floor(c.y / TILE) - 1, item: 'spark',
    })
    c.destroy()
  }

  onPlayerDeath() {
    this.busy = true
    this.events.emit('hud-mode', 'dialog')
    this.events.emit('toast', DEATH_LINES[Math.floor(Math.random() * DEATH_LINES.length)])
    this.lives = Math.max(0, this.lives - 1)
    this.registry.set('lives', this.lives)
    this.hud()
    this.time.delayedCall(1250, () => {
      if (this.lives <= 0) {
        this.registry.set('lives', 3)
        this.registry.set('runSparks', 0)
        this.restartLevel(-1)
      } else {
        this.registry.set('runSparks', this.runSparks)
        this.restartLevel(this.cpIndex)
      }
    })
  }

  restartLevel(cp) {
    this.scene.stop('HUD')
    this.scene.restart({ level: this.levelId, cp })
  }

  // ================================================================= pickups
  checkPickups() {
    const p = this.player
    if (p.dead) return
    for (const it of this.props.items) {
      if (it.taken || !it.spr.active) continue
      if (Phaser.Math.Distance.Between(p.x, p.y, it.spr.x, it.spr.y) > 17) continue
      it.taken = true
      const a = audio()
      if (it.type === 'health') {
        if (p.heal(1)) { this.fx.floatText(it.spr.x, it.spr.y - 10, '+1', '#7fe08a'); a && a.sfx('heart') }
        else { it.taken = false; continue }
      } else if (it.type === 'shard') {
        this.fx.ring(it.spr.x, it.spr.y, 0xd9b8ff, 40)
        a && a.sfx('shard')
      } else {
        this.addScore(it.value)
        this.fx.floatText(it.spr.x, it.spr.y - 8, `+${it.value}`, '#fee481')
        a && a.sfx(it.type === 'bigspark' ? 'coin2' : 'coin')
        if (!get().achievements.includes('primera-chispa')) this.award(ACH.firstSpark)
      }
      this.fx.burst(it.spr.x, it.spr.y, it.type === 'health' ? 0x7fe08a : 0xfee481, 6, 60)
      this.tweens.add({
        targets: it.spr, y: it.spr.y - 14, alpha: 0, scale: 0.6, duration: 220, onComplete: () => it.spr.destroy(),
      })
    }
  }

  // ================================================================= interact
  nearest() {
    const p = this.player
    let best = null, bestD = 1e9, kind = null
    const consider = (obj, d, k) => { if (d < bestD) { best = obj; bestD = d; kind = k } }
    for (const l of this.props.lore) {
      if (l.taken) continue
      const d = Phaser.Math.Distance.Between(p.x, p.y, l.x, l.y)
      if (d < 26) consider(l, d, 'lore')
    }
    for (const n of this.props.npcs) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, n.x, n.y - 10)
      n.marker.setAlpha(d < 56 ? 0.9 : 0)
      if (d < 50) consider(n, d, 'npc')
    }
    for (const s of this.props.signs) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y - 10)
      if (d < 34) consider(s, d, 'sign')
    }
    return best ? { obj: best, kind } : null
  }

  interact(inp) {
    const near = this.nearest()
    if (near) {
      this.prompt.setVisible(true).setText(near.kind === 'npc' ? 'E · hablar' : 'E · leer')
      const o = near.obj
      this.prompt.setPosition(o.x, o.y - (near.kind === 'npc' ? 46 : 30))
    } else {
      this.prompt.setVisible(false)
    }
    if (!inp.interactPressed || !near) return
    if (near.kind === 'lore') this.openLore(near.obj)
    else if (near.kind === 'npc') {
      const lines = (NPC_DIALOGUE[near.obj.id] || (() => []))(this.level.world)
      this.say(lines)
      near.obj.spr.setFlipX(this.player.x < near.obj.x)
    } else if (near.kind === 'sign') {
      this.say([{ who: 'sign', text: near.obj.text }])
    }
  }

  openLore(item) {
    this.reading = true
    item.taken = true
    addLore(item.id)
    this.addScore(10)
    const a = audio(); if (a) a.sfx('uiOpen')
    const page = LORE[item.id]
    this.fx.ring(item.x, item.y, 0xfee481, 34)
    item.spr.destroy()
    item.glow.destroy()

    const c = this.add.container(0, 0).setDepth(400).setScrollFactor(0)
    const dimR = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.72).setOrigin(0)
    const p = panel(this, 86, 62, GAME_W - 172, 236, { fill: 0x141126, border: 0x6a648f, accent: 0xfee481 })
    const t = label(this, 108, 80, page.title, 16, '#fee481')
    const body = this.add.text(108, 108, page.text, {
      fontFamily: 'kenney', fontSize: '16px', color: '#e8e4f0', lineSpacing: 4,
      wordWrap: { width: GAME_W - 216 },
    }).setResolution(2)
    const close = this.add.text(GAME_W / 2, 274, 'E / Enter para guardar el recuerdo', {
      ...TXT(16, '#959ab1'),
    }).setOrigin(0.5).setResolution(2)
    c.add([dimR, p, t, body, close])
    this.tweens.add({ targets: close, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 })
    this.loreBox = c
    this.events.emit('hud-mode', 'lore')
    this.physics.pause()

    if (get().lore.length >= 12) this.award(ACH.allLore)
    this.hud()
  }

  closeLore() {
    if (!this.reading) return
    this.reading = false
    if (this.loreBox) { this.loreBox.destroy(); this.loreBox = null }
    this.physics.resume()
    this.events.emit('hud-mode', 'play')
    const a = audio(); if (a) a.sfx('uiClose')
  }

  // ================================================================= boss
  startBoss() {
    if (this.bossActive || !this.boss) return
    this.bossActive = true
    this.events.emit('hud', this.hudState())
    audio()?.music('boss')
    this.say(BOSS_INTRO[this.boss.kind] || [], () => {
      if (this.boss) this.boss.body.setAllowGravity(this.boss.cfg.gravity)
    })
    this.events.emit('toast', this.boss.cfg.name)
    this.cameras.main.shake(260, 0.006)
  }

  onBossDefeated(kind) {
    if (this.bossDefeated) return
    this.bossDefeated = true
    this.award(ACH.firstBoss)
    const bxp = this.boss ? this.boss.x : this.player.x
    const byp = this.boss ? this.boss.y - 40 : this.player.y - 40
    this.boss = null
    this.props.openDoor()
    this.delayed(380, () => {
      this.props.addItem({ x: Math.floor(bxp / TILE), y: Math.floor(byp / TILE), item: 'shard' })
      this.events.emit('toast', 'Fragmento del Prisma recuperado')
      this.hud()
    })
    this.say(BOSS_OUTRO[kind] || [])
    if (this.level.id === 5) this.award(ACH.finish)
    save()
  }

  // ================================================================= level end
  finishLevel() {
    if (this.ended) return
    this.ended = true
    this.busy = true
    this.events.emit('hud-mode', 'dialog')
    const secs = Math.max(1, Math.round((this.time.now - this.time0) / 1000))
    const d = get()
    const id = this.level.id
    if (!d.cleared.includes(id)) d.cleared.push(id)
    d.shards = d.cleared.length
    d.totalSparks = (d.totalSparks || 0) + this.runSparks
    const best = d.best[id] || { score: 0, time: 999999 }
    best.score = Math.max(best.score, this.runSparks)
    best.time = Math.min(best.time, secs)
    d.best[id] = best
    if (this.level.world < 5) unlockWorld(this.level.world + 1)
    d.level = Math.min(5, this.level.world + 1)
    save()
    if (this.damageTaken === 0) this.award(ACH.noHit)
    if (id === 1 && secs < 100) this.award(ACH.speed)
    if (d.cleared.length >= 5) this.award(ACH.allBosses)

    const a = audio()
    if (a) { a.stop(); a.sfx('jingleVictory') }
    this.player.setVelocity(0, 0)
    this.player.body.enable = false
    this.cameras.main.fadeOut(650, 240, 230, 255)
    this.time.delayedCall(760, () => {
      this.scene.stop('HUD')
      if (id === 5) this.scene.start('Ending')
      else this.scene.start('LevelEnd', {
        level: id, score: this.runSparks, time: secs,
        noHit: this.damageTaken === 0, shard: true,
      })
    })
  }

  pauseGame() {
    if (this.busy || this.ended || this.reading) return
    this.scene.pause()
    this.scene.launch('Pause', { level: this.levelId })
    this.scene.bringToTop('Pause')
    audio()?.pause()
    const a = audio(); if (a) a.sfx('pause')
  }

  // ================================================================= update
  update(time, delta) {
    const inp = this.inp.poll()
    this.bg.update(this.cameras.main)

    if (this.dark) this.drawDarkness()

    if (this.dlg.active) {
      this.dlg.update(delta, inp)
      this.props.update(time, delta, null)
      return
    }
    if (this.reading) {
      if (inp.confirmPressed || inp.interactPressed || inp.backPressed) this.closeLore()
      return
    }
    if (this.ended) return
    if (inp.pausePressed) { this.pauseGame(); return }

    if (this.player.dead) {
      this.props.update(time, delta, null)
      return
    }

    if (!this.busy) this.player.update(time, delta, inp)
    this.props.update(time, delta, this.player)

    if (!this.busy) {
      for (const e of this.enemies.getChildren()) {
        if (e.active && !e.dead) e.update(time, delta)
      }
      if (this.boss && this.bossActive && this.boss.active && !this.bossDefeated) {
        this.boss.update(time, delta)
      }
      if (this.boss && !this.bossActive && !this.bossDefeated &&
          this.player.body.blocked.down && this.player.x > this.boss.x - 260) {
        this.startBoss()
      }
    }

    // projectiles
    for (const g of [this.shots, this.waves]) {
      for (const s of g.getChildren()) {
        if (!s.active) continue
        s.setData('life', s.getData('life') - delta)
        if (s.getData('life') <= 0) s.destroy()
      }
    }

    // water
    const w = this.props.inWater(this.player.x, this.player.y + 4)
    const wasSwimming = this.player.swimming
    this.player.swimming = !!w
    if (this.player.swimming && !wasSwimming) {
      this.fx.dust(this.player.x, this.player.y + 8, 6)
      const a = audio(); if (a) a.sfx('splash')
    }

    this.checkPickups()

    // checkpoints
    for (let i = 0; i < this.props.checkpoints.length; i++) {
      const cp = this.props.checkpoints[i]
      if (cp.active) continue
      if (Math.abs(this.player.x - cp.x) < 20 && Math.abs(this.player.y - (cp.y - 20)) < 34) {
        this.props.activateCheckpoint(cp)
        this.cpIndex = i
        this.fx.ring(cp.x, cp.y - 30, 0xffe9a8, 40)
        this.events.emit('toast', 'Farol encendido - punto de control')
      }
    }

    // exit door
    const door = this.props.door
    this.nearDoor = false
    if (door) {
      const near = Math.abs(this.player.x - door.x) < 22 && Math.abs(this.player.y - (door.y - 18)) < 40
      if (near && door.open) this.finishLevel()
      else if (near && !door.open) this.nearDoor = true
    }

    if (!this.busy) {
      this.interact(inp)
      if (!this.prompt.visible && this.nearDoor) {
        this.prompt.setVisible(true).setText('sellada por el guardián').setPosition(door.x, door.y - 46)
      }
    } else this.prompt.setVisible(false)

    // achievements for lore count / shards
    if (get().lore.length >= 12) this.award(ACH.allLore)
  }

  drawDarkness() {
    const cam = this.cameras.main
    const lx = this.player.x - cam.scrollX
    const ly = this.player.y - 6 - cam.scrollY
    this.dark.clear()
    this.dark.fill(0x05040a, 0.92)
    this.dark.erase('light-amb', lx - 450, ly - 450)
    this.dark.erase('light-wide', lx - 260, ly - 260)
    this.dark.erase('light', lx - 160, ly - 160)
  }
}
