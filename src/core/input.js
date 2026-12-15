import Phaser from 'phaser'

// Shared touch state, written by the on-screen pad (HUD scene).
export const touch = {
  held: { left: false, right: false, up: false, down: false, jump: false, attack: false, dash: false, pause: false },
  edge: { left: false, right: false, up: false, down: false, jump: false, attack: false, dash: false, pause: false },
  press(btn) {
    if (!this.held[btn]) this.edge[btn] = true
    this.held[btn] = true
  },
  release(btn) {
    this.held[btn] = false
  },
  clearEdges() {
    for (const k in this.edge) this.edge[k] = false
  },
}

export class InputKit {
  constructor(scene) {
    this.scene = scene
    // Our own edge tracking: Phaser's Key resets `_justDown` on keyup, so a tap
    // that begins and ends inside one frame would be invisible to JustDown.
    this.down = new Set()
    this.pressedSet = new Set()
    const kb = scene.input.keyboard
    if (kb) {
      this.keys = kb.addKeys({
        left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN',
        a: 'A', d: 'D', w: 'W', s: 'S',
        space: 'SPACE', z: 'Z', x: 'X', j: 'J', k: 'K',
        shift: 'SHIFT', esc: 'ESC', enter: 'ENTER', e: 'E',
        p: 'P', m: 'M', r: 'R',
      })
      // stop the page from scrolling / zooming on mobile
      kb.on('keydown', (ev) => {
        if (!ev.repeat) this.pressedSet.add(ev.keyCode)
        this.down.add(ev.keyCode)
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(ev.code)) {
          ev.preventDefault()
        }
      })
      kb.on('keyup', (ev) => { this.down.delete(ev.keyCode) })
      const clear = () => { this.down.clear(); this.pressedSet.clear() }
      scene.events.on('pause', clear)
      scene.events.on('resume', clear)
      scene.events.once('shutdown', clear)
      // alt-tab / focus loss eats the keyup: drop held keys so the player does
      // not keep running after coming back.
      window.addEventListener('blur', clear)
    }
    this.pad = null
    if (scene.input.gamepad) {
      scene.input.gamepad.on('connected', (p) => { this.pad = p })
      this.pad = scene.input.gamepad.pad1 || null
    }
    this.state = {
      left: false, right: false, up: false, down: false,
      jump: false, jumpPressed: false, jumpReleased: false,
      attack: false, attackPressed: false,
      dash: false, dashPressed: false,
      pausePressed: false, interactPressed: false,
      confirmPressed: false, backPressed: false,
      menuUp: false, menuDown: false, menuLeft: false, menuRight: false,
      anyPressed: false,
    }
    this._prevJump = false
  }

  poll() {
    const s = this.state
    const k = this.keys
    const pad = this.pad && this.pad.connected ? this.pad : (this.scene.input.gamepad?.pad1 || null)
    this.pad = pad

    const pressed = (key) => (key ? this.pressedSet.has(key.keyCode) : false)
    const held = (key) => !!(key && this.down.has(key.keyCode))

    // ---- jump (keyboard + pad + touch)
    const padA = padJustDown(pad, 'A')
    const padUp = padJustDown(pad, 'up')
    let jumpNow = held(k?.space) || held(k?.up) || held(k?.z) || held(k?.w) ||
      !!(pad && (pad.A || pad.up))
    let jumpDown = pressed(k?.space) || pressed(k?.up) || pressed(k?.z) || pressed(k?.w) ||
      padA || padUp
    if (touch.held.jump) { jumpNow = true; jumpDown = jumpDown || touch.edge.jump }

    s.jumpPressed = jumpDown || (jumpNow && !this._prevJump)
    s.jumpReleased = !jumpNow && this._prevJump
    s.jump = jumpNow
    this._prevJump = jumpNow

    // ---- horizontal
    let left = held(k?.left) || held(k?.a) || !!(pad && (pad.left || (pad.leftStick && pad.leftStick.x < -0.28)))
    let right = held(k?.right) || held(k?.d) || !!(pad && (pad.right || (pad.leftStick && pad.leftStick.x > 0.28)))
    if (touch.held.left) left = true
    if (touch.held.right) right = true
    s.left = left
    s.right = right
    s.up = held(k?.up) || held(k?.w) || !!(pad && pad.up) || touch.held.up
    s.down = held(k?.down) || held(k?.s) || !!(pad && pad.down) || touch.held.down

    // ---- attack
    const atkDown = pressed(k?.x) || pressed(k?.j) || padJustDown(pad, 'X')
    let atkHeld = held(k?.x) || held(k?.j) || !!(pad && pad.X)
    if (touch.held.attack) { atkHeld = true }
    s.attackPressed = atkDown || (touch.held.attack && touch.edge.attack)
    s.attack = atkHeld

    // ---- dash
    let dashDown = pressed(k?.shift) || pressed(k?.k) || padJustDown(pad, 'B') || padJustDown(pad, 'R1')
    let dashHeld = held(k?.shift) || held(k?.k) || !!(pad && (pad.B || pad.R1))
    if (touch.held.dash) { dashHeld = true; dashDown = dashDown || touch.edge.dash }
    s.dashPressed = dashDown
    s.dash = dashHeld

    // ---- system
    s.pausePressed = pressed(k?.esc) || pressed(k?.p) || padJustDown(pad, 'start') || touch.edge.pause
    s.interactPressed = pressed(k?.e) || pressed(k?.enter) || padJustDown(pad, 'Y')
    s.confirmPressed = pressed(k?.enter) || pressed(k?.space) || pressed(k?.z) ||
      padJustDown(pad, 'A') || padJustDown(pad, 'start') || touch.edge.jump || touch.edge.attack
    s.backPressed = pressed(k?.esc) || padJustDown(pad, 'B') || touch.edge.pause
    s.menuUp = pressed(k?.up) || pressed(k?.w) || padJustDown(pad, 'up')
    s.menuDown = pressed(k?.down) || pressed(k?.s) || padJustDown(pad, 'down')
    s.menuLeft = pressed(k?.left) || pressed(k?.a) || padJustDown(pad, 'left')
    s.menuRight = pressed(k?.right) || pressed(k?.d) || padJustDown(pad, 'right')
    s.anyPressed = s.confirmPressed || s.jumpPressed || s.attackPressed || s.menuUp || s.menuDown

    touch.clearEdges()
    this.pressedSet.clear()
    return s
  }
}

// Gamepad edge helpers: Phaser exposes analog values; track our own edges.
const _padPrev = new WeakMap()
function padJustDown(pad, btn) {
  if (!pad) return false
  const cur = pad[btn]
  const isDown = btn === 'left' || btn === 'right' || btn === 'up' || btn === 'down'
    ? !!cur
    : (typeof cur === 'number' ? cur > 0.35 : !!cur)
  let prev = _padPrev.get(pad)
  if (!prev) { prev = {}; _padPrev.set(pad, prev) }
  const was = prev[btn]
  prev[btn] = isDown
  return isDown && !was
}
const JustDownPad = (pad, btn) => padJustDown(pad, btn)
