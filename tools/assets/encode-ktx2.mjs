// Enkode gambar (JPEG/PNG) ke KTX2 (Basis) tanpa toktx. Usage: node tools/assets/encode-ktx2.mjs <masuk> <keluar.ktx2> [--uastc]
import fs from 'node:fs'
import sharp from 'sharp'
import { encodeToKTX2 } from 'ktx2-encoder'

const [src, out, ...flags] = process.argv.slice(2)
if (!src || !out) throw new Error('Usage: encode-ktx2.mjs <masuk> <keluar.ktx2> [--uastc]')
const imageDecoder = async (buffer) => {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data: new Uint8Array(data), width: info.width, height: info.height }
}
const data = await encodeToKTX2(new Uint8Array(fs.readFileSync(src)), { isUASTC: flags.includes('--uastc'), generateMipmap: true, enableDebug: false, imageDecoder })
fs.writeFileSync(out, data)
console.log(out, (data.length / 1024).toFixed(0) + ' KB')
