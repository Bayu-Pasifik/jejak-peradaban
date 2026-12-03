// Pasca-olah tekstur T3.7: ratakan cahaya (delighting), buat seamless, simpan JPEG ke public/textures/baghdad.
// Usage: node comfy/post37.mjs
import sharp from 'sharp'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const picks = { brick: 3701, plaster: 3702, wood: 3701, linen: 3701, parchment: 3701 }
const tiled = new Set(['brick', 'plaster', 'wood', 'linen'])
for (const [name, seed] of Object.entries(picks)) {
  const src = fs.readdirSync('comfy/output').find((f) => f.startsWith(`t37-${name}-${seed}_`))
  const { data, info } = await sharp('comfy/output/' + src).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const blur = await sharp(data, { raw: info }).blur(60).raw().toBuffer()
  // delighting: bagi dengan versi sangat buram, kembalikan ke rata-rata kanal; kekuatan 0,7 agar warna asli tidak hilang
  const mean = [0, 0, 0]
  for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) mean[k] += data[i + k]
  for (let k = 0; k < 3; k++) mean[k] /= data.length / 3
  const out = Buffer.alloc(data.length)
  for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) {
    const flat = (data[i + k] / Math.max(8, blur[i + k])) * mean[k]
    out[i + k] = Math.max(0, Math.min(255, Math.round(data[i + k] * 0.3 + flat * 0.7)))
  }
  const tmp = `comfy/output/t37-${name}-flat.png`
  await sharp(out, { raw: info }).png().toFile(tmp)
  let finalSrc = tmp
  if (tiled.has(name)) {
    finalSrc = `comfy/output/t37-${name}-seamless.png`
    const r = spawnSync(process.execPath, ['comfy/seamless.mjs', tmp, finalSrc, '0.8'], { encoding: 'utf8' })
    if (r.status !== 0) throw new Error(r.stderr)
  }
  await sharp(finalSrc).jpeg({ quality: 88, mozjpeg: true }).toFile(`public/textures/baghdad/${name}.jpg`)
  console.log(name, 'ok', tiled.has(name) ? '(seamless)' : '(tidak berubin)')
}
