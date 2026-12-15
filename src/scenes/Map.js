import Phaser from 'phaser'
import { GAME_W, GAME_H, WORLD_NAMES, THEMES } from '../core/constants.js'
import { LEVELS } from '../levels/levels.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { InputKit } from '../core/input.js'
import { audio } from '../core/audio.js'
import { get, save } from '../core/save.js'
import { panel, label } from '../ui/widgets.js'
import { TXT } from '../core/tex.js'

const DESC = [
  'Donde Tilo cuida el último farol encendido del bosque.',
  'Las máquinas de la Avispa Reina zumban sobre el cañón.',
  'El agua guarda lo que se le tira. Hay que bajar a buscarlo.',
  'Formas que esperan ser dibujadas. El farol es la única tinta.',
  'El Silencio sostiene el cielo. Arriba está el Prisma, y está Iris.',
]

const NODES = [
  [74, 226], [186, 166], [306, 222], [434, 154], [556, 212],
]

export class MapScene extends Phaser.Scene {
  constructor() { super('Map') }

  create() {
    this.d = get()
    this.cameras.main.setBackgroundColor('#080711')
    this.bg = buildBackground(this, 'prism')
    this.amb = buildAmbience(this, 'prism')
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.62).setOrigin(0)

    this.add.text(24, 20, 'SELECCIÓN DE MUNDO', {
      ...TXT(20, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setResolution(2)
    this.add.text(GAME_W - 24, 26, `${this.d.cleared.length}/5 fragmentos`, {
      ...TXT(14, '#d9b8ff'),
    }).setOrigin(1, 0).setResolution(3)

    // dotted route between nodes
    const g = this.add.graphics()
    g.fillStyle(0xffffff, 0.2)
    for (let i = 0; i < NODES.length - 1; i++) {
      const [x0, y0] = NODES[i]
      const [x1, y1] = NODES[i + 1]
      const mx = (x0 + x1) / 2
      const my = (y0 + y1) / 2 - 34
      for (let t = 0; t <= 1; t += 0.045) {
        const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t
        const x = a * x0 + b * mx + c * x1
        const y = a * y0 + b * my + c * y1
        g.fillRect(Math.round(x), Math.round(y), 2, 2)
      }
    }

    this.nodes = []
    LEVELS.forEach((lv, i) => {
      const [x, y] = NODES[i]
      const unlocked = lv.id <= this.d.world
      const cleared = this.d.cleared.includes(lv.id)
      const col = THEMES[lv.theme].sky
      const c = this.add.container(x, y)
      const halo = this.add.image(0, 0, 'glow').setScale(1.6).setTint(col).setAlpha(unlocked ? 0.55 : 0.14)
      const ring = this.add.circle(0, 0, 20, 0x0b0a14, 0.85).setStrokeStyle(2, unlocked ? 0xfee481 : 0x4a4763)
      const shard = this.add.image(0, 0, 'props', cleared ? 3 : 2).setScale(1.25)
        .setTint(unlocked ? (cleared ? 0xfee481 : 0xd9b8ff) : 0x4a4763)
      const num = this.add.text(0, -34, `${lv.id}`, { ...TXT(8, unlocked ? '#f2eede' : '#5b5a80') })
        .setOrigin(0.5).setResolution(3)
      const nm = this.add.text(0, 30, WORLD_NAMES[i], { ...TXT(8, unlocked ? '#e8e4f0' : '#5b5a80') })
        .setOrigin(0.5).setResolution(3)
      c.add([halo, ring, shard, num, nm])
      c.setSize(64, 64).setInteractive({ useHandCursor: true })
      c.on('pointerdown', () => {
        this.index = i
        this.draw()
        this.confirm()
      })
      this.tweens.add({ targets: halo, alpha: unlocked ? 0.28 : 0.08, duration: 1400 + i * 130, yoyo: true, repeat: -1 })
      this.nodes.push({ c, halo, ring, shard, num, nm, unlocked, cleared, color: col })
    })

    this.info = this.add.container(0, 0)
    this.infoBg = panel(this, 60, 272, GAME_W - 120, 58, { fill: 0x0d0b16, alpha: 0.9 })
    this.infoName = this.add.text(78, 276, '', { ...TXT(16, '#fee481') }).setResolution(2)
    this.infoDesc = this.add.text(78, 297, '', { ...TXT(12, '#c9c9d6'), wordWrap: { width: GAME_W - 210 } })
      .setResolution(3)
    this.infoStat = this.add.text(GAME_W - 78, 278, '', { ...TXT(12, '#959ab1') }).setOrigin(1, 0).setResolution(3)
    this.info.add([this.infoBg, this.infoName, this.infoDesc, this.infoStat])

    this.hint = this.add.text(GAME_W / 2, GAME_H - 8, '← → elegir · Enter jugar · Esc volver', {
      ...TXT(12, '#8a86ad'),
    }).setOrigin(0.5, 1).setResolution(3)

    this.index = Phaser.Math.Clamp(this.d.world - 1, 0, 4)
    this.inp = new InputKit(this)
    this.toastTxt = this.add.text(GAME_W / 2, 62, '', {
      ...TXT(8, '#dd442c'), backgroundColor: 'rgba(11,10,20,0.85)', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setResolution(3).setAlpha(0)

    this.draw()
    audio()?.music('title')
    this.cameras.main.fadeIn(300, 7, 6, 15)

    this.events.once('shutdown', () => {
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  draw() {
    this.nodes.forEach((n, i) => {
      const on = i === this.index
      n.c.setScale(on ? 1.18 : 1)
      n.ring.setStrokeStyle(2, on ? 0xfee481 : n.unlocked ? 0x8a86ad : 0x3a3750)
      n.num.setColor(on ? '#fee481' : n.unlocked ? '#f2eede' : '#5b5a80')
      n.nm.setColor(on ? '#ffffff' : n.unlocked ? '#e8e4f0' : '#5b5a80')
      n.shard.setAlpha(n.unlocked ? 1 : 0.55)
    })
    const lv = LEVELS[this.index]
    const n = this.nodes[this.index]
    this.infoName.setText(n.unlocked ? WORLD_NAMES[this.index] : '???')
    this.infoDesc.setText(n.unlocked ? DESC[this.index] : 'Este mundo todavía no se abrió. Volvé cuando enciendas más faroles.')
    const best = this.d.best[lv.id]
    this.infoStat.setText(n.unlocked
      ? `${n.cleared ? 'completado' : 'pendiente'}\n${best ? `mejor ${best.score} chispas · ${best.time}s` : 'sin récord'}`
      : 'bloqueado')
    this.infoStat.setColor(n.unlocked ? '#b3aecb' : '#5b5a80')
  }

  toast(text) {
    this.toastTxt.setText(text).setAlpha(1)
    this.tweens.killTweensOf(this.toastTxt)
    this.tweens.add({ targets: this.toastTxt, alpha: 0, delay: 1400, duration: 400 })
    const a = audio(); if (a) a.sfx('uiError')
  }

  confirm() {
    const n = this.nodes[this.index]
    if (!n.unlocked) { this.toast('mundo bloqueado'); return }
    const a = audio(); if (a) a.sfx('uiSelect')
    this.cameras.main.fadeOut(280, 7, 6, 15)
    const lv = LEVELS[this.index]
    this.time.delayedCall(300, () => {
      this.d.started = true
      this.d.level = lv.id
      save()
      this.registry.set('runSparks', 0)
      this.registry.set('lives', 3)
      this.scene.start('Game', { level: lv.id, cp: -1 })
    })
  }

  update(time, delta) {
    const inp = this.inp.poll()
    this.bg.update(this.cameras.main)
    if (this.toastTxt.alpha > 0.05) { /* animating */ }
    if (inp.menuLeft) {
      this.index = (this.index + 4) % 5
      const a = audio(); if (a) a.sfx('uiMove')
      this.draw()
    } else if (inp.menuRight) {
      this.index = (this.index + 1) % 5
      const a = audio(); if (a) a.sfx('uiMove')
      this.draw()
    } else if (inp.confirmPressed) {
      this.confirm()
    } else if (inp.backPressed) {
      this.scene.start('Title')
    }
  }
}
