// Level solvability validator.
//
// Builds a graph of "footholds" (tiles you can stand on) and checks that the
// exit, items, lore, checkpoints and NPCs are reachable from the spawn using
// the real jump constants from src/core/constants.js plus a proper AABB test
// (the player is a rectangle, not a point).
//
// Run:  node tools/validate-levels.mjs
import { LEVELS } from '../src/levels/levels.js'
import { PHYS, TILE, PLAYER_W, PLAYER_H } from '../src/core/constants.js'

const G = PHYS.gravity
const G_FALL = PHYS.gravity * PHYS.fallMul
const VX = PHYS.runSpeed
const VY = PHYS.jump
const VY2 = PHYS.doubleJump
const APEX_T = VY / G
const APEX_Y = (VY * VY) / (2 * G)          // height of a single jump
const APEX2_Y = APEX_Y + (VY2 * VY2) / (2 * G)
const HW = PLAYER_W / 2
const HH = PLAYER_H

export function levelGrid(level) {
  const W = level.w, H = level.h
  const grid = Array.from({ length: H }, () => new Array(W).fill(0))
  const put = (x, y) => { if (y >= 0 && y < H && x >= 0 && x < W) grid[y][x] = 1 }
  for (const [x0, w, top] of level.ground || [])
    for (let x = x0; x < x0 + w; x++) for (let y = top; y < H; y++) put(x, y)
  for (const [x0, y0, w, h] of level.blocks || [])
    for (let x = x0; x < x0 + w; x++) for (let y = y0; y < y0 + h; y++) put(x, y)
  for (const [x0, y0, w] of level.plats || [])
    for (let x = x0; x < x0 + w; x++) put(x, y0)
  for (const [x0, y0, w] of level.ghost || [])
    for (let x = x0; x < x0 + w; x++) if (grid[y0] && x >= 0 && x < W) grid[y0][x] = 2
  return grid
}

const solid = (g, x, y) => {
  if (x < 0 || x >= g[0].length || y < 0 || y >= g.length) return false
  return g[y][x] !== 0
}

// Can a player rectangle centred at cx with feet at feetY exist here?
function fits(grid, cx, feetY) {
  const x0 = Math.floor((cx - HW + 0.5) / TILE)
  const x1 = Math.floor((cx + HW - 0.5) / TILE)
  const y0 = Math.floor((feetY - HH + 0.5) / TILE)
  const y1 = Math.floor((feetY - 0.5) / TILE)
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++)
      if (solid(grid, tx, ty)) return false
  return true
}

function foothold(grid, tx, ty) {
  if (tx < 0 || tx >= grid[0].length || ty < 1 || ty >= grid.length) return false
  if (grid[ty][tx] === 0) return false
  const cx = tx * TILE + TILE / 2
  return fits(grid, cx, ty * TILE) && fits(grid, cx, (ty - 1) * TILE)
}

// Descending time at which the feet (relative to takeoff) reach `h`
// (h negative = above the takeoff point). Returns -1 when impossible.
function landingTime(h, dj) {
  if (!dj || h > -APEX_Y) {
    if (h < -APEX_Y) return -1
    return APEX_T + Math.sqrt((2 * (h + APEX_Y)) / G_FALL)
  }
  if (h < -APEX2_Y) return -1
  const hh = h + APEX_Y
  return APEX_T + (VY2 + Math.sqrt(VY2 * VY2 + 2 * G_FALL * hh)) / G_FALL
}

// feet offset (negative up) at time t for the jump profile
function arcY(t, dj) {
  if (!dj || t <= APEX_T) {
    if (t <= APEX_T) return -VY * t + 0.5 * G * t * t
    const t2 = t - APEX_T
    return -APEX_Y + 0.5 * G_FALL * t2 * t2
  }
  const t2 = t - APEX_T
  if (t2 <= VY2 / G) return -APEX_Y - VY2 * t2 + 0.5 * G * t2 * t2
  const t3 = t2 - VY2 / G
  return -APEX2_Y + 0.5 * G_FALL * t3 * t3
}

