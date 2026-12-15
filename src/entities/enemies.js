import Phaser from 'phaser'
import { audio } from '../core/audio.js'

const TYPES = {
  broto: { tex: 'chars', anim: 'critter-walk', hp: 1, speed: 30, tint: 0x7fe08a, stomp: true, score: 10 },
  saltarin: { tex: 'chars', anim: 'box-walk', hp: 2, speed: 0, tint: 0xf4b41b, stomp: true, score: 15, jumper: true },
  volador: { tex: 'chars', anim: 'flyer-fly', hp: 1, speed: 34, tint: 0x8fd3d0, stomp: false, fly: true, score: 15 },
  escupidor: { tex: 'chars', anim: 'robot-walk', hp: 2, speed: 0, tint: 0xb48cf2, stomp: true, score: 20, shooter: true },
  perseguidor: { tex: 'chars', anim: 'bluebot-walk', hp: 2, speed: 58, tint: 0xff7a5c, stomp: true, score: 25, chaser: true, turn: true },
  bomba: { tex: 'chars', anim: 'greybot-idle', hp: 2, speed: 26, tint: 0x8c8aa7, stomp: true, score: 20, bomber: true, turn: true },
  acorazado: { tex: 'chars', anim: 'rocket-walk', hp: 4, speed: 22, tint: 0xa9b0c8, stomp: false, score: 35, armor: true, turn: true },
  arania: { tex: 'bit_actors', anim: 'bit-actor-0', hp: 1, speed: 52, tint: 0xffffff, stomp: true, score: 15, turn: true },
  eco: { tex: 'extra', anim: 'eco-idle', hp: 2, speed: 44, tint: 0xb49cf0, stomp: false, score: 25, ghost: true },
  espora: { tex: 'chars', anim: 'critter-walk', hp: 2, speed: 22, tint: 0xd0b8ff, stomp: false, fly: true, score: 20 },
  cristal: { tex: 'extra', anim: 'cristal-idle', hp: 4, speed: 0, tint: 0x9fe6ff, stomp: false, score: 30, turret: true, armor: true },
}

