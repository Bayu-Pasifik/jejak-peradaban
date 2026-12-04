// Audit bundel (T9.5): ukuran mentah, gzip, dan Brotli tiap berkas JS/CSS/WASM di dist/, plus total aset publik (model, tekstur).
// Usage: npm run build && node tools/bundle-audit.mjs
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const root = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const rows = []
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
let files
try {
  files = walk(root)
} catch {
  console.error('dist/ tidak ada; jalankan npm run build dahulu')
  process.exit(1)
}
for (const f of files.filter((x) => /\.(js|css|wasm|html)$/.test(x))) {
  const b = fs.readFileSync(f)
  rows.push({ f: path.relative(root, f), raw: b.length, gz: zlib.gzipSync(b, { level: 9 }).length, br: zlib.brotliCompressSync(b).length })
}
rows.sort((a, b) => b.raw - a.raw)
const kb = (n) => (n / 1024).toFixed(1).padStart(8)
console.log('berkas'.padEnd(46), '   mentah      gzip    brotli')
for (const r of rows.slice(0, 14)) console.log(r.f.padEnd(46), kb(r.raw), kb(r.gz), kb(r.br))
const sum = (k) => rows.reduce((a, r) => a + r[k], 0)
console.log('TOTAL kode'.padEnd(46), kb(sum('raw')), kb(sum('gz')), kb(sum('br')))
// kode yang dimuat di awal = berkas yang dirujuk index.html (tidak termasuk potongan dunia dan dialog)
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const entry = [...html.matchAll(/assets\/([^"']+\.(?:js|css))/g)].map((m) => m[1])
const eRows = rows.filter((r) => entry.includes(path.basename(r.f)))
console.log('awal (index.html)'.padEnd(46), kb(eRows.reduce((a, r) => a + r.raw, 0)), kb(eRows.reduce((a, r) => a + r.gz, 0)), kb(eRows.reduce((a, r) => a + r.br, 0)))
const dirSize = (d) => { try { return walk(d).reduce((a, f) => a + fs.statSync(f).size, 0) } catch { return 0 } }
for (const d of ['models', 'textures', 'data', 'basis', 'draco']) console.log(`public/${d}`.padEnd(46), kb(dirSize(path.join(root, d))))
