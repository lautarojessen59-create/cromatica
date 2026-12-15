import Phaser from 'phaser'
import { PHYS, PLAYER_W, PLAYER_H } from '../core/constants.js'
import { audio } from '../core/audio.js'

const approach = (v, target, maxDelta) => {
  if (v < target) return Math.min(v + maxDelta, target)
  if (v > target) return Math.max(v - maxDelta, target)
  return v
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'nima', 0)
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.setDepth(8)
    this.body.setSize(PLAYER_W, PLAYER_H)
    this.body.setOffset((24 - PLAYER_W) / 2, 24 - PLAYER_H)
    this.body.setMaxVelocity(520, 680)
    this.body.setCollideWorldBounds(false)

    this.facing = 1
    this.health = 3
    this.maxHealth = 3
    this.invuln = 0
    this.dead = false
    this.won = false
    this.coyote = 0
    this.buffer = 0
    this.usedDouble = false
    this.dashT = 0
    this.dashCd = 0
    this.attackT = 0
    this.attackCd = 0
    this.swimming = false
    this.wasGround = false
    this.canDouble = scene.canDoubleJump
    this.canDash = scene.canDash
    this.lantern = scene.add.image(x, y, 'glow').setDepth(9).setScale(0.9).setTint(0xffe9a8).setAlpha(0.55)
    this.animState = ''
    this.play('nima-idle')
  }

  get onGround() {
    return this.body.blocked.down || this.body.touching.down
  }

  setAnim(key) {
    if (this.animState === key) return
    this.animState = key
    this.play(key, true)
  }

  update(time, delta, inp) {
    const dt = Math.min(delta, 34) / 1000
    this.lantern.setPosition(this.x, this.y - 4)
    if (this.dead) {
      this.body.setVelocityX(0)
      return
    }

    this.invuln = Math.max(0, this.invuln - delta)
    this.dashCd = Math.max(0, this.dashCd - delta)
    this.attackCd = Math.max(0, this.attackCd - delta)
    this.dashT = Math.max(0, this.dashT - delta)
    this.attackT = Math.max(0, this.attackT - delta)
    if (this.invuln > 0) this.setAlpha(Math.floor(time / 60) % 2 ? 0.4 : 1)
    else this.setAlpha(1)

    const ground = this.onGround

    // ---- timers that make jumping forgiving
    if (ground) {
      this.coyote = PHYS.coyote
      this.usedDouble = false
      if (!this.wasGround && this.body.velocity.y < -120) this.scene.fx.dust(this.x, this.body.bottom, 3)
    } else {
      this.coyote = Math.max(0, this.coyote - delta)
    }
    this.wasGround = ground

    if (inp.jumpPressed) this.buffer = PHYS.buffer
    else this.buffer = Math.max(0, this.buffer - delta)

    // ---- dash
    if (inp.dashPressed && this.canDash && this.dashCd <= 0 && this.dashT <= 0 && !this.swimming) {
      this.dashT = PHYS.dashTime
      this.dashCd = PHYS.dashCooldown
      this.body.setAllowGravity(false)
      this.body.setVelocity(this.facing * PHYS.dashSpeed, 0)
      this.setAnim('nima-dash')
      this.scene.fx.ring(this.x, this.y, 0x7e52be, 26)
      const a = audio(); if (a) a.sfx('dash')
      this.scene.onDash && this.scene.onDash()
    }
    if (this.dashT > 0) {
      this.body.setVelocityX(this.facing * PHYS.dashSpeed)
      this.body.setVelocityY(0)
      if (this.dashT <= 0) this.body.setAllowGravity(true)
      return
    }
    if (!this.body.allowGravity && !this.swimming) this.body.setAllowGravity(true)

    // ---- horizontal
    const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
    const speedMul = this.swimming ? 0.72 : 1
    const target = dir * PHYS.runSpeed * speedMul
    const accel = (ground || this.swimming ? PHYS.accel : PHYS.airAccel) * speedMul
    const drag = (ground ? PHYS.drag : PHYS.airDrag) * speedMul
    let vx = this.body.velocity.x
    vx = dir ? approach(vx, target, accel * dt) : approach(vx, 0, drag * dt)
    this.body.setVelocityX(vx)
    if (dir) { this.facing = dir; this.setFlipX(dir < 0) }

    // ---- jump
    if (this.buffer > 0) {
      if (ground || this.coyote > 0) {
        this.body.setVelocityY(-PHYS.jump)
        this.buffer = 0
        this.coyote = 0
        this.usedDouble = false
        this.setAnim('nima-jump')
        this.scene.fx.dust(this.x, this.body.bottom, 4)
        const a = audio(); if (a) a.sfx('jump')
      } else if (this.canDouble && !this.usedDouble) {
        this.body.setVelocityY(-PHYS.doubleJump)
        this.buffer = 0
        this.usedDouble = true
        this.setAnim('nima-djump')
        this.scene.fx.ring(this.x, this.y + 8, 0x2cc5f6, 18)
        const a = audio(); if (a) a.sfx('jump2')
      }
    }
    if (inp.jumpReleased && this.body.velocity.y < -90) {
      this.body.setVelocityY(this.body.velocity.y * PHYS.jumpCut)
    }

    // ---- attack
    if (inp.attackPressed && this.attackCd <= 0 && this.attackT <= 0) {
      this.attackT = PHYS.attackTime
      this.attackCd = PHYS.attackCooldown
      this.setAnim('nima-attack')
      const a = audio(); if (a) a.sfx('attack')
      this.scene.playerAttack && this.scene.playerAttack()
    }

    // ---- water physics
    if (this.swimming) {
      this.body.setAllowGravity(false)
      this.body.setVelocityY(Math.min(this.body.velocity.y, 90))
      if (inp.jump) this.body.setVelocityY(-190)
      if (inp.down) this.body.setVelocityY(120)
    }

    // ---- animation state
    if (this.attackT > 0) this.setAnim('nima-attack')
    else if (!ground) {
      if (this.body.velocity.y < -20) this.setAnim(this.usedDouble ? 'nima-djump' : 'nima-jump')
      else this.setAnim('nima-fall')
    } else if (Math.abs(this.body.velocity.x) > 14) {
      this.setAnim('nima-run')
    } else {
      this.setAnim('nima-idle')
    }

    if (this.y > this.scene.levelHeight + 80) this.die(true)
  }

  attackBox() {
    const w = 26, h = 22
    const x = this.x + this.facing * 14
    return new Phaser.Geom.Rectangle(x - w / 2, this.y - h / 2 + 2, w, h)
  }

  hurt(n = 1, fromX = this.x) {
    if (this.dead || this.invuln > 0 || this.dashT > 0) return false
    this.health -= n
    this.invuln = PHYS.invuln
    this.body.setVelocity(fromX < this.x ? 160 : -160, -180)
    this.setAnim('nima-hurt')
    this.scene.fx.shake(0.012, 180)
    this.scene.fx.hitstop(60)
    this.scene.fx.flash(0xdd442c, 0.35, 120)
    const a = audio(); if (a) a.sfx('hurt')
    if (this.health <= 0) { this.die(false); return true }
    return true
  }

  heal(n = 1) {
    if (this.health >= this.maxHealth) return false
    this.health = Math.min(this.maxHealth, this.health + n)
    return true
  }

  bounce() {
    this.body.setVelocityY(-265)
    this.usedDouble = false
  }

  die(fell = false) {
    if (this.dead) return
    this.dead = true
    this.setAnim('nima-dead')
    this.body.setVelocity(0, fell ? 0 : -160)
    this.body.checkCollision.none = true
    this.lantern.setVisible(false)
    const a = audio(); if (a) a.sfx('die')
    this.scene.fx.shake(0.015, 300)
    this.scene.fx.flash(0x000000, 0.5, 300)
    this.scene.onPlayerDeath && this.scene.onPlayerDeath()
  }

  respawn(x, y) {
    this.dead = false
    this.health = this.maxHealth
    this.invuln = PHYS.invuln
    this.body.checkCollision.none = false
    this.body.setAllowGravity(true)
    this.setPosition(x, y)
    this.body.setVelocity(0, 0)
    this.setAlpha(1)
    this.lantern.setVisible(true)
    this.setAnim('nima-idle')
    this.scene.cameras.main.centerOn(x, y)
  }
}
