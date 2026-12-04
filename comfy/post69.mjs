// Pasca-olah tekstur T6.9: delighting, seamless, JPEG ke public/textures/nusantara. Usage: node comfy/post69.mjs
import sharp from 'sharp'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const picks = { teak: 6901, shingle: 6902, cloth: 6901, adobe: 6901 }
const plateau = { teak: '0.9', shingle: '0.9', cloth: '0.8', adobe: '0.9' }
for (const [name, seed] of Object.entries(picks)) {
  const src = fs.readdirSync('comfy/output').find((f) => f.startsWith(`t69-${name}-${seed}_`))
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
  const tmp = `comfy/output/t69-${name}-flat.png`
  const fin = `comfy/output/t69-${name}-seamless.png`
  await sharp(out, { raw: info }).png().toFile(tmp)
  const r = spawnSync(process.execPath, ['comfy/seamless.mjs', tmp, fin, plateau[name]], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  await sharp(fin).jpeg({ quality: 88, mozjpeg: true }).toFile(`public/textures/nusantara/${name}.jpg`)
  console.log(name, 'ok')
}

