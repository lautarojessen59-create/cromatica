import Phaser from 'phaser'
import { GAME_W, GAME_H } from '../core/constants.js'
import { InputKit } from '../core/input.js'
import { panel, dim } from '../ui/widgets.js'
import { get, save, setOpt } from '../core/save.js'
import { audio } from '../core/audio.js'
import { TXT } from '../core/tex.js'

const SIZES = [
  { v: 0.8, label: 'chico' },
  { v: 1, label: 'normal' },
  { v: 1.25, label: 'grande' },
]
const OPACITIES = [
  { v: 0.35, label: 'tenue' },
  { v: 0.55, label: 'media' },
  { v: 0.75, label: 'firme' },
]

const cycle = (arr, cur, dir) => {
  let i = arr.findIndex(o => o.v === cur)
  if (i < 0) i = 0
  return arr[(i + dir + arr.length) % arr.length]
}

export class OptionsScene extends Phaser.Scene {
  constructor() { super('Options') }

  init(data) { this.from = data.from || 'Title' }

  create() {
    this.opts = get().opts
    dim(this, 0.72)
    panel(this, 100, 40, 440, 264, { accent: 0x2cc5f6 })
    this.add.text(GAME_W / 2, 54, 'OPCIONES', {
      ...TXT(20, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(0.5).setResolution(2)
    this.add.text(GAME_W / 2, 76, 'aplicá los cambios con ← →', { ...TXT(12, '#b3aecb') })
      .setOrigin(0.5).setResolution(3)

    this.rows = [
      {
        label: 'Música', hint: 'volumen de los temas de cada mundo',
        get: () => `${Math.round(this.opts.music * 100)}%`,
        change: (dir) => {
          this.opts.music = Phaser.Math.Clamp(Math.round((this.opts.music + dir * 0.1) * 100) / 100, 0, 1)
          setOpt('music', this.opts.music)
          const a = audio(); if (a) a.setMusicVolume(this.opts.music)
        },
      },
      {
        label: 'Efectos', hint: 'golpes, saltos, monedas, interfaz',
        get: () => `${Math.round(this.opts.sfx * 100)}%`,
        change: (dir) => {
          this.opts.sfx = Phaser.Math.Clamp(Math.round((this.opts.sfx + dir * 0.1) * 100) / 100, 0, 1)
          setOpt('sfx', this.opts.sfx)
          const a = audio(); if (a) a.sfx('tick')
        },
      },
      {
        label: 'Sacudida', hint: 'temblor de pantalla al recibir daño',
        get: () => (this.opts.shake ? 'sí' : 'no'),
        change: () => { this.opts.shake = !this.opts.shake; setOpt('shake', this.opts.shake) },
      },
      {
        label: 'Pistas', hint: 'textos de ayuda durante el juego',
        get: () => (this.opts.hints ? 'sí' : 'no'),
        change: () => { this.opts.hints = !this.opts.hints; setOpt('hints', this.opts.hints) },
      },
      {
        label: 'Botones táctiles', hint: 'tamaño del pad en pantallas táctiles',
        get: () => (SIZES.find(s => s.v === this.opts.touchSize) || SIZES[1]).label,
        change: (dir) => {
          const n = cycle(SIZES, this.opts.touchSize, dir)
          this.opts.touchSize = n.v
          setOpt('touchSize', n.v)
          this.relayoutPad()
        },
      },
      {
        label: 'Opacidad táctil', hint: 'qué tan visibles son los botones del pad',
        get: () => (OPACITIES.find(s => s.v === this.opts.touchOpacity) || OPACITIES[1]).label,
        change: (dir) => {
          const n = cycle(OPACITIES, this.opts.touchOpacity, dir)
          this.opts.touchOpacity = n.v
          setOpt('touchOpacity', n.v)
        },
      },
      {
        label: 'Pantalla completa', hint: 'pantalla completa real en el navegador',
        get: () => (this.scale.isFullscreen ? 'sí' : 'no'),
        change: () => {
          if (this.scale.isFullscreen) this.scale.stopFullscreen()
          else this.scale.startFullscreen()
        },
      },
      {
        label: 'Volver', hint: 'guardar y salir',
        get: () => '',
        change: () => this.close(),
      },
    ]

    this.index = 0
    this.dim2 = null
    this.rowsG = this.add.graphics()
    this.rowTexts = []
    this.footer = this.add.text(GAME_W / 2, 282, this.rows[0].hint, { ...TXT(12, '#c9c9d6') })
      .setOrigin(0.5).setResolution(3)
    this.add.text(GAME_W / 2, GAME_H - 12, '↑ ↓ elegir · ← → cambiar · Enter confirmar · Esc volver', {
      ...TXT(12, '#8a86ad'),
    }).setOrigin(0.5, 1).setResolution(3)

    this.inp = new InputKit(this)
    this.draw()
  }

  relayoutPad() {
    const hud = this.scene.get('HUD')
    if (hud && hud.scene.isActive()) hud.relayout && hud.relayout()
    this.draw()
  }

  draw() {
    this.rowsG.clear()
    this.rowTexts.forEach(t => t.destroy())
    this.rowTexts = []
    const x = 130
    const y0 = 96
    const rh = 22
    this.rows.forEach((r, i) => {
      const on = i === this.index
      if (on) {
        this.rowsG.fillStyle(0x2e2650, 0.92)
        this.rowsG.fillRect(x - 10, y0 + i * rh - 3, 400, rh - 2)
        this.rowsG.fillStyle(0xfee481, 1)
        this.rowsG.fillRect(x - 16, y0 + i * rh + 2, 3, 9)
      }
      const t = this.add.text(x, y0 + i * rh, r.label, {
        ...TXT(16, on ? '#fee481' : '#c9c9d6'),
      }).setResolution(2)
      t.setInteractive({ useHandCursor: true })
      t.on('pointerover', () => { if (this.index !== i) { this.index = i; this.draw() } })
      t.on('pointerdown', () => {
        if (this.index !== i) { this.index = i; this.draw(); return }
        r.change(1); this.draw()
      })
      this.rowTexts.push(t)
      const v = this.add.text(x + 380, y0 + i * rh, r.get(), {
        ...TXT(16, on ? '#f2eede' : '#c9c9d6'),
      }).setOrigin(1, 0).setResolution(2)
      v.setInteractive({ useHandCursor: true })
      v.on('pointerdown', () => { this.index = i; r.change(1); this.draw() })
      this.rowTexts.push(v)
    })
    this.footer.setText(this.rows[this.index].hint)
  }

  move(dir) {
    this.index = (this.index + dir + this.rows.length) % this.rows.length
    const a = audio(); if (a) a.sfx('uiMove')
    this.draw()
  }

  adjust(dir) {
    const r = this.rows[this.index]
    if (r.label === 'Volver') return
    const a = audio(); if (a) a.sfx('toggle')
    r.change(dir)
    this.draw()
  }

  close() {
    save()
    const a = audio(); if (a) a.sfx('uiClose')
    this.scene.stop()
    // Pause hid itself while Options was open; bring it back before resuming.
    if (this.from === 'Pause') this.scene.setVisible(true, 'Pause')
    if (this.scene.isPaused(this.from)) this.scene.resume(this.from)
  }

  update() {
    const inp = this.inp.poll()
    if (inp.backPressed) { this.close(); return }
    if (inp.menuUp) this.move(-1)
    else if (inp.menuDown) this.move(1)
    else if (inp.menuLeft) this.adjust(-1)
    else if (inp.menuRight) this.adjust(1)
    else if (inp.confirmPressed) {
      if (this.rows[this.index].label === 'Volver') this.close()
      else this.adjust(1)
    }
  }
}