export function canJump(grid, ax, ay, bx, by, dj) {
  const y0 = ay * TILE
  const x1 = bx * TILE + TILE / 2
  const h = (by - ay) * TILE
  const t = landingTime(h, dj)
  if (t < 0) return false
  const baseX = ax * TILE + TILE / 2
  const dir = Math.sign(x1 - baseX) || 1
  // take off from the tile centre or from up to four tiles of run-up behind it
  const runs = [0]
  for (let k = 1; k <= 4; k++) {
    const tx = ax - dir * k
    if (!foothold(grid, tx, ay)) break
    runs.push(k)
  }
  // early = run at full speed from frame one, late = wait then move (best for
  // hopping onto ledges), mid = halfway between the two
  for (const k of runs) {
    const x0 = baseX - dir * k * TILE
    const dx = x1 - x0
    const adx = Math.abs(dx)
    if (adx < 1) continue
    if (VX * t + HW + TILE / 2 < adx) continue
    const tdLate = Math.max(0, t - adx / VX)
    for (const td of [0, tdLate / 2, tdLate]) {
      const steps = 26
      let good = true
      for (let i = 0; i <= steps && good; i++) {
        const tt = (i / steps) * t
        const px = x0 + dir * Math.min(adx, VX * Math.max(0, tt - td))
        const py = y0 + arcY(tt, dj)
        if (!fits(grid, px, py)) good = false
      }
      if (good) return true
    }
  }
  return false
}

export function canFall(grid, ax, ay, bx, by) {
  if (by <= ay) return false
  const y0 = ay * TILE
  const x1 = bx * TILE + TILE / 2
  const baseX = ax * TILE + TILE / 2
  const dir = Math.sign(x1 - baseX) || 1
  for (const off of [0, TILE / 2, TILE]) {
    const x0 = baseX + dir * off
    const dx = x1 - x0
    const adx = Math.abs(dx)
    if (adx < 1) continue
    const drop = (by - ay) * TILE
    const t = Math.sqrt((2 * drop) / G_FALL)
    if (VX * t + HW + TILE / 2 < adx) continue
    const tdLate = Math.max(0, t - adx / VX)
    for (const td of [0, tdLate]) {
      const steps = 20
      let good = true
      for (let i = 0; i <= steps && good; i++) {
        const tt = (i / steps) * t
        const px = x0 + dir * Math.min(adx, VX * Math.max(0, tt - td))
        const py = y0 + 0.5 * G_FALL * tt * tt
        if (!fits(grid, px, py)) good = false
      }
      if (good) return true
    }
  }
  return false
}

export function canReach(grid, ax, ay, bx, by, dj) {
  return canJump(grid, ax, ay, bx, by, dj) || canFall(grid, ax, ay, bx, by, dj)
}

