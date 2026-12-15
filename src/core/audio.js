import { get } from './save.js'

// ---------------------------------------------------------------------------
// Chiptune engine. Generates a distinct looping theme per world with WebAudio,
// so music costs zero bytes and never loops audibly.
// ---------------------------------------------------------------------------

const THEMES = {
  title: {
    bpm: 92, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4],
    lead: 0.5, drums: 0.0, wave: 'pulse25', loud: 0.9,
  },
  forest: {
    bpm: 108, root: 60, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 5, 3, 4],
    lead: 0.62, drums: 0.6, wave: 'pulse25', loud: 0.85,
  },
  canyon: {
    bpm: 126, root: 53, scale: [0, 3, 5, 7, 10], prog: [0, 3, 4, 4],
    lead: 0.7, drums: 0.85, wave: 'pulse12', loud: 0.8,
  },
  swamp: {
    bpm: 84, root: 50, scale: [0, 2, 3, 5, 6, 8, 11], prog: [0, 5, 1, 4],
    lead: 0.4, drums: 0.35, wave: 'triangle', loud: 0.9,
  },
  mono: {
    bpm: 62, root: 45, scale: [0, 1, 5, 6, 7], prog: [0, 0, 1, 1],
    lead: 0.18, drums: 0.0, wave: 'sine', loud: 0.75, drone: true,
  },
  prism: {
    bpm: 142, root: 57, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3],
    lead: 0.78, drums: 0.9, wave: 'pulse25', loud: 0.85,
  },
  boss: {
    bpm: 152, root: 48, scale: [0, 1, 3, 5, 6, 8, 10], prog: [0, 0, 4, 4],
    lead: 0.72, drums: 1.0, wave: 'saw', loud: 0.85,
  },
}

function midi(n) { return 440 * Math.pow(2, (n - 69) / 12) }

function mulberry(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

class Chip {
  constructor(ctx) {
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 0.0001
    this.lp = ctx.createBiquadFilter()
    this.lp.type = 'lowpass'
    this.lp.frequency.value = 7000
    this.master.connect(this.lp)
    this.lp.connect(ctx.destination)
    this.playing = null
    this.step = 0
    this.nextTime = 0
    this.timer = null
    this.seed = 1
    this.melody = []
    this.lookahead = 0.12
  }

  wave(kind) {
    if (kind === 'pulse25') return this.pulseWave(0.25)
    if (kind === 'pulse12') return this.pulseWave(0.125)
    if (kind === 'saw') return 'sawtooth'
    if (kind === 'sine') return 'sine'
    return 'triangle'
  }

  pulseWave(duty) {
    if (this._pw && this._pw.duty === duty) return this._pw.wave
    const n = 42
    const real = new Float32Array(n)
    const imag = new Float32Array(n)
    for (let i = 1; i < n; i++) {
      real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty)
      imag[i] = 0
    }
    const w = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false })
    this._pw = { duty, wave: w }
    return w
  }

  note(when, freq, dur, gain, kind, detune) {
    const ctx = this.ctx
    const o = ctx.createOscillator()
    if (kind === 'pulse25' || kind === 'pulse12') {
      o.setPeriodicWave(this.pulseWave(kind === 'pulse25' ? 0.25 : 0.125))
    } else {
      o.type = this.wave(kind)
    }
    o.frequency.setValueAtTime(freq, when)
    if (detune) o.detune.value = detune
    const g = ctx.createGain()
    const a = 0.006
    g.gain.setValueAtTime(0.0001, when)
    g.gain.linearRampToValueAtTime(gain, when + a)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * 0.55), when + dur * 0.5)
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur)
    o.connect(g)
    g.connect(this.master)
    o.start(when)
    o.stop(when + dur + 0.02)
  }

  noise(when, dur, gain, hp) {
    const ctx = this.ctx
    if (!this._noiseBuf) {
      const len = ctx.sampleRate * 0.5
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = buf.getChannelData(0)
      let last = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        last = (last + w * 0.6) * 0.6
        d[i] = w
      }
      this._noiseBuf = buf
    }
    const s = ctx.createBufferSource()
    s.buffer = this._noiseBuf
    const f = ctx.createBiquadFilter()
    f.type = hp ? 'highpass' : 'lowpass'
    f.frequency.value = hp ? 5200 : 900
    const g = ctx.createGain()
    g.gain.setValueAtTime(gain, when)
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur)
    s.connect(f); f.connect(g); g.connect(this.master)
    s.start(when)
    s.stop(when + dur + 0.01)
  }

  play(name) {
    if (!THEMES[name]) name = 'forest'
    if (this.playing === name) return
    this.stopSong(true)
    this.playing = name
    this.cfg = THEMES[name]
    this.seed = 0
    for (let i = 0; i < name.length; i++) this.seed = (this.seed * 31 + name.charCodeAt(i)) >>> 0
    this.rng = mulberry(this.seed || 7)
    this.stepLen = 60 / this.cfg.bpm / 4
    this.step = 0
    this.nextTime = this.ctx.currentTime + 0.08
    this.makeMelody()
    if (this.cfg.drone) this.startDrone()
    this.master.gain.cancelScheduledValues(this.ctx.currentTime)
    this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime)
    this.master.gain.linearRampToValueAtTime(0.5 * (get().opts.music ?? 0.55) * this.cfg.loud, this.ctx.currentTime + 1.5)
    if (!this.timer) {
      this.timer = setInterval(() => this.tick(), 45)
    }
  }

  startDrone() {
    this.stopDrone()
    const ctx = this.ctx
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = midi(this.cfg.root - 12)
    const o2 = ctx.createOscillator()
    o2.type = 'sine'
    o2.frequency.value = midi(this.cfg.root - 12) * 1.5
    const g = ctx.createGain()
    g.gain.value = 0.0001
    g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 3)
    o.connect(g); o2.connect(g); g.connect(this.master)
    o.start(); o2.start()
    this.drone = { o, o2, g }
  }

  stopDrone() {
    if (!this.drone) return
    try {
      this.drone.g.gain.cancelScheduledValues(this.ctx.currentTime)
      this.drone.g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.4)
      this.drone.o.stop(this.ctx.currentTime + 1.5)
      this.drone.o2.stop(this.ctx.currentTime + 1.5)
    } catch (e) { }
    this.drone = null
  }

  makeMelody() {
    const rnd = this.rng
    const sc = this.cfg.scale
    const m = []
    let idx = Math.floor(rnd() * sc.length)
    for (let i = 0; i < 64; i++) {
      if (rnd() > this.cfg.lead) { m.push(null); continue }
      const move = rnd() < 0.5 ? (rnd() < 0.5 ? 1 : -1) : (rnd() < 0.5 ? 2 : 0)
      idx = Math.max(0, Math.min(sc.length * 2 - 1, idx + move))
      const oct = idx >= sc.length ? 12 : 0
      m.push(sc[idx % sc.length] + oct)
    }
    this.melody = m
  }

  tick() {
    const ctx = this.ctx
    if (!this.playing || ctx.state !== 'running') return
    while (this.nextTime < ctx.currentTime + this.lookahead) {
      this.playStep(this.step, this.nextTime)
      this.step++
      this.nextTime += this.stepLen
    }
  }

  playStep(s, t) {
    const c = this.cfg
    const bar = Math.floor(s / 16) % 4
    const beat = s % 16
    const root = c.root + c.prog[bar]
    // bass
    if (beat % 2 === 0) {
      const bn = root - 12 + (beat % 8 === 4 ? 7 : 0)
      this.note(t, midi(bn), this.stepLen * 2.4, 0.16, 'triangle')
    }
    // arpeggio / chords
    if (beat % 4 === 0 || (beat % 4 === 2 && c.lead > 0.5)) {
      const tones = [0, 4, 7][(bar + beat) % 3]
      this.note(t, midi(root + tones + 12), this.stepLen * 2, 0.055, 'pulse12')
    }
    // lead
    const mi = (s) % 64
    const note = this.melody[mi]
    if (note !== null && note !== undefined) {
      this.note(t, midi(root + 12 + note), this.stepLen * 1.9, 0.085, c.wave)
    }
    // percussion
    if (c.drums > 0) {
      if (beat === 0 || beat === 8) this.noise(t, 0.09, 0.16 * c.drums, false)
      if (beat === 4 || beat === 12) this.noise(t, 0.06, 0.11 * c.drums, true)
      if (beat % 2 === 1 && this.rng() < 0.28 * c.drums) this.noise(t, 0.03, 0.045, true)
    }
  }

  fadeOut(sec = 0.6) {
    try {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime)
      this.master.gain.setValueAtTime(this.master.gain.value, this.ctx.currentTime)
      this.master.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + sec)
    } catch (e) { }
    this.playing = null
    this.stopDrone()
  }

  stopSong(hard) {
    this.playing = null
    this.stopDrone()
    if (hard) {
      try { this.master.gain.cancelScheduledValues(this.ctx.currentTime) } catch (e) { }
      this.master.gain.value = 0.0001
    }
  }

  setVolume(v) {
    if (!this.cfg) return
    try {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime)
      this.master.gain.setTargetAtTime(0.5 * v * this.cfg.loud * 2 * 0.5, this.ctx.currentTime, 0.08)
    } catch (e) { }
  }
}

