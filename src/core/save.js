import { SAVE_KEY } from './constants.js'

const DEFAULT = {
  version: 1,
  started: false,
  world: 1,              // highest unlocked world (1..5)
  level: 1,              // last level played
  shards: 0,             // 0..5
  cleared: [],           // ids of finished levels
  sparks: 0,             // currency / score
  totalSparks: 0,
  lore: [],              // ids of collected lore pages
  achievements: [],      // ids
  best: {},              // levelId -> {score, time}
  opts: {
    volume: 0.8,
    music: 0.55,
    sfx: 0.8,
    touchSize: 1,        // 0.8 small, 1 normal, 1.25 big
    touchOpacity: 0.55,
    shake: true,
    hints: true,
    fullscreen: false,
  },
  seen: {},              // one-shot dialogue keys
  unlocked: { djump: false, dash: false },
}

let data = null
let dirty = false

function deepMerge(base, over) {
  const out = Array.isArray(base) ? base.slice() : { ...base }
  for (const k in over) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k]) {
      out[k] = deepMerge(base[k], over[k])
    } else {
      out[k] = over[k]
    }
  }
  return out
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    data = raw ? deepMerge(DEFAULT, JSON.parse(raw)) : JSON.parse(JSON.stringify(DEFAULT))
  } catch (e) {
    data = JSON.parse(JSON.stringify(DEFAULT))
  }
  return data
}

export function get() {
  if (!data) load()
  return data
}

export function save() {
  if (!data) return
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
  } catch (e) { /* private mode - play without saving */ }
  dirty = false
}

export function reset() {
  data = JSON.parse(JSON.stringify(DEFAULT))
  save()
  return data
}

export function setOpt(k, v) {
  get().opts[k] = v
  save()
}

export function addAchievement(id) {
  const d = get()
  if (d.achievements.includes(id)) return false
  d.achievements.push(id)
  save()
  return true
}

export function hasAchievement(id) {
  return get().achievements.includes(id)
}

export function unlockWorld(n) {
  const d = get()
  if (n > d.world) {
    d.world = Math.min(5, n)
    save()
    return true
  }
  return false
}

export function addLore(id) {
  const d = get()
  if (d.lore.includes(id)) return false
  d.lore.push(id)
  save()
  return true
}

export function setSeen(key) {
  get().seen[key] = true
  save()
}

export function seen(key) {
  return !!get().seen[key]
}

export const DEFAULT_SAVE = DEFAULT
