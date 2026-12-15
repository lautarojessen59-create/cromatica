import Phaser from 'phaser'
import { GAME_W, GAME_H, WORLD_NAMES } from '../core/constants.js'
import { InputKit } from '../core/input.js'
import { Menu, panel, dim } from '../ui/widgets.js'
import { audio } from '../core/audio.js'
import { get } from '../core/save.js'
import { TXT } from '../core/tex.js'

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause') }

  init(data) { this.level = data.level || 1 }

  create() {
    this.gameScene = this.scene.get('Game')
    dim(this, 0.68)
    panel(this, 180, 54, 280, 248, { accent: 0xfee481 })
    this.add.text(GAME_W / 2, 72, 'PAUSA', {
      ...TXT(24, '#fee481'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(0.5).setResolution(2)
    this.add.text(GAME_W / 2, 96, WORLD_NAMES[this.level - 1] || '', { ...TXT(14, '#c9c9d6') })
      .setOrigin(0.5).setResolution(3)
    const rule = this.add.graphics()
    rule.fillStyle(0x5b5a80, 0.55)
    rule.fillRect(202, 110, 236, 1)
    rule.fillRect(202, 242, 236, 1)

    const items = [
      {
        label: 'Continuar', hint: 'Volver al mundo.',
        action: () => this.resume(),
      },
      {
        label: 'Reiniciar nivel', hint: 'Empezar de nuevo desde el último farol.',
        action: () => this.restartLevel(),
      },
      {
        label: 'Opciones', hint: 'Volumen, controles y pantalla.',
        action: () => this.openOptions(),
      },
      {
        label: 'Salir al mapa', hint: 'El progreso de este nivel se pierde.',
        action: () => this.goMap(),
      },
    ]
    this.menu = new Menu(this, 214, 120, 212, items, {
      rowH: 30,
      hints: false,
      onChange: (i) => this.hint.setText(items[i].hint),
    })
    this.hint = this.add.text(GAME_W / 2, 260, items[0].hint, { ...TXT(14, '#c9c9d6') })
      .setOrigin(0.5).setResolution(3)

    this.add.text(GAME_W / 2, GAME_H - 14, 'Esc / P reanudar', { ...TXT(12, '#8a86ad') })
      .setOrigin(0.5, 1).setResolution(3)

    this.inp = new InputKit(this)
    audio()?.pause()
    this.cameras.main.fadeIn(140, 7, 6, 15)
  }

  resume() {
    const a = audio(); if (a) { a.sfx('unpause'); a.resume() }
    this.scene.stop()
    this.scene.resume('Game')
  }

  restartLevel() {
    const g = this.gameScene
    const cp = g && g.cpIndex >= 0 ? g.cpIndex : -1
    const lvl = g ? g.levelId : this.level
    const a = audio(); if (a) { a.sfx('uiSelect'); a.resume() }
    this.scene.stop('HUD')
    this.scene.stop('Game')
    this.scene.stop()
    this.scene.start('Game', { level: lvl, cp })
  }

  openOptions() {
    // hide the paused panel: a paused Phaser scene still renders, and it would
    // sit on top of the Options screen.
    this.scene.setVisible(false)
    this.scene.launch('Options', { from: 'Pause' })
    this.scene.pause()
  }

  goMap() {
    const a = audio(); if (a) { a.sfx('uiBack'); a.stop() }
    this.scene.stop('HUD')
    this.scene.stop('Game')
    this.scene.stop()
    this.scene.start('Map')
  }

  update() {
    const inp = this.inp.poll()
    if (inp.pausePressed) { this.resume(); return }
    this.menu.update(inp)
  }
}
