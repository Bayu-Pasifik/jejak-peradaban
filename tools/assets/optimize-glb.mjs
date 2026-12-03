// Kompres GLB dengan glTF Transform: meshopt, draco, dan tekstur KTX2 (Basis, tanpa toktx).
// Usage: node tools/assets/optimize-glb.mjs <masuk.glb> <keluar.glb> --geo=meshopt|draco|none [--ktx2=etc1s|uastc|none]
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import draco3d from 'draco3dgltf'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, draco, meshopt, prune, weld } from '@gltf-transform/functions'
import { ktx2 } from 'ktx2-encoder/gltf-transform'

const [src, out, ...flags] = process.argv.slice(2)
if (!src || !out) throw new Error('Usage: optimize-glb.mjs <masuk> <keluar> --geo=... --ktx2=...')
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, '').split('=')))
const geo = opt.geo ?? 'meshopt'
const tex = opt.ktx2 ?? 'etc1s'

await MeshoptEncoder.ready
await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
  'draco3d.encoder': await draco3d.createEncoderModule(),
  'draco3d.decoder': await draco3d.createDecoderModule(),
})
const doc = await io.read(src)
await doc.transform(dedup(), weld(), prune())

if (tex !== 'none') {
  const imageDecoder = async (buffer) => {
    const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    return { data: new Uint8Array(data), width: info.width, height: info.height }
  }
  await doc.transform(ktx2({ isUASTC: tex === 'uastc', generateMipmap: true, enableDebug: false, imageDecoder }))
}
if (geo === 'meshopt') await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
if (geo === 'draco') await doc.transform(draco())

fs.mkdirSync(path.dirname(out), { recursive: true })
await io.write(out, doc)
console.log(`${out}: ${(fs.statSync(out).size / 1024).toFixed(0)} KB (geo=${geo}, tekstur=${tex})`)
