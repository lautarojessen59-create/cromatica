import { TXT } from '../core/tex.js'
import { audio } from '../core/audio.js'

const WHO = {
  nima: { name: 'Nima', tex: 'nima', frame: 0, color: '#fee481' },
  iris: { name: 'Iris', tex: 'npcs', frame: 6, color: '#c9b6ff' },
  tilo: { name: 'Tilo', tex: 'npcs', frame: 0, color: '#a8e6a1' },
  ocre: { name: 'Maese Ocre', tex: 'npcs', frame: 2, color: '#f4b41b' },
  custodia: { name: 'La Custodia', tex: 'npcs', frame: 4, color: '#c9c9d6' },
  raiz: { name: 'Guardián Raíz', tex: 'boss_raiz', frame: 0, color: '#6fce7a' },
  wasp: { name: 'Avispa Reina', tex: 'boss_wasp', frame: 0, color: '#f4b41b' },
  ceniza: { name: 'Custodio de Ceniza', tex: 'boss_ceniza', frame: 1, color: '#dd442c' },
  vacio: { name: 'El Vacío', tex: 'boss_vacio', frame: 0, color: '#b48cf2' },
  silencio: { name: 'El Silencio', tex: 'boss_silencio', frame: 0, color: '#f07ea6' },
  sign: { name: '', tex: null, frame: 0, color: '#c9c9d6' },
}

export class Dialogue {
  constructor(scene, opts = {}) {
    this.scene = scene
    this.opts = opts
    this.depth = opts.depth ?? 500
    this.active = false
    this.lines = []
    this.idx = 0
    this.chars = 0
    this.full = ''
    this.done = null
    this.speed = opts.speed ?? 42
    this.build()
    this.setVisible(false)
  }

  build() {
    const s = this.scene
    const w = 640, h = 92, y = 360 - h - 6
    this.root = s.add.container(0, 0).setDepth(this.depth).setScrollFactor(0)
    this.box = s.add.graphics()
    this.box.fillStyle(0x0d0b16, 0.93)
    this.box.fillRect(8, y, w - 16, h)
    this.box.lineStyle(1, 0x5b5a80, 1)
    this.box.strokeRect(8.5, y + 0.5, w - 17, h - 1)
    this.box.fillStyle(0xfee481, 1)
    this.box.fillRect(8, y, 8, 2)
    this.box.fillRect(w - 16, y, 8, 2)
    this.box.fillRect(8, y + h - 2, 8, 2)
    this.box.fillRect(w - 16, y + h - 2, 8, 2)

    this.portraitBg = s.add.graphics()
    this.portraitBg.fillStyle(0x1b1830, 1)
    this.portraitBg.fillRect(16, y + 10, 40, 40)
    this.portraitBg.lineStyle(1, 0x5b5a80, 1)
    this.portraitBg.strokeRect(16.5, y + 10.5, 39, 39)

    this.portrait = s.add.image(36, y + 50, 'nima', 0).setOrigin(0.5, 1)
    this.portrait.setScale(1.55)

    this.name = s.add.text(64, y + 6, '', { ...TXT(14, '#fee481') }).setResolution(3)
    this.body = s.add.text(64, y + 24, '', {
      ...TXT(16, '#f2eede'), lineSpacing: 3, wordWrap: { width: 552, useAdvancedWrap: true },
    }).setResolution(2)
    this.prompt = s.add.text(w - 20, y + h - 16, '\u25B8', { ...TXT(16, '#fee481') }).setOrigin(1, 0).setResolution(2)
    this.root.add([this.box, this.portraitBg, this.portrait, this.name, this.body, this.prompt])
    this.scene.tweens.add({ targets: this.prompt, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 })
  }

  setVisible(v) {
    this.root.setVisible(v)
    this.root.setAlpha(v ? 1 : 0)
  }

  play(lines, done) {
    this.lines = lines
    this.idx = 0
    this.done = done
    this.active = true
    this.setVisible(true)
    const a = audio(); if (a) a.sfx('uiOpen')
    this.showLine()
  }

  showLine() {
    const line = this.lines[this.idx]
    if (!line) return this.finish()
    const who = WHO[line.who] || WHO.nima
    this.name.setText(who.name)
    this.name.setColor(who.color)
    if (who.tex) {
      this.portrait.setVisible(true)
      this.portraitBg.setVisible(true)
      this.portrait.setTexture(who.tex, who.frame)
      this.portrait.setFlipX(line.who === 'nima')
    } else {
      this.portrait.setVisible(false)
      this.portraitBg.setVisible(false)
    }
    this.full = String(line.text).replace(/\s*\n\s*/g, ' ')
    this.chars = 0
    this.body.setText('')
    this.body.setColor('#f2eede')
  }

  update(dt, inp) {
    if (!this.active) return false
    if (this.chars < this.full.length) {
      this.chars += dt * 0.001 * this.speed
      const n = Math.min(this.full.length, Math.floor(this.chars))
      this.body.setText(this.full.slice(0, n))
      if (inp && (inp.confirmPressed || inp.attackPressed || inp.jumpPressed)) {
        this.chars = this.full.length
        this.body.setText(this.full)
      }
      return true
    }
    if (inp && (inp.confirmPressed || inp.attackPressed || inp.jumpPressed)) {
      this.idx++
      if (this.idx >= this.lines.length) this.finish()
      else { const a = audio(); if (a) a.sfx('uiMove'); this.showLine() }
    }
    return true
  }

  finish() {
    this.active = false
    this.setVisible(false)
    const d = this.done
    this.done = null
    if (d) d()
  }

  destroy() { this.root.destroy() }
}
