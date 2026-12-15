import Phaser from 'phaser'
import { GAME_W, GAME_H, VERSION } from '../core/constants.js'
import { CREDITS } from '../data/story.js'
import { InputKit } from '../core/input.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { audio } from '../core/audio.js'
import { TXT } from '../core/tex.js'

export class CreditsScene extends Phaser.Scene {
  constructor() { super('Credits') }

  create() {
    this.cameras.main.setBackgroundColor('#05040a')
    this.bg = buildBackground(this, 'forest')
    this.amb = buildAmbience(this, 'forest')
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.78).setOrigin(0)

    this.roll = this.add.container(GAME_W / 2, GAME_H + 30)
    let y = 0
    const add = (a, b, size, color) => {
      if (b) {
        const t1 = this.add.text(-70, y, a, { ...TXT(size, color) }).setOrigin(0.5, 0).setResolution(2)
        const t2 = this.add.text(70, y, b, { ...TXT(size, '#c9c9d6') }).setOrigin(0.5, 0).setResolution(2)
        this.roll.add([t1, t2])
        y += size * 1.6
      } else {
        const t = this.add.text(0, y, a, { ...TXT(size, color) }).setOrigin(0.5, 0).setResolution(2)
        this.roll.add(t)
        y += size * 1.8
      }
    }
    for (const [a, b] of CREDITS) {
      if (!a && !b) { y += 16; continue }
      add(a, b, a === 'CROMÁTICA' ? 24 : 16, a === 'CROMÁTICA' ? '#fee481' : '#f2eede')
    }
    y += 24
    add('Gracias por jugar', '', 16, '#d9b8ff')
    add('Iris sigue allá arriba, sosteniendo.', '', 8, '#7c7f99')
    y += 24
    add(`v${VERSION}`, '', 8, '#5b5a80')

    this.tweens.add({
      targets: this.roll, y: -y - 40, duration: Math.max(9000, y * 42), ease: 'Linear',
      onComplete: () => this.showPrompt(),
    })

    this.prompt = this.add.text(GAME_W / 2, GAME_H - 20, 'Esc volver', {
      ...TXT(12, '#c9c9d6'), backgroundColor: 'rgba(5,4,10,0.82)', padding: { x: 10, y: 3 },
    }).setOrigin(0.5).setDepth(20).setResolution(3)
    this.inp = new InputKit(this)
    audio()?.music('title')

    this.events.once('shutdown', () => {
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  showPrompt() {
    this.tweens.add({ targets: this.prompt, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 })
  }

  update() {
    const inp = this.inp.poll()
    this.bg.update(this.cameras.main)
    if (inp.backPressed || inp.confirmPressed) this.scene.start('Title')
  }
}
