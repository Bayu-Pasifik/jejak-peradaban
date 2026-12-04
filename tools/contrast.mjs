// Audit kontras WCAG 2.x untuk pasangan warna antarmuka (T9.4). Usage: node tools/contrast.mjs [--md]
import fs from 'node:fs'
const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
const v = (n) => css.match(new RegExp(String.raw`--${n}:\s*(#[0-9a-fA-F]{6})`))?.[1]
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const over = (fg, bg, a) => fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)))
const ink = rgb(v('ink'))
const parchment = rgb(v('parchment'))
const gold = rgb(v('gold'))
const goldDim = rgb(v('gold-dim'))
const lapis = rgb(v('lapis'))
const white = [255, 255, 255]
const bright = rgb('#ffe9c0') // langit terang terburuk yang dipakai dunia
const glassOnBright = over(ink, bright, 0.8) // kaca (alpha 0,8) di atas langit terang
const glassOnWhite = over(ink, white, 0.8)
// [nama, fg, bg, ukuran: 'teks' (4,5) atau 'besar/UI' (3)]
const pairs = [
  ['`--parchment` di atas `--ink`', parchment, ink, 'teks'],
  ['`--parchment` di atas kaca `--glass` pada langit terang (#ffe9c0)', parchment, glassOnBright, 'teks'],
  ['`--parchment` di atas kaca `--glass` pada putih (terburuk)', parchment, glassOnWhite, 'teks'],
  ['`--gold` di atas `--ink`', gold, ink, 'teks'],
  ['`--gold` di atas kaca pada langit terang', gold, glassOnBright, 'teks'],
  ['`--gold-dim` di atas `--ink` (teks kecil)', goldDim, ink, 'teks'],
  ['`--gold-dim` di atas kaca pada langit terang (teks kecil)', goldDim, glassOnBright, 'teks'],
  ['`--ink` di atas `--gold` (tombol disorot)', ink, gold, 'teks'],
  ['`--lapis` di atas `--parchment`', lapis, parchment, 'teks'],
  ['`--gold` di atas `--ink` (garis kontrol, 3:1)', gold, ink, 'ui'],
  ['`--gold-dim` di atas `--ink` (garis tepi, 3:1)', goldDim, ink, 'ui'],
]
let fail = 0
const rows = pairs.map(([n, f, b, k]) => {
  const r = ratio(f, b)
  const aa = r >= (k === 'ui' ? 3 : 4.5)
  const aaa = r >= (k === 'ui' ? 3 : 7)
  if (!aa) fail++
  return { n, r, aa, aaa, k }
})
if (process.argv.includes('--md')) {
  console.log('| Pasangan warna | Rasio | Lulus AA | Lulus AAA |\n|----------------|-------|----------|-----------|')
  for (const x of rows) console.log(`| ${x.n} | ${x.r.toFixed(2)}:1 | ${x.aa ? 'ya' : '**tidak**'} | ${x.aaa ? 'ya' : 'tidak'} |`)
} else for (const x of rows) console.log(`${x.aa ? 'OK    ' : 'GAGAL '} ${x.r.toFixed(2)}:1  ${x.n}`)
process.exit(fail ? 1 : 0)
