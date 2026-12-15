import Phaser from 'phaser'
import { get } from './save.js'
import { audio } from './audio.js'

// Small effects helper: everything that makes the game feel punchy lives here.
export class FX {
  constructor(scene) {
    this.scene = scene
    this.cam = scene.cameras.main
    this._stopped = false
  }

  shake(intensity = 0.008, dur = 160) {
    if (!get().opts.shake) return
    this.cam.shake(dur, intensity)
  }

  flash(color = 0xffffff, alpha = 0.4, dur = 120) {
    this.cam.flash(dur, (color >> 16) & 255, (color >> 8) & 255, color & 255, false)
  }

  // freeze the physics world for a few ms (hit stop)
  hitstop(ms = 70) {
    if (this._stopped) return
    this._stopped = true
    const w = this.scene.physics.world
    w.pause()
    this.scene.time.delayedCall(ms, () => {
      w.resume()
      this._stopped = false
    })
  }

  burst(x, y, color = 0xffe481, count = 8, speed = 90, key = 'px4') {
    for (let i = 0; i < count; i++) {
      const p = this.scene.add.image(x, y, key).setTint(color).setDepth(30)
      const a = Math.random() * Math.PI * 2
      const s = speed * (0.35 + Math.random() * 0.9)
      this.scene.tweens.add({
        targets: p, x: x + Math.cos(a) * s, y: y + Math.sin(a) * s - 8,
        alpha: 0, scale: 0.2, duration: 280 + Math.random() * 300, ease: 'Cubic.out',
        onComplete: () => p.destroy(),
      })
    }
  }

  dust(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      const p = this.scene.add.image(x + (Math.random() - 0.5) * 10, y, 'px4')
        .setTint(0xf2eede).setAlpha(0.5).setDepth(30)
      this.scene.tweens.add({
        targets: p, x: p.x + (Math.random() - 0.5) * 22, y: y - 6 - Math.random() * 8,
        alpha: 0, scale: 0.3, duration: 260, onComplete: () => p.destroy(),
      })
    }
  }

  floatText(x, y, str, color = '#fee481', size = 8) {
    const t = this.scene.add.text(x, y, str, {
      fontFamily: 'KenneyPixel', fontSize: `${size + 2}px`, color, stroke: '#12101f', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(40).setResolution(3)
    this.scene.tweens.add({
      targets: t, y: y - 18, alpha: 0, duration: 800, ease: 'Cubic.out',
      onComplete: () => t.destroy(),
    })
  }

  ring(x, y, color = 0xffffff, r = 26) {
    const g = this.scene.add.image(x, y, 'glow').setTint(color).setDepth(29).setScale(0.2).setAlpha(0.9)
    this.scene.tweens.add({
      targets: g, scale: r / 32, alpha: 0, duration: 260, onComplete: () => g.destroy(),
    })
  }

  sfx(key, cfg) { const a = audio(); if (a) a.sfx(key, cfg) }
}
