// Pasca-olah tekstur T5.6: delighting, seamless, JPEG ke public/textures/istanbul. Usage: node comfy/post56.mjs
import sharp from 'sharp'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const picks = { lead: 5602, marble: 5601, iznik: 5601, wood: 5602 }
const plateau = { lead: '0.9', marble: '0.8', iznik: '0.9', wood: '0.9' }
for (const [name, seed] of Object.entries(picks)) {
  const src = fs.readdirSync('comfy/output').find((f) => f.startsWith(`t56-${name}-${seed}_`))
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
  const tmp = `comfy/output/t56-${name}-flat.png`
  const fin = `comfy/output/t56-${name}-seamless.png`
  await sharp(out, { raw: info }).png().toFile(tmp)
  const r = spawnSync(process.execPath, ['comfy/seamless.mjs', tmp, fin, plateau[name]], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  await sharp(fin).jpeg({ quality: 88, mozjpeg: true }).toFile(`public/textures/istanbul/${name}.jpg`)
  console.log(name, 'ok')
}

