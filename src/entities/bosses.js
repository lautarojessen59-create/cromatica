import Phaser from 'phaser'
import { audio } from '../core/audio.js'

const CFG = {
  raiz: { tex: 'boss_raiz', anim: 'raiz-idle', hp: 16, w: 34, h: 40, gravity: true, name: 'Guardián Raíz', tint: 0x9fe08a },
  wasp: { tex: 'boss_wasp', anim: 'wasp-fly', hp: 20, w: 36, h: 26, gravity: false, name: 'Avispa Reina', tint: 0xffd166 },
  ceniza: { tex: 'boss_ceniza', anim: 'ceniza-idle', hp: 24, w: 34, h: 40, gravity: true, name: 'Custodio de Ceniza', tint: 0xff8a5c },
  vacio: { tex: 'boss_vacio', anim: 'vacio-idle', hp: 28, w: 36, h: 34, gravity: false, name: 'El Vacío', tint: 0xc9a6ff },
  silencio: { tex: 'boss_silencio', anim: 'silencio-idle', hp: 34, w: 26, h: 42, gravity: false, name: 'El Silencio', tint: 0xffb3d1 },
}

export class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind) {
    const cfg = CFG[kind]
    super(scene, x * 18 + 9, y * 18 + 18, cfg.tex, 0)
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.kind = kind
    this.cfg = cfg
    this.hp = cfg.hp
    this.maxHp = cfg.hp
    this.phase = 1
    this.setDepth(7)
    this.setOrigin(0.5, 1)
    this.body.setSize(cfg.w, cfg.h)
    this.body.setOffset((this.width - cfg.w) / 2, this.height - cfg.h)
    this.body.setAllowGravity(cfg.gravity)
    this.body.setImmovable(false)
    this.body.setDragX(600)
    this.play(cfg.anim)
    this.dir = -1
    this.act = 'idle'
    this.actT = 900
    this.cd = 1200
    this.invuln = 0
    this.dead = false
    this.dying = false
    this.spawnX = this.x
    this.spawnY = this.y
    this.setFlipX(false)
    if (!cfg.gravity) this.baseY = this.y
  }

  get phase2() { return this.hp <= this.maxHp * 0.55 }
  get phase3() { return this.hp <= this.maxHp * 0.25 }

  update(time, delta) {
    if (this.dead) return
    const dt = delta / 1000
    this.invuln = Math.max(0, this.invuln - delta)
    this.actT -= delta
    const p = this.scene.player
    const dx = p.x - this.x
    const dist = Math.hypot(dx, p.y - this.y)

    if (this.hp <= this.maxHp * 0.55 && this.phase === 1) this.enterPhase(2)
    if (this.hp <= this.maxHp * 0.25 && this.phase === 2) this.enterPhase(3)

    if (this.act === 'hurt') {
      if (this.actT <= 0) this.act = 'idle', this.actT = 500
      return
    }

    if (this.actT <= 0) this.choose(dt, dx, dist)
    this.runAct(dt, dx, dist)
    if (this.kind !== 'raiz' && this.kind !== 'ceniza') this.setFlipX(dx < 0)
  }

  enterPhase(n) {
    this.phase = n
    this.scene.fx.flash(n === 3 ? 0xff3355 : 0xffffff, 0.5, 260)
    this.scene.fx.shake(0.02, 500)
    const a = audio(); if (a) a.sfx('glitch')
    this.scene.events.emit('boss-phase', n)
  }

  choose(dt, dx, dist) {
    const p = this.scene.player
    const r = Math.random()
    if (this.kind === 'raiz') {
      if (r < 0.32) { this.act = 'walk'; this.actT = 1100; this.dir = dx > 0 ? 1 : -1 }
      else if (r < 0.6) { this.act = 'slam'; this.actT = 900 }
      else if (r < 0.8) { this.act = 'spawn'; this.actT = 700 }
      else { this.act = 'throw'; this.actT = 900 }
    } else if (this.kind === 'wasp') {
      if (r < 0.36) { this.act = 'dive'; this.actT = 900; this.dir = dx > 0 ? 1 : -1 }
      else if (r < 0.66) { this.act = 'shoot'; this.actT = 900 }
      else if (r < 0.84 && this.phase >= 2) { this.act = 'spawn'; this.actT = 600 }
      else { this.act = 'hover'; this.actT = 900 }
    } else if (this.kind === 'ceniza') {
      if (r < 0.36) { this.act = 'charge'; this.actT = 1100; this.dir = dx > 0 ? 1 : -1 }
      else if (r < 0.65) { this.act = 'fire'; this.actT = 900 }
      else if (r < 0.85 && this.phase >= 2) { this.act = 'rain'; this.actT = 1200 }
      else { this.act = 'walk'; this.actT = 800; this.dir = dx > 0 ? 1 : -1 }
    } else if (this.kind === 'vacio') {
      if (r < 0.34) { this.act = 'teleport'; this.actT = 700 }
      else if (r < 0.64) { this.act = 'ring'; this.actT = 900 }
      else if (r < 0.82 && this.phase >= 2) { this.act = 'summon'; this.actT = 700 }
      else { this.act = 'pull'; this.actT = 900 }
    } else {
      if (r < 0.3) { this.act = 'blink'; this.actT = 650 }
      else if (r < 0.58) { this.act = 'slash'; this.actT = 850 }
      else if (r < 0.78) { this.act = 'fan'; this.actT = 850 }
      else if (this.phase >= 2) { this.act = 'clones'; this.actT = 800 }
      else { this.act = 'orbs'; this.actT = 800 }
    }
    this.actDone = false
  }

  runAct(dt, dx, dist) {
    const p = this.scene.player
    const ground = this.kind === 'raiz' || this.kind === 'ceniza'
    switch (this.act) {
      case 'walk':
        if (this.body.blocked.left) this.dir = 1
        if (this.body.blocked.right) this.dir = -1
        this.body.setVelocityX(this.dir * (this.phase >= 2 ? 54 : 38) * (ground ? 1 : 0.6))
        this.setFlipX(this.dir < 0)
        break
      case 'slam': {
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocityY(-370)
          this.body.setVelocityX(Math.sign(dx) * 40)
        }
        if (this.body.blocked.down && this.body.velocity.y >= 0 && this.actT < 600 && !this.slammed) {
          this.slammed = true
          this.scene.fx.shake(0.022, 320)
          const a = audio(); if (a) a.sfx('explode')
          this.scene.shockwave(this.x - 20, this.body.bottom, -1)
          this.scene.shockwave(this.x + 20, this.body.bottom, 1)
          if (this.phase >= 2) this.scene.shockwave(this.x, this.body.bottom, 1, 0.5)
        }
        break
      }
      case 'spawn': {
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocityX(0)
          const t = this.kind === 'raiz' ? 'broto' : this.kind === 'wasp' ? 'volador' : 'eco'
          for (let i = 0; i < (this.phase >= 3 ? 3 : 2); i++) {
            this.scene.spawnEnemy(this.x + (i - 1) * 22, this.y - 10, t, { dir: i % 2 ? 1 : -1 })
          }
          const a = audio(); if (a) a.sfx('shoot2')
        }
        break
      }
      case 'throw': {
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocityX(0)
          const ang = Math.atan2(p.y - 10 - (this.y - 30), p.x - this.x)
          this.scene.enemyShot(this.x, this.y - 34, Math.cos(ang) * 110, Math.sin(ang) * 110, 0x7fe08a)
          const a = audio(); if (a) a.sfx('shoot')
        }
        break
      }
      case 'dive': {
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocity((dx > 0 ? 1 : -1) * 190, 70)
        }
        if (this.actT < 300) this.body.setVelocityY(-60)
        break
      }
      case 'shoot': {
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocity(0, 0)
          const base = Math.atan2(p.y - (this.y - 20), p.x - this.x)
          for (let i = -1; i <= 1; i++) {
            const a2 = base + i * 0.22
            this.scene.enemyShot(this.x, this.y - 22, Math.cos(a2) * 130, Math.sin(a2) * 130, 0xffd166)
          }
          const a = audio(); if (a) a.sfx('shoot2')
        }
        break
      }
      case 'hover':
        this.body.setVelocityY((this.baseY - this.y) * 2)
        this.body.setVelocityX(Math.sign(dx) * 26)
        break
      case 'charge':
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocityX(this.dir * 220)
        }
        if (this.body.blocked.left || this.body.blocked.right) this.body.setVelocityX(-this.body.velocity.x * 0.4)
        break
      case 'fire': {
        if (!this.actDone) {
          this.actDone = true
          this.body.setVelocityX(0)
          for (let i = 0; i < 3; i++) {
            this.scene.delayed(i * 160, () => {
              if (!this.active) return
              const d = (i - 1) * 90
              this.scene.enemyShot(this.x, this.body.bottom - 10, d, -160, 0xff6a3c)
            })
          }
          const a = audio(); if (a) a.sfx('shoot')
        }
        break
      }
      case 'rain': {
        if (!this.actDone) {
          this.actDone = true
          for (let i = 0; i < 4; i++) {
            const fx = this.scene.player.x + (i - 1.5) * 46
            this.scene.delayed(i * 220, () => this.scene.fireRain(fx))
          }
        }
        break
      }
      case 'teleport': {
        if (!this.actDone) {
          this.actDone = true
          this.scene.fx.burst(this.x, this.y - 20, 0xc9a6ff, 14, 130)
          const nx = Phaser.Math.Clamp(p.x + (Math.random() < 0.5 ? -110 : 110), 80, this.scene.levelWidth - 80)
          this.setPosition(nx, this.baseY)
          this.body.setVelocity(0, 0)
          this.scene.fx.ring(this.x, this.y - 20, 0x7e52be, 40)
          const a = audio(); if (a) a.sfx('glitch')
        }
        break
      }
      case 'ring': {
        if (!this.actDone) {
          this.actDone = true
          for (let i = 0; i < 8; i++) {
            const a2 = (Math.PI * 2 * i) / 8
            this.scene.enemyShot(this.x, this.y - 24, Math.cos(a2) * 100, Math.sin(a2) * 100, 0xc9a6ff)
          }
          const a = audio(); if (a) a.sfx('shoot2')
        }
        break
      }
      case 'pull':
        this.body.setVelocityX(Math.sign(dx) * 20)
        if (this.actT > 200 && Math.abs(p.x - this.x) < 240) p.body.velocity.x += Math.sign(this.x - p.x) * 3.4
        break
      case 'summon': {
        if (!this.actDone) {
          this.actDone = true
          for (let i = 0; i < 2; i++) this.scene.spawnEnemy(this.x + (i ? 40 : -40), this.y - 10, 'eco')
          const a = audio(); if (a) a.sfx('glitch')
        }
        break
      }
      case 'blink': {
        if (!this.actDone) {
          this.actDone = true
          this.scene.fx.burst(this.x, this.y - 20, 0xffb3d1, 10, 90)
          this.setPosition(Phaser.Math.Clamp(p.x + (Math.random() < 0.5 ? -70 : 70), 60, this.scene.levelWidth - 60), p.y - 60)
          this.scene.fx.ring(this.x, this.y - 20, 0xf07ea6, 34)
          const a = audio(); if (a) a.sfx('glitch')
        }
        break
      }
      case 'slash': {
        if (!this.actDone) {
          this.actDone = true
          this.scene.fx.ring(this.x, this.y - 20, 0xf07ea6, 48)
          if (Phaser.Math.Distance.Between(p.x, p.y, this.x, this.y) < 66) p.hurt(1, this.x)
          const a = audio(); if (a) a.sfx('attack')
        }
        break
      }
      case 'fan': {
        if (!this.actDone) {
          this.actDone = true
          const base = Math.atan2(p.y - (this.y - 20), p.x - this.x)
          for (let i = -2; i <= 2; i++) {
            const a2 = base + i * 0.16
            this.scene.enemyShot(this.x, this.y - 22, Math.cos(a2) * 120, Math.sin(a2) * 120, 0xffb3d1)
          }
          const a = audio(); if (a) a.sfx('shoot')
        }
        break
      }
      case 'clones': {
        if (!this.actDone) {
          this.actDone = true
          for (let i = 0; i < (this.phase >= 3 ? 3 : 2); i++) {
            this.scene.spawnEnemy(this.x + (i - 1) * 30, this.y - 20, 'eco')
          }
          const a = audio(); if (a) a.sfx('glitch')
        }
        break
      }
      case 'orbs': {
        if (!this.actDone) {
          this.actDone = true
          for (let i = 0; i < 5; i++) {
            const a2 = (Math.PI * 2 * i) / 5 + Math.random()
            this.scene.enemyShot(this.x, this.y - 22, Math.cos(a2) * 90, Math.sin(a2) * 90, 0xb48cf2)
          }
        }
        break
      }
    }
  }

  hurt(n = 1, fromX = this.x, source = 'attack') {
    if (this.dead || this.dying || this.invuln > 0) return false
    this.hp = Math.max(0, this.hp - n)
    this.invuln = 260
    this.setTint(0xffffff)
    this.scene.time.delayedCall(80, () => { if (this.active) this.clearTint() })
    this.scene.fx.burst(this.x, this.y - 24, this.cfg.tint, 8, 100)
    this.scene.fx.hitstop(50)
    const a = audio(); if (a) a.sfx('hit')
    this.scene.events.emit('boss-hp', { hp: this.hp, max: this.maxHp })
    if (this.hp <= 0) this.die()
    return true
  }

  die() {
    if (this.dying) return
    this.dying = true
    this.body.setVelocity(0, 0)
    this.body.enable = false
    this.scene.fx.flash(0xffffff, 0.7, 500)
    this.scene.fx.shake(0.03, 900)
    for (let i = 0; i < 8; i++) {
      this.scene.delayed(i * 90, () => {
        this.scene.fx.burst(this.x + (Math.random() - 0.5) * 40, this.y - Math.random() * 50, this.cfg.tint, 10, 130)
        this.scene.fx.ring(this.x, this.y - 24, 0xffffff, 20 + i * 6)
      })
    }
    const a = audio(); if (a) a.sfx('explode')
    this.scene.tweens.add({ targets: this, alpha: 0, duration: 1200, delay: 500 })
    this.scene.delayed(1500, () => {
      this.dead = true
      this.scene.onBossDefeated(this.kind)
      this.destroy()
    })
  }

  destroy(fromScene) {
    if (this.scene && this.scene.bosses) this.scene.bosses.remove(this, true, true)
    super.destroy(fromScene)
  }
}

export const BOSS_NAMES = Object.fromEntries(Object.entries(CFG).map(([k, v]) => [k, v.name]))
