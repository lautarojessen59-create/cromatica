import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..', 'src')
const files = []
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p)
    else if (p.endsWith('.js')) files.push(p)
  }
}
walk(root)
let n = 0
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  const out = src.replace(/\u2014/g, '-').replace(/\u25B8/g, '>')
  if (out !== src) {
    fs.writeFileSync(f, out)
    console.log('fixed', path.relative(root, f))
    n++
  }
}
console.log('files changed:', n)
