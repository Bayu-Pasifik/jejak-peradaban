// Make an image tileable by cross-blending it with a half-offset copy.
// Usage: node comfy/seamless.mjs <in.png> <out.png> [plateau=0.85]
import sharp from 'sharp'

const [input, output, plateauArg] = process.argv.slice(2)
if (!input || !output) {
  console.error('usage: node comfy/seamless.mjs <in> <out> [plateau]')
  process.exit(1)
}
const plateau = Number(plateauArg ?? 0.85)

const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h, channels: c } = info
const out = Buffer.alloc(data.length)
const smooth = (t) => t * t * (3 - 2 * t)
// 0 at the image border, 1 across the central plateau.
const weight = (i, n) => {
  const d = Math.min(i, n - 1 - i) / (n / 2)
  const t = Math.min(1, d / (1 - plateau))
  return smooth(t)
}
const wx = Float32Array.from({ length: w }, (_, x) => weight(x, w))
const wy = Float32Array.from({ length: h }, (_, y) => weight(y, h))

for (let y = 0; y < h; y++) {
  const oy = (y + (h >> 1)) % h
  for (let x = 0; x < w; x++) {
    const ox = (x + (w >> 1)) % w
    const m = wx[x] * wy[y]
    const a = (y * w + x) * c
    const b = (oy * w + ox) * c
    for (let k = 0; k < c; k++) out[a + k] = Math.round(data[a + k] * m + data[b + k] * (1 - m))
  }
}
await sharp(out, { raw: { width: w, height: h, channels: c } }).png().toFile(output)
console.log(output, `${w}x${h}`)
