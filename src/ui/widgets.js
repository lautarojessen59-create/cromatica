import Phaser from 'phaser'
import { TXT } from '../core/tex.js'
import { audio } from '../core/audio.js'

const sfx = (k) => { const a = audio(); if (a) a.sfx(k) }

export function panel(scene, x, y, w, h, opts = {}) {
  const g = scene.add.graphics()
  const fill = opts.fill ?? 0x151228
  const border = opts.border ?? 0x5b5a80
  const accent = opts.accent ?? 0xfee481
  g.fillStyle(fill, opts.alpha ?? 0.94)
  g.fillRect(x, y, w, h)
  g.fillStyle(0x000000, 0.25)
  g.fillRect(x + 2, y + 2, w - 4, 3)
  g.lineStyle(1, border, 1)
  g.strokeRect(x + 1, y + 1, w - 2, h - 2)
  g.lineStyle(1, 0x0b0a14, 1)
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
  // corner studs
  g.fillStyle(accent, 0.9)
  for (const [cx, cy] of [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + h - 4], [x + w - 4, y + h - 4]]) {
    g.fillRect(cx, cy, 3, 3)
  }
  return g
}

export function label(scene, x, y, str, size = 16, color = '#f2eede') {
  return scene.add.text(x, y, str, { ...TXT(size, color), stroke: '#0b0a14', strokeThickness: 3 })
    .setResolution(2)
}

// ---------------------------------------------------------------------------
export class Button {
  constructor(scene, x, y, w, h, labelStr, onClick, opts = {}) {
    this.scene = scene
    this.w = w; this.h = h
    this.rect = scene.add.rectangle(0, 0, w, h, opts.fill ?? 0x221d3c, opts.alpha ?? 0.95)
    this.rect.setStrokeStyle(2, opts.border ?? 0x5b5a80)
    this.txt = scene.add.text(0, 0, labelStr, {
      ...TXT(opts.size ?? 16, opts.color ?? '#f2eede'),
    }).setOrigin(0.5).setResolution(2)
    this.container = scene.add.container(x, y, [this.rect, this.txt])
    this.container.setSize(w, h)
    this.container.setInteractive({ useHandCursor: true })
    this.onClick = onClick
    this.enabled = true
    this.base = opts.fill ?? 0x221d3c
    this.accent = opts.accent ?? 0xfee481
    this.container.on('pointerover', () => { if (this.enabled) this.rect.setFillStyle(0x332a58, 1) })
    this.container.on('pointerout', () => { if (this.enabled) this.rect.setFillStyle(this.base, 1); this.setFocus(false) })
    this.container.on('pointerdown', () => {
      if (!this.enabled) return
      this.rect.setFillStyle(0x4a3d75, 1)
      sfx('uiSelect')
      this.onClick && this.onClick()
    })
    this.container.on('pointerup', () => { if (this.enabled) this.rect.setFillStyle(this.base, 1) })
  }

  setFocus(on) {
    this.rect.setStrokeStyle(2, on ? this.accent : 0x5b5a80)
    this.txt.setColor(on ? '#fee481' : '#f2eede')
    if (on) this.rect.setFillStyle(0x2e2650, 1)
    else this.rect.setFillStyle(this.base, 1)
  }

  setText(s) { this.txt.setText(s) }
  setVisible(v) { this.container.setVisible(v) }
  destroy() { this.container.destroy() }
}

// ---------------------------------------------------------------------------
export class Slider {
  constructor(scene, x, y, w, labelStr, value, onChange, opts = {}) {
    this.scene = scene
    this.x = x; this.y = y; this.w = w
    this.value = value
    this.onChange = onChange
    this.step = opts.step ?? 0.05
    this.label = scene.add.text(x, y - 14, labelStr, { ...TXT(8, '#959ab1') }).setResolution(3)
    this.val = scene.add.text(x + w, y - 14, '', { ...TXT(8, '#fee481') }).setOrigin(1, 0).setResolution(3)
    this.track = scene.add.rectangle(x, y + 4, w, 6, 0x2a2544).setOrigin(0, 0)
    this.track.setStrokeStyle(1, 0x5b5a80)
    this.fill = scene.add.rectangle(x + 1, y + 5, 0, 4, 0xfee481).setOrigin(0, 0)
    this.knob = scene.add.rectangle(x, y + 4, 4, 8, 0xf2eede).setOrigin(0.5, 0)
    this.hit = scene.add.rectangle(x, y - 4, w + 12, 20, 0xffffff, 0).setOrigin(0, 0)
    this.hit.setInteractive({ useHandCursor: true, draggable: true })
    this.dragging = false
    this.hit.on('pointerdown', (p) => { this.dragging = true; this.setFromPointer(p) })
    scene.input.on('pointerup', () => { if (this.dragging) { this.dragging = false; sfx('uiSelect') } })
    scene.input.on('pointermove', (p) => { if (this.dragging) this.setFromPointer(p) })
    this.hit.on('pointermove', (p) => { if (!this.dragging) return })
    this.set(value, true)
  }

