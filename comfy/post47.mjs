// Pasca-olah tekstur T4.7: delighting, seamless, JPEG ke public/textures/cordoba; pola arabesque dibuat prosedural (SVG) agar tidak
// ada risiko huruf palsu dari model gambar. Usage: node comfy/post47.mjs
import sharp from 'sharp'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const picks = { stucco: 4701, stripestone: 4702, tile: 4701, copper: 4701 }
const plateau = { stucco: '0.8', stripestone: '0.9', tile: '0.9', copper: '0.85' }
for (const [name, seed] of Object.entries(picks)) {
  const src = fs.readdirSync('comfy/output').find((f) => f.startsWith(`t47-${name}-${seed}_`))
  const { data, info } = await sharp('comfy/output/' + src).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const blur = await sharp(data, { raw: info }).blur(60).raw().toBuffer()
  const mean = [0, 0, 0]
  for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) mean[k] += data[i + k]
  for (let k = 0; k < 3; k++) mean[k] /= data.length / 3
  const out = Buffer.alloc(data.length)
  for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) {
    const flat = (data[i + k] / Math.max(8, blur[i + k])) * mean[k]
    out[i + k] = Math.max(0, Math.min(255, Math.round(data[i + k] * 0.3 + flat * 0.7)))
  }
  const tmp = `comfy/output/t47-${name}-flat.png`
  const fin = `comfy/output/t47-${name}-seamless.png`
  await sharp(out, { raw: info }).png().toFile(tmp)
  const r = spawnSync(process.execPath, ['comfy/seamless.mjs', tmp, fin, plateau[name]], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  await sharp(fin).jpeg({ quality: 88, mozjpeg: true }).toFile(`public/textures/cordoba/${name}.jpg`)
  console.log(name, 'ok')
}

// Arabesque prosedural: kisi bintang delapan (dua persegi bertumpuk) berulang tepat pada ubin 1024 px, garis emas di atas dasar biru tua.
const S = 1024, N = 4, c = S / N, r = c * 0.42
const sq = (cx, cy, rot) => {
  const pts = [0, 1, 2, 3].map((k) => { const a = rot + Math.PI / 4 + (k * Math.PI) / 2; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}` })
  return `<polygon points="${pts.join(' ')}" fill="none" stroke="#d4a53a" stroke-width="6" stroke-linejoin="miter"/>`
}
let g = ''
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
  const cx = (i + 0.5) * c, cy = (j + 0.5) * c
  g += sq(cx, cy, 0) + sq(cx, cy, Math.PI / 4)
  g += `<circle cx="${cx}" cy="${cy}" r="${(c * 0.09).toFixed(1)}" fill="#d4a53a"/>`
  // penghubung ke sudut sel (wajik di perpotongan): tepat berulang karena berpusat di kisi
  g += `<rect x="${(cx + c / 2 - c * 0.08).toFixed(1)}" y="${(cy + c / 2 - c * 0.08).toFixed(1)}" width="${(c * 0.16).toFixed(1)}" height="${(c * 0.16).toFixed(1)}" fill="#1c6b5a" transform="rotate(45 ${(cx + c / 2).toFixed(1)} ${(cy + c / 2).toFixed(1)})"/>`
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="${S}" height="${S}" fill="#143a66"/>${g}</svg>`
fs.writeFileSync('comfy/output/arabesque.svg', svg)
await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile('public/textures/cordoba/arabesque.jpg')
console.log('arabesque ok (prosedural)')