// ---------------------------------------------------------------------------

class AudioKit {
  constructor(game) {
    this.game = game
    this.ok = false
    try {
      const ctx = game.sound.context
      if (ctx) {
        this.chip = new Chip(ctx)
        this.ok = true
      }
    } catch (e) { this.ok = false }
    this.current = null
    this.sfxLast = {}
  }

  get opts() { return get().opts }

  unlock() {
    const ctx = this.game.sound.context
    if (ctx && ctx.state === 'suspended') ctx.resume()
  }

  sfx(key, cfg = {}) {
    if (!this.game.cache.audio.exists(key)) return
    const now = (this.game.loop && this.game.loop.time) || (typeof performance !== 'undefined' ? performance.now() : Date.now())
    if (this.sfxLast[key] && now - this.sfxLast[key] < (cfg.gap ?? 40)) return
    this.sfxLast[key] = now
    try {
      this.game.sound.play(key, {
        volume: (cfg.volume ?? 1) * this.opts.sfx,
        rate: cfg.rate ?? 1,
        detune: cfg.detune ?? 0,
      })
    } catch (e) { }
  }

  music(name) {
    if (!this.ok) return
    if (this.current === name) return
    this.current = name
    this.chip.play(name)
  }

  stop() {
    if (!this.ok) return
    this.current = null
    this.chip.fadeOut(0.5)
  }

  pause() {
    if (!this.ok) return
    this.chip.fadeOut(0.25)
  }

  resume() {
    if (!this.ok) return
    if (this.current) {
      const n = this.current
      this.current = null
      this.chip.play(n)
    }
  }

  setMusicVolume(v) {
    if (!this.ok) return
    try {
      this.chip.master.gain.setTargetAtTime(0.5 * v * (this.chip.cfg?.loud ?? 1), this.chip.ctx.currentTime, 0.06)
    } catch (e) { }
  }
}

let kit = null
export function initAudio(game) {
  if (!kit) kit = new AudioKit(game)
  return kit
}
export function audio() {
  return kit
}
export const musicThemeFor = (world) => ['forest', 'canyon', 'swamp', 'mono', 'prism'][world - 1] || 'forest'
