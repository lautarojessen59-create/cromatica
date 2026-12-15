import Phaser from 'phaser'
import { GAME_W, GAME_H, WORLD_NAMES } from '../core/constants.js'
import { TXT } from '../core/tex.js'
import { touch } from '../core/input.js'
import { get, setOpt } from '../core/save.js'
import { audio } from '../core/audio.js'
import { DEPTH } from '../core/tex.js'

const sfx = (k) => { const a = audio(); if (a) a.sfx(k) }

const isTouchDevice = () => {
  if (typeof window === 'undefined') return false
  if (window.__forceTouch) return true
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches
  return coarse || (navigator.maxTouchPoints || 0) > 0
}

export class HUDScene extends Phaser.Scene {
  constructor() { super('HUD') }

  create() {
    this.gameScene = this.scene.get('Game')
    this.st = { hp: 3, maxHp: 3, sparks: 0, lives: 3, shard: 0, boss: null, level: 1 }
    this.pad = null
    this.padAlpha = get().opts.touchOpacity
    this.touchOn = isTouchDevice()
    this.toastQueue = []
    this.toasting = false

    this.g = this.add.graphics().setDepth(1)
    this.hearts = []
    for (let i = 0; i < 3; i++) {
      const h = this.add.image(22 + i * 23, 20, 'props', 7)
        .setOrigin(0.5, 0.75).setScale(2.2).setDepth(2)
      this.hearts.push(h)
    }
    this.lifeIcon = this.add.image(20, 43, 'nima', 0).setScale(0.72).setDepth(2)
    this.lifeTxt = this.add.text(33, 43, '3', {
      ...TXT(13, '#e8e4f0'), stroke: '#0b0a14', strokeThickness: 3,
    }).setOrigin(0, 0.5).setResolution(2).setDepth(2)
    this.sparkIcon = this.add.image(94, 20, 'props', 11)
      .setOrigin(0.5, 0.86).setScale(1.7).setDepth(2)
    this.sparkTxt = this.add.text(108, 20, '0', { ...TXT(13, '#fee481'), stroke: '#0b0a14', strokeThickness: 3 })
      .setOrigin(0, 0.5).setResolution(2).setDepth(2)
    this.shardIcon = this.add.image(GAME_W - 100, 20, 'props', 2)
      .setOrigin(0.5, 0.735).setScale(1.6).setDepth(2)
    this.shardTxt = this.add.text(GAME_W - 86, 20, '0/5', { ...TXT(13, '#d9b8ff'), stroke: '#0b0a14', strokeThickness: 3 })
      .setOrigin(0, 0.5).setResolution(2).setDepth(2)

    this.worldTxt = this.add.text(GAME_W / 2, 6, '', {
      ...TXT(14, '#ece7ff'), backgroundColor: 'rgba(11,10,20,0.55)', padding: { x: 8, y: 2 },
    }).setOrigin(0.5, 0).setResolution(2).setDepth(2)
    this.hintTxt = this.add.text(GAME_W / 2, GAME_H - 20, '', {
      ...TXT(16, '#f2eede'), backgroundColor: 'rgba(11,10,20,0.6)', padding: { x: 8, y: 4 },
      align: 'center', wordWrap: { width: GAME_W - 80, useAdvancedWrap: true },
    }).setOrigin(0.5, 0.5).setResolution(2).setDepth(3).setAlpha(0)

    // boss bar
    this.bossGroup = this.add.container(GAME_W / 2, 54).setDepth(4).setVisible(false)
    const bname = this.add.text(0, -16, '', { ...TXT(16, '#ffb3d1'), stroke: '#0b0a14', strokeThickness: 4 }).setOrigin(0.5).setResolution(2)
    this.bossName = bname
    this.bossBarBg = this.add.rectangle(0, 0, 240, 8, 0x1b1830, 0.9).setStrokeStyle(1, 0x5b5a80)
    this.bossBar = this.add.rectangle(-119, 0, 238, 5, 0xff5a7a).setOrigin(0, 0.5)
    this.bossGroup.add([this.bossBarBg, this.bossBar, bname])

    this.toastTxt = this.add.text(GAME_W / 2, 88, '', {
      ...TXT(16, '#fee481'), backgroundColor: 'rgba(11,10,20,0.8)', padding: { x: 10, y: 5 },
    }).setOrigin(0.5).setResolution(2).setDepth(6).setAlpha(0)

    if (this.touchOn) this.buildPad()
    this.buildPauseButton()

    this.gameScene.events.on('hud', this.onHud, this)
    this.gameScene.events.on('hud-mode', this.onMode, this)
    this.gameScene.events.on('toast', this.toast, this)
    this.gameScene.events.on('hint', this.showHint, this)
    this.events.once('shutdown', () => {
      this.gameScene.events.off('hud', this.onHud, this)
      this.gameScene.events.off('hud-mode', this.onMode, this)
      this.gameScene.events.off('toast', this.toast, this)
      this.gameScene.events.off('hint', this.showHint, this)
    })

    const g = this.gameScene
    if (g && g.hudState) this.onHud(g.hudState())
  }

