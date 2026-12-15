import Phaser from 'phaser'
import { GAME_W, GAME_H, TILE, VERSION, WORLD_NAMES } from '../core/constants.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { InputKit } from '../core/input.js'
import { Menu, panel } from '../ui/widgets.js'
import { audio } from '../core/audio.js'
import { get, reset, save } from '../core/save.js'
import { TXT } from '../core/tex.js'

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title') }

  create() {
    const d = get()
    this.bg = buildBackground(this, 'forest')
    this.amb = buildAmbience(this, 'forest')

    // ground strip so Nima has somewhere to stand
    for (let x = 0; x < GAME_W; x += TILE) {
      this.add.image(x, GAME_H - TILE * 2, 'tiles', [0, 1, 2, 3][(x / TILE) % 4]).setOrigin(0)
      this.add.image(x, GAME_H - TILE, 'tiles', [4, 5, 6][(x / TILE) % 3]).setOrigin(0)
    }
    // darken the top of the sky so the wordmark reads, and the lower band for the menu
    const shade = this.add.graphics().setDepth(-5)
    shade.fillGradientStyle(0x0b0a14, 0x0b0a14, 0x0b0a14, 0x0b0a14, 0.62, 0.62, 0, 0)
    shade.fillRect(0, 0, GAME_W, 190)
    this.add.rectangle(0, GAME_H - 76, GAME_W, 76, 0x0b0a14, 0.35).setOrigin(0).setDepth(-5)

    this.add.image(320, 66, 'logo').setScale(1.15).setDepth(3)
    this.add.text(320, 146, 'El Último Color', {
      ...TXT(16, '#ffd98a'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(0.5).setResolution(2).setDepth(3)

    // Nima waiting at the edge of the light
    const nima = this.add.sprite(70, GAME_H - TILE * 2 + 2, 'nima', 0).setOrigin(0.5, 1).setScale(2.2)
    nima.play('nima-idle')
    const glow = this.add.image(70, GAME_H - 78, 'glow').setTint(0xffe9a8).setAlpha(0.5).setScale(1.6)
    this.tweens.add({ targets: glow, alpha: 0.3, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    const items = []
    const started = d.started
    items.push({
      label: started ? `Continuar · ${WORLD_NAMES[Math.min(5, d.level) - 1]}` : 'Jugar',
      hint: started ? 'Seguí donde dejaste el farol.' : 'Empezar la historia desde el principio.',
      action: () => this.play(started ? d.level : 1, !started),
    })
    items.push({
      label: 'Selección de nivel', hint: 'Mundos desbloqueados y récords.',
      action: () => this.scene.start('Map'),
    })
    items.push({
      label: 'Opciones', hint: 'Volumen, controles táctiles, pantalla completa.',
      action: () => this.openOptions(),
    })
    items.push({
      label: 'Recuerdos', hint: 'Los pergaminos que encontraste en el camino.',
      action: () => this.scene.start('Memories'),
    })
    items.push({
      label: 'Créditos', hint: 'Quiénes hicieron este mundo.',
      action: () => this.scene.start('Credits'),
    })
    if (started) {
      items.push({
        label: 'Nueva partida', hint: 'Borra el progreso guardado y vuelve a empezar.',
        action: () => this.askReset(),
      })
    }

    panel(this, 155, 172, 330, items.length * 22 + 24, { fill: 0x0b0a14, alpha: 0.82, accent: 0xfee481 })

    this.info = this.add.text(GAME_W / 2, GAME_H - 14, items[0].hint, {
      ...TXT(16, '#e8e4f0'), backgroundColor: 'rgba(11,10,20,0.7)', padding: { x: 8, y: 3 },
    }).setOrigin(0.5).setResolution(2).setAlpha(0.95).setDepth(4)

    this.menu = new Menu(this, 177, 185, 280, items, {
      rowH: 22,
      onChange: (i) => this.info.setText(items[i].hint || ''),
    })
    this.menu.hints.setVisible(false)

    // progress line
    const shards = d.cleared.length
    this.add.text(GAME_W - 20, 12, `Fragmentos ${shards}/5`, {
      ...TXT(16, '#d9b8ff'), stroke: '#0b0a14', strokeThickness: 4,
    }).setOrigin(1, 0).setResolution(2)

    this.add.text(20, 12, `v${VERSION} · Phaser 3 · pixel art CC0`, {
      ...TXT(16, '#8a86ad'), stroke: '#0b0a14', strokeThickness: 4,
    }).setResolution(2)

    this.inp = new InputKit(this)
    this.scale.on('enterfullscreen', () => audio()?.unlock())
    this.input.once('pointerdown', () => audio()?.unlock())
    this.cameras.main.fadeIn(420, 7, 6, 15)
    audio()?.music('title')
    audio()?.unlock()

    this.events.once('shutdown', () => {
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  openOptions() {
    this.scene.pause()
    this.scene.launch('Options', { from: 'Title' })
  }

  play(level, isNew) {
    const d = get()
    if (isNew) {
      d.started = true
      d.level = 1
      save()
      this.scene.start('Intro')
      return
    }
    d.started = true
    save()
    this.registry.set('runSparks', 0)
    this.registry.set('lives', 3)
    this.scene.start('Game', { level, cp: -1 })
  }

  askReset() {
    if (this.confirmBox) return
    const c = this.add.container(0, 0).setDepth(600)
    const dim = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.72).setOrigin(0)
    const p = panel(this, 150, 120, 340, 120, { accent: 0xdd442c })
    const t = this.add.text(320, 142, '¿Borrar el progreso?', { ...TXT(16, '#fee481') }).setOrigin(0.5).setResolution(2)
    const s = this.add.text(320, 170, 'Se pierden fragmentos, recuerdos y récords.', { ...TXT(8, '#c9c9d6') }).setOrigin(0.5).setResolution(3)
    const yes = this.add.text(250, 206, 'Sí, borrar', {
      ...TXT(16, '#dd442c'), backgroundColor: 'rgba(34,29,60,0.9)', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setResolution(2).setInteractive({ useHandCursor: true })
    const no = this.add.text(392, 206, 'Cancelar', {
      ...TXT(16, '#f2eede'), backgroundColor: 'rgba(34,29,60,0.9)', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setResolution(2).setInteractive({ useHandCursor: true })
    yes.on('pointerdown', () => { reset(); this.scene.restart() })
    no.on('pointerdown', () => { c.destroy(); this.confirmBox = null })
    c.add([dim, p, t, s, yes, no])
    this.confirmBox = c
  }

  update(time, delta) {
    const inp = this.inp.poll()
    this.bg.update(this.cameras.main)
    if (this.confirmBox) {
      if (inp.backPressed) { this.confirmBox.destroy(); this.confirmBox = null }
      return
    }
    this.menu.update(inp)
  }
}
