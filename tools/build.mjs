// Build: bundles src/main.js -> dist/game.js and copies static assets.
import * as esbuild from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const dev = process.argv.includes('--dev')

fs.rmSync(dist, { recursive: true, force: true })
fs.mkdirSync(dist, { recursive: true })

await esbuild.build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  outfile: path.join(dist, 'game.js'),
  format: 'iife',
  target: ['es2020'],
  minify: !dev,
  sourcemap: dev ? 'inline' : false,
  logLevel: 'warning',
  plugins: [{
    name: 'phaser-global',
    setup(build) {
      build.onResolve({ filter: /^phaser$/ }, () => ({
        path: path.join(root, 'src/phaser-shim.js'),
      }))
    },
  }],
})

fs.mkdirSync(path.join(dist, 'vendor'), { recursive: true })
fs.copyFileSync(
  path.join(root, 'node_modules/phaser/dist/phaser.min.js'),
  path.join(dist, 'vendor', 'phaser.min.js')
)

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return
  fs.mkdirSync(dst, { recursive: true })
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name)
    const d = path.join(dst, e.name)
    if (e.isDirectory()) copyDir(s, d)
    else fs.copyFileSync(s, d)
  }
}
copyDir(path.join(root, 'assets'), path.join(dist, 'assets'))
copyDir(path.join(root, 'assets', 'icons'), path.join(dist, 'icons'))
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'CREDITS.md']) {
  const s = path.join(root, f)
  if (fs.existsSync(s)) fs.copyFileSync(s, path.join(dist, f))
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else out.push('/' + path.relative(dist, p).split(path.sep).join('/'))
  }
  return out
}
const files = walk(dist).filter(f => !f.endsWith('.map') && !f.endsWith('precache.json'))
let total = 0
for (const f of files) total += fs.statSync(path.join(dist, f)).size
fs.writeFileSync(path.join(dist, 'precache.json'), JSON.stringify(files))

// inject a content hash into the service worker so each build gets a new cache.
// Hash the bytes, not just the file list: a code change of identical size must
// still invalidate the old cache, otherwise players keep the stale bundle.
const build = crypto.createHash('sha256')
for (const f of files) build.update(f).update(fs.readFileSync(path.join(dist, f)))
const buildId = build.digest('hex').slice(0, 10)
const swPath = path.join(dist, 'sw.js')
fs.writeFileSync(swPath, fs.readFileSync(swPath, 'utf8').replace('__BUILD__', buildId))

const cacheFiles = files.filter(f => f !== '/sw.js')
let cacheBytes = 0
for (const f of cacheFiles) cacheBytes += fs.statSync(path.join(dist, f)).size
console.log(`built ${files.length} files, ${(total / 1024 / 1024).toFixed(2)} MiB (offline ${(cacheBytes / 1024 / 1024).toFixed(2)} MiB) · build ${buildId}`)
