import Phaser from 'phaser'
import { GAME_W, GAME_H } from '../core/constants.js'
import { Dialogue } from '../ui/dialogue.js'
import { ENDING, EPILOGUE } from '../data/story.js'
import { InputKit } from '../core/input.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { audio } from '../core/audio.js'
import { get, save } from '../core/save.js'
import { TXT } from '../core/tex.js'

export class EndingScene extends Phaser.Scene {
  constructor() { super('Ending') }

  create() {
    this.phase = 'dialogue'
    this.cameras.main.setBackgroundColor('#05040a')
    this.bg = buildBackground(this, 'prism')
    this.amb = buildAmbience(this, 'prism')
    this.dim = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.52).setOrigin(0)

    this.shard = this.add.image(GAME_W / 2, 150, 'props', 3).setScale(3).setTint(0xd9b8ff).setAlpha(0.9)
    this.aura = this.add.image(GAME_W / 2, 150, 'glow').setScale(5).setAlpha(0.3).setTint(0xd9b8ff)
    this.tweens.add({ targets: this.shard, angle: 360, duration: 30000, repeat: -1 })
    this.tweens.add({ targets: this.aura, alpha: 0.12, duration: 2600, yoyo: true, repeat: -1 })
    this.tweens.add({ targets: this.shard, y: 158, duration: 4000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    this.inp = new InputKit(this)
    this.dlg = new Dialogue(this)
    this.dlg.play(ENDING, () => this.epilogue())
    audio()?.music('title')

    this.kicker = this.add.text(GAME_W / 2, 30, 'LA GRIETA DEL PRISMA', { ...TXT(8, '#959ab1') })
      .setOrigin(0.5).setResolution(3)

    this.events.once('shutdown', () => {
      if (this.bg) this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  epilogue() {
    if (this.phase !== 'dialogue') return
    this.phase = 'fade'
    const d = get()
    d.finished = true
    d.level = 5
    save()
    const a = audio(); if (a) { a.stop(); a.sfx('jingleVictory') }
    this.shard.destroy()
    this.aura.destroy()
    this.tweens.add({ targets: this.dim, alpha: 1, duration: 1200 })
    this.cameras.main.fadeOut(1400, 255, 255, 255)
    this.time.delayedCall(1600, () => this.showEnd())
  }

  showEnd() {
    this.phase = 'end'
    this.children.removeAll(true)
    this.bg = null
    this.amb = null
    this.cameras.main.fadeIn(1200, 255, 255, 255)
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b0a14, 1).setOrigin(0)
    const d = get()

    const mark = this.add.text(GAME_W / 2, 54, EPILOGUE.title, {
      ...TXT(24, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(0.5).setResolution(2).setAlpha(0)
    this.tweens.add({ targets: mark, alpha: 1, duration: 1400 })

    let y = 116
    for (const line of EPILOGUE.lines) {
      const t = this.add.text(GAME_W / 2, y, line, {
        ...TXT(line === EPILOGUE.lines[0] ? 16 : 8, line === EPILOGUE.lines[0] ? '#f2eede' : '#959ab1'),
      }).setOrigin(0.5).setResolution(line === EPILOGUE.lines[0] ? 2 : 3).setAlpha(0)
      this.tweens.add({ targets: t, alpha: 1, delay: 500 + (y - 116) * 5, duration: 900 })
      y += line === '' ? 10 : 26
    }

    const stats = this.add.text(GAME_W / 2, y + 14,
      `chispas totales ${d.totalSparks} · recuerdos ${d.lore.length}/12 · logros ${d.achievements.length}/8`,
      { ...TXT(8, '#8a86ad') }).setOrigin(0.5).setResolution(3).setAlpha(0)
    this.tweens.add({ targets: stats, alpha: 1, delay: 1800, duration: 900 })

    const reenc = this.add.text(GAME_W / 2, y + 52, 'El bosque vuelve a tener raíz. Tilo dejó la puerta abierta.', {
      ...TXT(12, '#d9b8ff'),
    }).setOrigin(0.5).setResolution(3).setAlpha(0)
    this.tweens.add({ targets: reenc, alpha: 1, delay: 2400, duration: 1200 })

    // the five shards, lit, as the last image of the story
    const tints = [0x8ee06a, 0xf4ac66, 0x5ad1c4, 0xffffff, 0xd9b8ff]
    tints.forEach((tint, i) => {
      const sh = this.add.image(GAME_W / 2 + (i - 2) * 30, 300, 'props', 3)
        .setTint(tint).setScale(1.1).setAlpha(0)
      this.tweens.add({
        targets: sh, alpha: 0.95, delay: 2900 + i * 140, duration: 700,
        onComplete: () => this.tweens.add({
          targets: sh, y: 294, duration: 1800 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
        }),
      })
    })

    this.prompt = this.add.text(GAME_W / 2, GAME_H - 22, 'Enter para volver al inicio', {
      ...TXT(8, '#959ab1'),
    }).setOrigin(0.5).setResolution(3).setAlpha(0)
    this.tweens.add({ targets: this.prompt, alpha: 1, delay: 3200, duration: 900 })
    this.tweens.add({ targets: this.prompt, alpha: 0.35, delay: 4200, duration: 800, yoyo: true, repeat: -1 })
  }

  update(time, delta) {
    const inp = this.inp.poll()
    if (this.bg) this.bg.update(this.cameras.main)
    if (this.phase === 'dialogue') {
      if (inp.backPressed) { this.dlg.finish(); this.epilogue(); return }
      if (this.dlg.active) this.dlg.update(delta, inp)
    } else if (this.phase === 'end') {
      if ((inp.confirmPressed || inp.backPressed) && this.time.now > 2000) {
        this.cameras.main.fadeOut(600, 7, 6, 15)
        this.time.delayedCall(650, () => this.scene.start('Title'))
      }
    }
  }
}