export function validate(level) {
  const grid = levelGrid(level)
  const W = level.w, H = level.h
  const dj = level.world >= 2
  const index = (x, y) => y * W + x

  const cells = new Set()
  for (let y = 1; y < H; y++)
    for (let x = 0; x < W; x++) if (foothold(grid, x, y)) cells.add(index(x, y))

  const [sx, sy] = level.start
  let start = null
  for (let dy = 0; dy < 5 && !start; dy++)
    if (cells.has(index(sx, sy + dy))) start = index(sx, sy + dy)
  if (!start) return {
    ok: false, error: 'spawn is not on a foothold', reach: new Set(),
    cells, goalReached: false, orphan: [],
  }

  const reach = new Set([start])
  const queue = [start]
  while (queue.length) {
    const cur = queue.pop()
    const cx = cur % W, cy = Math.floor(cur / W)
    for (let y = Math.max(1, cy - 10); y < Math.min(H, cy + 12); y++) {
      for (let x = Math.max(0, cx - 9); x < Math.min(W, cx + 10); x++) {
        const id = index(x, y)
        if (id === cur || reach.has(id) || !cells.has(id)) continue
        if (canReach(grid, cx, cy, x, y, dj)) {
          reach.add(id)
          queue.push(id)
        }
      }
    }
    for (const dx of [-1, 1]) {
      const nx = cx + dx
      if (nx < 0 || nx >= W) continue
      const id = index(nx, cy)
      if (cells.has(id) && !reach.has(id)) { reach.add(id); queue.push(id) }
    }
  }

  const [gx, gy] = level.goal
  let goalReached = false
  for (let dy = -1; dy < 3; dy++) if (reach.has(index(gx, gy + dy))) goalReached = true
  if (!goalReached && level.boss) {
    const [bx, by] = level.boss
    for (let dy = -1; dy < 2; dy++) if (reach.has(index(bx, by + dy))) goalReached = true
  }

  const orphan = []
  const check = (x, y, what, up = 2, down = 2) => {
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -up; dy <= down; dy++) {
        const rx = x + dx, ry = y + dy
        if (rx < 0 || ry < 0 || rx >= W || ry >= H) continue
        if (reach.has(index(rx, ry))) return
      }
    orphan.push(`${what} @${x},${y}`)
  }
  for (const [x, y] of level.items || []) check(x, y, 'item', 3, 3)
  for (const [x, y] of level.lore || []) check(x, y, 'lore')
  for (const [x, y] of level.cp || []) check(x, y, 'cp')
  for (const [x, y] of level.npc || []) check(x, y, 'npc')

  const unreachableFootholds = cells.size - reach.size
  return {
    ok: goalReached && unreachableFootholds === 0 && orphan.length === 0,
    goalReached, footholds: cells.size, reached: reach.size,
    unreachableFootholds, orphan, reach, cells, grid,
  }
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('validate-levels.mjs')
if (isMain) {
  let bad = 0
  for (const lv of LEVELS) {
    const t0 = Date.now()
    const r = validate(lv)
    if (!r.ok) bad++
    console.log(`${r.ok ? 'OK  ' : 'FAIL'} level ${lv.id} ${lv.name.padEnd(22)}` +
      ` tiles ${r.reached}/${r.footholds} goal:${r.goalReached ? 'yes' : 'NO'}` +
      ` orphans:${r.orphan?.length || 0}  (${Date.now() - t0}ms)`)
    if (r.orphan?.length) console.log('      ', r.orphan.join(', '))
    if (r.error) console.log('      ', r.error)
    if (r.unreachableFootholds > 0) {
      let maxX = 0, minUX = 1e9
      for (const id of r.reach) maxX = Math.max(maxX, id % lv.w)
      for (const id of r.cells) if (!r.reach.has(id)) minUX = Math.min(minUX, id % lv.w)
      const fr = [], uf = []
      for (const id of r.reach) if (id % lv.w === maxX) fr.push(Math.floor(id / lv.w))
      for (const id of r.cells) if (!r.reach.has(id) && id % lv.w === minUX) uf.push(Math.floor(id / lv.w))
      console.log(`       frontier x=${maxX} rows=${fr.join(',')}   firstUnreachable x=${minUX} rows=${uf.join(',')}`)
      if (process.argv.includes('--map')) {
        const fs = await import('node:fs')
        const lines = []
        for (let y = 8; y < lv.h; y++) {
          let row = ''
          for (let x = 0; x < lv.w; x++) {
            const id = y * lv.w + x
            if (r.reach.has(id)) row += 'o'
            else if (r.cells.has(id)) row += 'X'
            else row += r.grid[y][x] ? '#' : '.'
          }
          lines.push(String(y).padStart(2) + ' ' + row)
        }
        fs.writeFileSync(`tools/map-${lv.id}.txt`, lines.join('\n'))
      }
    }
  }
  process.exit(bad ? 1 : 0)
}
