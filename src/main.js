import Phaser from 'phaser'
import { GAME_W, GAME_H, PHYS, VERSION } from './core/constants.js'
import { audio } from './core/audio.js'
import { load } from './core/save.js'
import { BootScene, PreloadScene } from './scenes/Boot.js'
import { TitleScene } from './scenes/Title.js'
import { IntroScene } from './scenes/Intro.js'
import { MapScene } from './scenes/Map.js'
import { GameScene } from './scenes/Game.js'
import { HUDScene } from './scenes/HUD.js'
import { PauseScene } from './scenes/Pause.js'
import { OptionsScene } from './scenes/Options.js'
import { MemoriesScene } from './scenes/Memories.js'
import { CreditsScene } from './scenes/Credits.js'
import { LevelEndScene } from './scenes/LevelEnd.js'
import { EndingScene } from './scenes/Ending.js'

load()

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  backgroundColor: '#0b0a14',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_W,
    height: GAME_H,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: PHYS.gravity },
      debug: false,
      tileBias: 20,
    },
  },
  input: {
    activePointers: 4,
    gamepad: true,
    touch: { capture: true },
  },
  render: {
    powerPreference: 'high-performance',
  },
  fps: { target: 60, min: 30 },
  scene: [
    BootScene, PreloadScene, TitleScene, IntroScene, MapScene,
    GameScene, HUDScene, PauseScene, OptionsScene, MemoriesScene,
    CreditsScene, LevelEndScene, EndingScene,
  ],
}

const game = new Phaser.Game(config)

// ---------------------------------------------------------------------------
// quality of life: audio unlock, mobile quirks, fullscreen, service worker
// ---------------------------------------------------------------------------
const unlock = () => {
  const a = audio()
  if (a) a.unlock()
}
document.addEventListener('pointerdown', unlock, { passive: true })
document.addEventListener('touchstart', unlock, { passive: true })
document.addEventListener('keydown', unlock)

window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener('blur', () => {
  const a = audio()
  if (a) a.pause()
})

// keep the canvas crisp when the window changes size
const onResize = () => game.scale.refresh()
window.addEventListener('resize', onResize)
window.addEventListener('load', () => { onResize(); setTimeout(onResize, 120); setTimeout(onResize, 600) })
window.addEventListener('orientationchange', () => setTimeout(onResize, 250))

// remember the version for the console and for bug reports
window.CROMATICA = { version: VERSION, game }
console.info(`CROMÁTICA v${VERSION} — el farol está encendido`)

// PWA: register the service worker in production (and on demand with ?sw=1)
if ('serviceWorker' in navigator) {
  const dev = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  const force = location.search.includes('sw=1')
  if (!dev || force) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const sw = reg.installing
          sw && sw.addEventListener('statechange', () => {
            if (sw.state === 'installed' && navigator.serviceWorker.controller) {
              console.info('CROMÁTICA: nueva versión lista, recargá para usarla')
            }
          })
        })
      }).catch((e) => console.warn('SW no registrado:', e.message))
    })
  }
}
