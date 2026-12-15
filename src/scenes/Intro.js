import Phaser from 'phaser'
import { GAME_W, GAME_H } from '../core/constants.js'
import { Dialogue } from '../ui/dialogue.js'
import { INTRO } from '../data/story.js'
import { InputKit } from '../core/input.js'
import { buildBackground, buildAmbience } from '../core/parallax.js'
import { audio } from '../core/audio.js'
import { get, save, setSeen } from '../core/save.js'
import { TXT } from '../core/tex.js'

export class IntroScene extends Phaser.Scene {
  constructor() { super('Intro') }

  create() {
    this.cameras.main.setBackgroundColor('#05040a')
    this.bg = buildBackground(this, 'prism')
    this.amb = buildAmbience(this, 'prism')
    // dim the prism so the text is the star
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x05040a, 0.55).setOrigin(0)

    this.add.image(GAME_W / 2, 62, 'logo').setScale(0.9).setAlpha(0.95)
    this.add.text(GAME_W / 2, 118, 'hace unos años, en el bosque de raíz', {
      ...TXT(8, '#959ab1'),
    }).setOrigin(0.5).setResolution(3)

    // a slow shard of the prism drifting behind the text
    const shard = this.add.image(GAME_W / 2, 170, 'props', 2).setScale(2.4).setAlpha(0.5)
      .setTint(0xd9b8ff)
    this.tweens.add({ targets: shard, angle: 360, duration: 24000, repeat: -1 })
    this.tweens.add({ targets: shard, y: 184, duration: 3600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const aura = this.add.image(GAME_W / 2, 176, 'glow').setScale(3).setAlpha(0.16).setTint(0xd9b8ff)
    this.tweens.add({ targets: aura, alpha: 0.32, duration: 2200, yoyo: true, repeat: -1 })

    this.skip = this.add.text(GAME_W - 16, 14, 'esc · saltar', { ...TXT(8, '#6f7390') })
      .setOrigin(1, 0).setResolution(3)

    this.inp = new InputKit(this)
    this.dlg = new Dialogue(this)
    this.dlg.play(INTRO, () => this.begin())
    audio()?.unlock()

    this.events.once('shutdown', () => {
      this.bg.destroy()
      if (this.amb) this.amb.destroy()
    })
  }

  begin() {
    if (this.done) return
    this.done = true
    const d = get()
    d.started = true
    d.level = 1
    save()
    setSeen('intro')
    this.cameras.main.fadeOut(500, 7, 6, 15)
    this.time.delayedCall(520, () => {
      this.registry.set('runSparks', 0)
      this.registry.set('lives', 3)
      this.scene.start('Game', { level: 1, cp: -1 })
    })
  }

  update(time, delta) {
    const inp = this.inp.poll()
    this.bg.update(this.cameras.main)
    if (inp.backPressed) { this.dlg.finish(); this.begin(); return }
    if (this.dlg.active) this.dlg.update(delta, inp)
  }
}
