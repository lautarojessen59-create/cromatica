import Phaser from 'phaser'
import { GAME_W, GAME_H, VERSION } from '../core/constants.js'
import { preloadAssets, buildTextures, buildAnims, TXT } from '../core/tex.js'
import { initAudio, audio } from '../core/audio.js'
import { load, save } from '../core/save.js'

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot') }

  create() {
    load()
    save()
    this.registry.set('runSparks', 0)
    this.registry.set('lives', 3)
    this.scene.start('Preload')
  }
}

// ---------------------------------------------------------------------------
export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload') }

  preload() {
    const msg = document.getElementById('bootmsg')
    const bar = document.querySelector('#bar i')
    preloadAssets(this)
    this.load.on('progress', (p) => {
      if (bar) bar.style.width = `${Math.round(p * 100)}%`
      if (msg && p < 0.5) msg.textContent = 'encendiendo el farol…'
      else if (msg) msg.textContent = 'mezclando los colores…'
    })
    this.load.on('loaderror', (f) => {
      console.warn('No se pudo cargar:', f.key, f.src)
    })
  }

  create() {
    buildTextures(this)
    buildAnims(this)
    initAudio(this.game)

    const boot = document.getElementById('boot')
    if (boot) {
      boot.classList.add('gone')
      setTimeout(() => boot.remove(), 600)
    }
    const hint = document.getElementById('hint')
    if (hint) hint.textContent = `v${VERSION} · flechas/WASD mover · espacio saltar · X atacar · Shift impulso · E interactuar`

    this.scale.on('enterfullscreen', () => { audio()?.unlock() })
    this.input.once('pointerdown', () => audio()?.unlock())
    this.input.keyboard?.once('keydown', () => audio()?.unlock())

    this.scene.start('Title')
  }
}