  // ------------------------------------------------------------------ events
  onHud(s) {
    if (!s) return
    this.st = s
    for (let i = 0; i < this.hearts.length; i++) {
      this.hearts[i].setFrame(i < s.hp ? 7 : 8)
      this.hearts[i].setVisible(i < Math.max(3, s.maxHp))
    }
    this.lifeTxt.setText(String(s.lives))
    this.sparkTxt.setText(String(s.sparks))
    this.shardTxt.setText(`${s.shard}/5`)
    this.worldTxt.setText(WORLD_NAMES[(s.level || 1) - 1] || '')
    if (s.boss) {
      this.worldTxt.setVisible(false)
      this.bossGroup.setVisible(true)
      this.bossName.setText(s.boss.name)
      const f = Phaser.Math.Clamp(s.boss.hp / s.boss.max, 0, 1)
      this.bossBar.width = 238 * f
      this.bossBar.fillColor = f < 0.3 ? 0xff3355 : f < 0.6 ? 0xffa14a : 0xff5a7a
    } else {
      this.worldTxt.setVisible(true)
      this.bossGroup.setVisible(false)
    }
  }

  onMode(mode) {
    const showPad = mode === 'play'
    if (this.pad) this.pad.setVisible(showPad && this.touchOn)
    if (this.hintTxt && mode !== 'play') this.hintTxt.setAlpha(0)
  }

  showHint(text, ms = 5200) {
    if (!get().opts.hints) return
    this.hintTxt.setText(text)
    this.hintTxt.setAlpha(1)
    this.tweens.killTweensOf(this.hintTxt)
    this.tweens.add({ targets: this.hintTxt, alpha: 0, delay: ms, duration: 500 })
  }

  toast(text) {
    this.toastQueue.push(text)
    if (!this.toasting) this.nextToast()
  }

  nextToast() {
    const text = this.toastQueue.shift()
    if (!text) { this.toasting = false; return }
    this.toasting = true
    this.toastTxt.setText(text).setAlpha(0)
    this.tweens.add({
      targets: this.toastTxt, alpha: 1, y: 84, duration: 220, yoyo: true, hold: 1700,
      onComplete: () => this.nextToast(),
    })
  }

  // ------------------------------------------------------------------ touch pad
  dial(key, x, y, btn, size = 1) {
    const s = get().opts.touchSize
    const img = this.add.image(x, y, `touch-${key}`).setScrollFactor(0).setDepth(10)
    img.setAlpha(this.padAlpha).setScale(size * s)
    img.setInteractive({ useHandCursor: false })
    const on = () => {
      touch.press(btn)
      img.setAlpha(Math.min(1, this.padAlpha + 0.3))
      img.setScale(size * s * 0.92)
    }
    const off = () => {
      touch.release(btn)
      img.setAlpha(this.padAlpha)
      img.setScale(size * s)
    }
    img.on('pointerdown', on)
    img.on('pointerup', off)
    img.on('pointerout', off)
    img.on('pointerupoutside', off)
    return img
  }

  buildPad() {
    this.input.addPointer(3)
    this.pad = this.add.container(0, 0).setDepth(10)
    const left = this.dial('left', 44, 306, 'left')
    const right = this.dial('right', 112, 306, 'right')
    const up = this.dial('up', 78, 272, 'up', 0.8)
    const down = this.dial('down', 78, 340, 'down', 0.8)
    const jump = this.dial('jump', GAME_W - 58, 300, 'jump', 1.15)
    const attack = this.dial('attack', GAME_W - 120, 322, 'attack', 0.95)
    const dash = this.dial('dash', GAME_W - 112, 252, 'dash', 0.9)
    this.pad.add([left, right, up, down, jump, attack, dash])
    this.touchBtns = { left, right, up, down, jump, attack, dash }
  }

  buildPauseButton() {
    const b = this.add.image(GAME_W - 20, 20, 'touch-pause').setScale(0.68).setDepth(10).setAlpha(0.55)
    b.setInteractive({ useHandCursor: true, hitArea: new Phaser.Geom.Rectangle(-8, -8, 48, 48), hitAreaCallback: Phaser.Geom.Rectangle.Contains })
    b.on('pointerdown', () => {
      if (this.gameScene && this.gameScene.pauseGame) this.gameScene.pauseGame()
    })
    this.pauseBtn = b
  }

  relayout() {
    if (!this.touchOn) return
    if (this.pad) {
      this.pad.destroy(true)
      this.pad = null
      this.touchBtns = {}
    }
    this.buildPad()
    this.padAlpha = get().opts.touchOpacity
  }

  update(time, delta) {
    // touch pad affordance: fade while typing happens in dialogue
    if (this.pad) {
      const want = get().opts.touchOpacity
      if (this.padAlpha !== want) {
        this.padAlpha = want
        for (const k in this.touchBtns) {
          const b = this.touchBtns[k]
          if (b) b.setAlpha(want)
        }
      }
    }
  }
}