const TEX_SIZE = {
  chars: [24, 24], extra: [24, 24], bit_actors: [18, 18],
}

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type, opts = {}) {
    const def = TYPES[type] || TYPES.broto
    const [tw, th] = TEX_SIZE[def.tex] || [24, 24]
    super(scene, x, y, def.tex, 0)
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.type = type
    this.def = def
    this.hp = def.hp
    this.maxHp = def.hp
    this.setDepth(6)
    this.setTint(def.tint)
    this.setOrigin(0.5, 1)
    this.body.setSize(tw - 6, th - 5)
    this.body.setOffset(3, 5)
    if (def.anim) this.play(def.anim)
    this.dir = opts.dir ?? (Math.random() < 0.5 ? -1 : 1)
    this.setFlipX(this.dir < 0)
    this.t = Math.random() * 2000
    this.cd = 800 + Math.random() * 1200
    this.homeX = this.x
    this.homeY = this.y
    this.flyY = opts.y !== undefined ? opts.y * 18 + 12 : this.y - 30
    if (def.fly) {
      this.body.setAllowGravity(false)
      this.body.setSize(tw - 8, th - 10)
      this.body.setOffset(4, 6)
      this.flyBase = this.y
      this.y = this.flyY
    }
    this.dead = false
    this.stomped = false
    this.hitFlash = 0
  }

  get canStomp() { return !!this.def.stomp }

  update(time, delta) {
    if (this.dead) return
    if (this.y > this.scene.levelHeight + 60 || this.x < -80 || this.x > this.scene.levelWidth + 80) {
      this.destroy(); return
    }
    this.t += delta
    const d = this.def
    const p = this.scene.player
    const dx = p.x - this.x
    const dist = Math.abs(dx)
    const dt = delta / 1000

    if (this.hitFlash > 0) { this.hitFlash -= delta; if (this.hitFlash <= 0) this.clearTint() }

    if (d.fly) {
      // gentle sine drift toward the player
      const targetX = p.x + Math.sin(this.t / 700) * 30
      this.body.setVelocityX(Phaser.Math.Clamp((targetX - this.x) * 0.7, -d.speed, d.speed))
      const bob = Math.sin(this.t / 380) * 12
      this.body.setVelocityY((this.flyBase + bob - this.y) * 2.2)
      this.setFlipX(this.body.velocity.x < 0)
      return
    }

    if (d.turret) {
      this.body.setVelocityX(0)
      this.cd -= delta
      if (this.cd <= 0 && dist < 300) {
        this.cd = 2200
        for (let i = 0; i < 4; i++) {
          const a = (Math.PI / 2) * i + Math.PI / 4
          this.scene.enemyShot(this.x, this.y - 12, Math.cos(a) * 90, Math.sin(a) * 90, 0x9fe6ff)
        }
        const au = audio(); if (au) au.sfx('shoot2')
      }
      return
    }

    if (d.shooter) {
      this.body.setVelocityX(0)
      this.setFlipX(dx < 0)
      this.cd -= delta
      if (this.cd <= 0 && dist < 300) {
        this.cd = 1700
        const ang = Math.atan2((p.y - 8) - (this.y - 12), p.x - this.x)
        this.scene.enemyShot(this.x, this.y - 12, Math.cos(ang) * 120, Math.sin(ang) * 120, 0xc9a6ff)
        const au = audio(); if (au) au.sfx('shoot')
      }
      return
    }

    if (d.jumper) {
      this.cd -= delta
      if (this.body.blocked.down) {
        this.body.setVelocityX(0)
        if (this.cd <= 0) {
          this.cd = 1200 + Math.random() * 700
          this.setFlipX(dx < 0)
          this.body.setVelocity((dx > 0 ? 1 : -1) * 70, -300)
          const au = audio(); if (au) au.sfx('jump2', { volume: 0.5 })
        }
      }
      return
    }

    if (d.chaser && !this.aggro && dist < 150) {
      this.aggro = true
      this.setTint(0xffb199)
      const au = audio(); if (au) au.sfx('glitch')
    }
    if (d.chaser && !this.aggro) { this.body.setVelocityX(0); return }

    const speed = d.speed
    if (d.chaser) {
      this.dir = dx > 0 ? 1 : -1
    } else if (d.bomber) {
      if (dist < 220) this.dir = dx > 0 ? 1 : -1
    }
    if (d.turn) {
      if (this.body.blocked.left) this.dir = 1
      else if (this.body.blocked.right) this.dir = -1
      // don't walk off ledges
      const aheadX = this.x + this.dir * 12
      const belowY = this.body.bottom + 6
      if (this.body.blocked.down && !this.scene.solidAt(aheadX, belowY)) this.dir *= -1
    }
    this.setFlipX(this.dir < 0)
    this.body.setVelocityX(this.dir * speed)

    if (d.bomber) {
      const near = dist < 60 ||
        (Math.abs(p.y - this.y) < 30 && dist < 46)
      if (near) {
        this.tintPulse = (this.tintPulse || 0) + delta
        if (this.tintPulse > 260) { this.tintPulse = 0; this.setTint(this.tintFill ? 0xffffff : 0xff6644); this.tintFill = !this.tintFill }
        if (near && this.t > 400) this.explode()
      }
    }
  }

  hurt(n = 1, fromX = this.x, source = 'attack') {
    if (this.dead) return false
    if (this.def.armor && source !== 'dash' && Math.sign(fromX - this.x) === this.dir) {
      const au = audio(); if (au) au.sfx('glass')
      this.scene.fx.floatText(this.x, this.y - 26, 'bloqueado', '#959ab1')
      return false
    }
    this.hp -= n
    this.hitFlash = 90
    this.setTint(0xffffff)
    this.scene.fx.burst(this.x, this.y - 12, this.def.tint, 5, 70)
    const au = audio(); if (au) au.sfx('hit')
    if (this.hp <= 0) { this.die(); return true }
    if (this.body) this.body.setVelocityX(Math.sign(this.x - fromX) * 60)
    return true
  }

  stomp() {
    if (!this.canStomp) return this.hurt(1, this.x, 'stomp')
    this.scene.fx.burst(this.x, this.y - 10, 0xffffff, 8, 90)
    this.die(true)
    return true
  }

  explode() {
    if (this.dead) return
    this.dead = true
    this.scene.fx.flash(0xffaa33, 0.4, 140)
    this.scene.fx.shake(0.012, 200)
    this.scene.fx.burst(this.x, this.y - 10, 0xffaa33, 16, 150, 'px4')
    const au = audio(); if (au) au.sfx('explode')
    const p = this.scene.player
    if (Phaser.Math.Distance.Between(p.x, p.y, this.x, this.y) < 42) p.hurt(1, this.x)
    this.scene.addScore(15)
    this.destroy()
  }

  die(stomped = false) {
    if (this.dead) return
    this.dead = true
    this.body.enable = false
    this.scene.addScore(this.def.score)
    const au = audio(); if (au) au.sfx('stomp')
    this.scene.fx.burst(this.x, this.y - 12, this.def.tint, 12, 120)
    this.scene.fx.floatText(this.x, this.y - 24, `+${this.def.score}`, '#9fe6ff')
    this.scene.tweens.add({
      targets: this, alpha: 0, y: this.y - (stomped ? 4 : 14), scaleX: 0.4, scaleY: 0.4,
      duration: 260, onComplete: () => this.destroy(),
    })
    if (Math.random() < 0.35) this.scene.dropSpark(this.x, this.y - 8)
  }

  destroy(fromScene) {
    if (this.scene && this.scene.enemies) this.scene.enemies.remove(this, true, true)
    super.destroy(fromScene)
  }
}

export const ENEMY_TYPES = Object.keys(TYPES)
