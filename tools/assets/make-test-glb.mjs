// Bangun GLB uji prosedural (simpul torus, ~180k segitiga, tekstur 2048) ke assets-build/test-raw.glb.
// Usage: node tools/assets/make-test-glb.mjs [tubular=600] [radial=150]
import fs from 'node:fs'
import sharp from 'sharp'
import { Document, NodeIO } from '@gltf-transform/core'

const tubular = Number(process.argv[2] ?? 600)
const radial = Number(process.argv[3] ?? 150)
const P = 2, Q = 3, R = 2, T = 0.6

const pt = (u) => {
  const r = R + Math.cos(u * Q)
  return [r * Math.cos(u * P), r * Math.sin(u * P), -Math.sin(u * Q)]
}

const nv = (tubular + 1) * (radial + 1)
const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
let k = 0
for (let i = 0; i <= tubular; i++) {
  const u = (i / tubular) * Math.PI * 2
  const p = pt(u), p2 = pt(u + 0.01)
  const Tn = norm(sub(p2, p))
  const N = norm(cross(Tn, [p2[0] + p[0], p2[1] + p[1], p2[2] + p[2]]))
  const B = norm(cross(Tn, N))
  for (let j = 0; j <= radial; j++) {
    const v = (j / radial) * Math.PI * 2
    const cx = -Math.cos(v), cy = Math.sin(v)
    pos.set([p[0] + T * (cx * N[0] + cy * B[0]), p[1] + T * (cx * N[1] + cy * B[1]), p[2] + T * (cx * N[2] + cy * B[2])], k * 3)
    const n = norm([cx * N[0] + cy * B[0], cx * N[1] + cy * B[1], cx * N[2] + cy * B[2]])
    nor.set(n, k * 3)
    uv.set([(i / tubular) * 6, j / radial], k * 2)
    k++
  }
}
const idx = new Uint32Array(tubular * radial * 6)
let m = 0
for (let i = 0; i < tubular; i++)
  for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j
    idx.set([a, b, a + 1, b, b + 1, a + 1], m)
    m += 6
  }

// Tekstur 2048: pola bata + gradasi + derau halus (kompresi PNG tetap wajar)
const S = 2048
const px = Buffer.alloc(S * S * 3)
for (let y = 0; y < S; y++)
  for (let x = 0; x < S; x++) {
    const row = Math.floor(y / 64), off = row % 2 ? 64 : 0
    const mortar = y % 64 < 4 || (x + off) % 128 < 4
    const n = ((x * 73856093) ^ (y * 19349663)) & 31
    const base = mortar ? 170 : 150 + (row * 7) % 40
    const o = (y * S + x) * 3
    px[o] = Math.min(255, base + n / 2 + 40)
    px[o + 1] = Math.min(255, base * 0.62 + n / 2)
    px[o + 2] = Math.min(255, base * 0.42 + n / 2)
  }
const png = await sharp(px, { raw: { width: S, height: S, channels: 3 } }).png({ compressionLevel: 9 }).toBuffer()

const doc = new Document()
const buf = doc.createBuffer()
const tex = doc.createTexture('bata').setImage(png).setMimeType('image/png')
const mat = doc.createMaterial('bata').setBaseColorTexture(tex).setRoughnessFactor(0.8).setMetallicFactor(0)
const prim = doc
  .createPrimitive()
  .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pos).setBuffer(buf))
  .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(nor).setBuffer(buf))
  .setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(uv).setBuffer(buf))
  .setIndices(doc.createAccessor().setType('SCALAR').setArray(idx).setBuffer(buf))
  .setMaterial(mat)
const mesh = doc.createMesh('simpul').addPrimitive(prim)
doc.createScene('s').addChild(doc.createNode('simpul').setMesh(mesh))

fs.mkdirSync('assets-build', { recursive: true })
await new NodeIO().write('assets-build/test-raw.glb', doc)
console.log(`segitiga ${idx.length / 3}, titik ${nv}, ${(fs.statSync('assets-build/test-raw.glb').size / 1024 / 1024).toFixed(2)} MB`)
