import Phaser from 'phaser'
import { GAME_W, GAME_H, WORLD_NAMES } from '../core/constants.js'
import { InputKit } from '../core/input.js'
import { panel, Button } from '../ui/widgets.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { audio } from '../core/audio.js'
import { get } from '../core/save.js'
import { TXT } from '../core/tex.js'
import { LEVELS } from '../levels/levels.js'

export class LevelEndScene extends Phaser.Scene {
  constructor() { super('LevelEnd') }

  init(data) {
    this.level = data.level || 1
    this.score = data.score || 0
    this.secs = data.time || 0
    this.noHit = !!data.noHit
    this.shard = data.shard !== false
  }

  create() {
    const d = get()
    const lv = LEVELS[this.level - 1]
    this.registry.set('lives', 3)
    this.cameras.main.setBackgroundColor('#080711')
    this.bg = buildBackground(this, lv ? lv.theme : 'forest')
    this.amb = buildAmbience(this, lv ? lv.theme : 'forest')
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.7).setOrigin(0)
    this.cameras.main.fadeIn(420, 7, 6, 15)

    panel(this, 120, 36, 400, 288, { accent: 0xfee481 })
    this.add.text(GAME_W / 2, 54, 'MUNDO COMPLETADO', {
      ...TXT(20, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(0.5).setResolution(2)
    this.add.text(GAME_W / 2, 78, WORLD_NAMES[this.level - 1] || '', { ...TXT(14, '#c9c9d6') })
      .setOrigin(0.5).setResolution(3)

    // shard rising out of the panel
    const shard = this.add.image(GAME_W / 2, 138, 'props', 3).setScale(1.7).setTint(0xd9b8ff)
    const aura = this.add.image(GAME_W / 2, 138, 'glow').setScale(2.9).setAlpha(0.35).setTint(0xd9b8ff)
    this.tweens.add({ targets: shard, angle: 360, duration: 7000, repeat: -1 })
    this.tweens.add({ targets: [shard, aura], y: 132, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.tweens.add({ targets: aura, alpha: 0.15, duration: 900, yoyo: true, repeat: -1 })

    const best = d.best[this.level] || { score: this.score, time: this.secs }
    const row = (y, k, v, col = '#f2eede') => {
      this.add.text(150, y, k, { ...TXT(14, '#b3aecb') }).setResolution(3)
      this.add.text(490, y, v, { ...TXT(16, col) }).setOrigin(1, 0).setResolution(2)
    }
    row(166, 'chispas de este recorrido', String(this.score), '#fee481')
    row(188, 'tiempo', `${this.secs}s`, '#f2eede')
    row(210, 'récord del mundo', `${best.score} chispas · ${best.time}s`, '#d8d3e8')
    row(232, this.noHit ? 'sin un rasguño' : 'raspones', this.noHit ? 'sí' : 'unos cuantos',
      this.noHit ? '#7fe08a' : '#dd442c')

    const next = Math.min(5, this.level + 1)
    this.buttons = [
      {
        label: 'Siguiente mundo',
        action: () => this.go(next > this.level ? next : this.level),
      },
      { label: 'Volver al mapa', action: () => this.goMap() },
    ]
    this.index = 0
    this.btns = this.buttons.map((b, i) => new Button(
      this, 220 + i * 200, 268, 176, 24, b.label, () => b.action(),
    ))
    if (next > this.level) {
      this.add.text(GAME_W / 2, 98, `próximo: ${WORLD_NAMES[next - 1]}`, { ...TXT(12, '#b3aecb') })
        .setOrigin(0.5).setResolution(3)
    }

    this.add.text(GAME_W / 2, GAME_H - 12, '← → elegir · Enter confirmar', { ...TXT(12, '#8a86ad') })
      .setOrigin(0.5, 1).setResolution(3)
    this.hint = this.add.text(GAME_W / 2, 312, '', { ...TXT(12, '#d8d3e8') })
      .setOrigin(0.5).setResolution(3)

    this.inp = new InputKit(this)
    this.focus(0)
    const a = audio(); if (a) a.sfx('jingleWorld')

    this.events.once('shutdown', () => {
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  focus(i) {
    this.index = i
    this.btns.forEach((b, k) => b.setFocus(k === i))
    this.hint.setText(i === 0 ? 'seguí derecho, todavía queda camino' : 'podés volver cuando quieras')
  }

  go(level) {
    const a = audio(); if (a) a.sfx('uiSelect')
    this.registry.set('runSparks', 0)
    this.scene.start('Game', { level, cp: -1 })
  }

  goMap() {
    const a = audio(); if (a) { a.sfx('uiBack'); a.stop() }
    this.scene.start('Map')
  }

  update() {
    const inp = this.inp.poll()
    this.bg.update(this.cameras.main)
    if (inp.menuLeft || inp.menuUp) { this.focus(0); const a = audio(); if (a) a.sfx('uiMove') }
    else if (inp.menuRight || inp.menuDown) { this.focus(1); const a = audio(); if (a) a.sfx('uiMove') }
    else if (inp.confirmPressed) this.buttons[this.index].action()
  }
}
