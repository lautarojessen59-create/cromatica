import Phaser from 'phaser'
import { GAME_W, GAME_H } from '../core/constants.js'
import { LORE } from '../levels/levels.js'
import { InputKit } from '../core/input.js'
import { panel } from '../ui/widgets.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { get } from '../core/save.js'
import { audio } from '../core/audio.js'
import { TXT } from '../core/tex.js'
import { MEMORY_INTRO } from '../data/story.js'

const KEYS = Object.keys(LORE)

export class MemoriesScene extends Phaser.Scene {
  constructor() { super('Memories') }

  create() {
    this.d = get()
    this.cameras.main.setBackgroundColor('#0a0812')
    this.bg = buildBackground(this, 'swamp')
    this.amb = buildAmbience(this, 'swamp')
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.72).setOrigin(0)

    this.add.text(28, 22, 'RECUERDOS', {
      ...TXT(16, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setResolution(2)
    this.count = this.add.text(GAME_W - 28, 26, '', { ...TXT(8, '#d9b8ff') })
      .setOrigin(1, 0).setResolution(3)
    this.add.text(28, 44, MEMORY_INTRO, {
      ...TXT(8, '#7c7f99'), wordWrap: { width: GAME_W - 56 },
    }).setResolution(3)

    panel(this, 40, 78, GAME_W - 80, 234, { accent: 0xd9b8ff })
    this.title = this.add.text(62, 94, '', { ...TXT(16, '#fee481') }).setResolution(2)
    this.body = this.add.text(62, 124, '', {
      ...TXT(16, '#e8e4f0'), lineSpacing: 5, wordWrap: { width: GAME_W - 124 },
    }).setResolution(2)

    this.pager = this.add.text(GAME_W / 2, 292, '', { ...TXT(8, '#959ab1') })
      .setOrigin(0.5).setResolution(3)
    this.add.text(GAME_W / 2, GAME_H - 12, '← → pasar página · Esc volver', {
      ...TXT(8, '#5b5a80'),
    }).setOrigin(0.5, 1).setResolution(3)

    this.index = 0
    this.inp = new InputKit(this)
    this.draw()
    audio()?.music('swamp')
    this.cameras.main.fadeIn(260, 7, 6, 15)

    this.events.once('shutdown', () => {
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  draw() {
    const key = KEYS[this.index]
    const page = LORE[key]
    const got = this.d.lore.includes(key)
    this.count.setText(`${this.d.lore.length}/${KEYS.length} encontrados`)
    if (got) {
      this.title.setText(page.title).setColor('#fee481')
      this.body.setText(page.text).setColor('#e8e4f0')
    } else {
      this.title.setText('Pergamino sin encontrar').setColor('#5b5a80')
      this.body.setText('Todavía no lo encontraste. Buscá en los mundos: hay doce\npergaminos y cada uno cuenta una parte de la historia que\nNima no se anima a decir en voz alta.').setColor('#6f7390')
    }
    this.pager.setText(`página ${this.index + 1} / ${KEYS.length}`)
  }

  update() {
    const inp = this.inp.poll()
    if (inp.menuLeft) {
      this.index = (this.index + KEYS.length - 1) % KEYS.length
      const a = audio(); if (a) a.sfx('uiMove')
      this.draw()
    } else if (inp.menuRight) {
      this.index = (this.index + 1) % KEYS.length
      const a = audio(); if (a) a.sfx('uiMove')
      this.draw()
    } else if (inp.backPressed) {
      this.scene.start('Title')
    }
  }
}