  setFromPointer(p) {
    const local = Phaser.Math.Clamp((p.x - this.x) / this.w, 0, 1)
    this.set(Math.round(local / this.step) * this.step)
  }

  set(v, silent) {
    this.value = Phaser.Math.Clamp(v, 0, 1)
    this.fill.width = Math.max(0, (this.w - 2) * this.value)
    this.knob.x = this.x + this.value * this.w
    this.val.setText(`${Math.round(this.value * 100)}%`)
    if (!silent) this.onChange && this.onChange(this.value)
  }

  nudge(d) { this.set(this.value + d * this.step) }
  destroy() { [this.label, this.val, this.track, this.fill, this.knob, this.hit].forEach(o => o.destroy()) }
}

// ---------------------------------------------------------------------------
// Vertical menu: keyboard/gamepad/touch friendly. Items: {label, hint, action}
export class Menu {
  constructor(scene, x, y, w, items, opts = {}) {
    this.scene = scene
    this.x = x; this.y = y; this.w = w
    this.rowH = opts.rowH ?? 24
    this.items = items
    this.index = 0
    this.onChange = opts.onChange
    this.color = opts.color ?? '#f2eede'
    this.box = scene.add.graphics()
    this.texts = []
    this.hints = opts.hints === false ? null
      : scene.add.text(x, y + this.rowH * items.length + 6, '', { ...TXT(8, '#959ab1') }).setResolution(3)
    this.draw()
  }

  draw() {
    const g = this.box
    g.clear()
    this.texts.forEach(t => t.destroy())
    this.texts = []
    this.items.forEach((it, i) => {
      const on = i === this.index
      if (on) {
        g.fillStyle(0x2e2650, 0.9)
        g.fillRect(this.x - 4, this.y + i * this.rowH - 2, this.w + 8, this.rowH - 2)
        g.fillStyle(0xfee481, 1)
        g.fillRect(this.x - 8, this.y + i * this.rowH + 5, 3, 9)
      }
      const t = this.scene.add.text(this.x, this.y + i * this.rowH, it.label, {
        ...TXT(16, on ? '#fee481' : this.color),
      }).setResolution(2)
      t.setInteractive({ useHandCursor: true })
      t.on('pointerover', () => {
        if (this.index !== i) { this.index = i; this.redrawSoon() }
      })
      t.on('pointerdown', () => {
        if (this.index !== i) { this.index = i; this.confirm(); return }
        this.confirm()
      })
      this.texts.push(t)
      if (it.value !== undefined) {
        const v = this.scene.add.text(this.x + this.w, this.y + i * this.rowH, String(it.value), {
          ...TXT(16, on ? '#f2eede' : '#959ab1'),
        }).setOrigin(1, 0).setResolution(2)
        this.texts.push(v)
      }
    })
    if (this.hints) this.hints.setText(this.items[this.index]?.hint || '')
  }

  redrawSoon() {
    if (this._redraw) return
    this._redraw = true
    this.scene.time.delayedCall(0, () => {
      this._redraw = false
      this.draw()
      this.onChange && this.onChange(this.index)
    })
  }

  move(d) {
    const n = this.items.length
    this.index = (this.index + d + n) % n
    sfx('uiMove')
    this.draw()
    this.onChange && this.onChange(this.index)
  }

  confirm() {
    const it = this.items[this.index]
    if (!it) return
    sfx('uiSelect')
    it.action && it.action()
  }

  back() {
    const it = this.items[this.index]
    if (it && it.onBack) { sfx('uiBack'); it.onBack() }
  }

  update(inp) {
    if (inp.menuUp) this.move(-1)
    else if (inp.menuDown) this.move(1)
    else if (inp.menuLeft && this.items[this.index]?.left) { sfx('uiMove'); this.items[this.index].left() }
    else if (inp.menuRight && this.items[this.index]?.right) { sfx('uiMove'); this.items[this.index].right() }
    else if (inp.confirmPressed) this.confirm()
    else if (inp.backPressed) this.back()
  }

  setItems(items) { this.items = items; this.index = 0; this.draw() }
  destroy() { this.box.destroy(); this.texts.forEach(t => t.destroy()); if (this.hints) this.hints.destroy() }
}

export function dim(scene, alpha = 0.62) {
  const r = scene.add.rectangle(0, 0, 640, 360, 0x07060f, alpha).setOrigin(0)
  return r
}
