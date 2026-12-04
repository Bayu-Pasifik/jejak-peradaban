import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, LatheGeometry, Vector2 } from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fbm } from './surroundData'
import type { Kind } from './surroundData'

/**
 * Geometri benda sebar berdetail tinggi (poligon rapat, normal mulus, warna vertex): batu bergerigi, pohon berbatang dan bertajuk gumpalan,
 * kurma berpelepah melengkung, rumah berpintu dan berjendela, menara dan kubah hasil bubut. Dimodelkan dalam meter, dasar di y = 0.
 * Warna putih pada bagian yang ditinted per instance; warna lain tetap. Anggaran: sekitar 0,3 sampai 2,5 ribu segitiga tiap bentuk.
 */
type G = BufferGeometry
const W = '#ffffff'

/** Warna vertex rata, normal dihitung bila belum ada, tanpa UV, tidak berindeks (siap digabung). */
function paint(g: G, color: string, shade?: { lo: number; y0: number; y1: number }): G {
  g.deleteAttribute('uv')
  if (!g.attributes.normal) g.computeVertexNormals()
  const n = g.index ? g.toNonIndexed() : g
  const c = new Color(color)
  const pos = n.attributes.position
  const arr = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const k = shade ? shade.lo + (1 - shade.lo) * Math.min(1, Math.max(0, (pos.getY(i) - shade.y0) / (shade.y1 - shade.y0))) : 1
    arr[i * 3] = c.r * k
    arr[i * 3 + 1] = c.g * k
    arr[i * 3 + 2] = c.b * k
  }
  n.setAttribute('color', new Float32BufferAttribute(arr, 3))
  return n
}

/** Gumpalan bernoda: ikosahedron yang disesaki, digeser derau, dilicinkan normalnya. */
function blob(r: number, detail: number, seed: number, amp = 0.35, sx = 1, sy = 1, sz = 1): G {
  const g0 = new IcosahedronGeometry(r, detail)
  g0.deleteAttribute('uv')
  g0.deleteAttribute('normal')
  const p = g0.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const f = 1 + (fbm(x * 1.1 + seed, z * 1.1 + y * 0.9 + seed * 1.7, 3) - 0.5) * amp * 2 + (fbm(x * 3.3 + seed, y * 3.3 - z * 2.9, 2) - 0.5) * amp * 0.6
    p.setXYZ(i, x * f * sx, y * f * sy, z * f * sz)
  }
  const g = mergeVertices(g0, 1e-4)
  g.computeVertexNormals()
  return g
}

const lathe = (pts: [number, number][], seg: number) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg)
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new BoxGeometry(w, h, d).translate(x, y, z)

function treeTrunk(h: number, r0: number): G {
  return lathe([[r0 * 1.7, 0], [r0 * 1.25, h * 0.08], [r0, h * 0.3], [r0 * 0.8, h * 0.7], [r0 * 0.6, h]], 10)
}

function branch(x: number, y: number, z: number, len: number, r: number, tilt: number, spin: number): G {
  return new CylinderGeometry(r * 0.6, r, len, 6).translate(0, len / 2, 0).rotateZ(tilt).rotateY(spin).translate(x, y, z)
}

/** Pelepah kurma: pita melengkung ke bawah dengan lebar meruncing dan lipatan tengah, dua sisi. */
function frond(len: number, wid: number, droop: number, segs = 9): G {
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const x = t * len
    const y = Math.sin(t * 1.2) * len * 0.22 - droop * t * t * len * 0.55
    const w = wid * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) * (1 - t * 0.55)
    const fold = w * 0.35
    pos.push(x, y + fold, -w, x, y, 0, x, y + fold, w)
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 3
    const b = a + 3
    idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2)
    idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export function buildKind(kind: Kind): G {
  switch (kind) {
    case 'rock': {
      // batu bergerigi: gumpalan padat yang digepengkan, ditambah dua batu kecil di kaki
      return mergeGeometries([
        paint(blob(1, 3, 4, 0.34, 1.6, 0.85, 1.2).translate(0, 0.45, 0), W, { lo: 0.55, y0: -0.2, y1: 1.2 }),
        paint(blob(0.45, 2, 9, 0.3, 1.2, 0.8, 1).translate(1.5, 0.2, 0.5), W, { lo: 0.6, y0: 0, y1: 0.6 }),
        paint(blob(0.3, 2, 13, 0.3).translate(-1.2, 0.14, -0.9), W, { lo: 0.6, y0: 0, y1: 0.4 }),
      ])
    }
    case 'tree': {
      const parts: G[] = [paint(treeTrunk(2.8, 0.2), '#5e4630', { lo: 0.55, y0: 0, y1: 2.8 })]
      for (let k = 0; k < 4; k++) parts.push(paint(branch(0, 1.9 + k * 0.15, 0, 1.6, 0.07, 0.65 + k * 0.05, (k / 4) * Math.PI * 2 + 0.5), '#5e4630'))
      const crown: [number, number, number, number][] = [[0, 3.9, 0, 1.9], [1.3, 3.5, 0.4, 1.35], [-1.2, 3.7, -0.5, 1.4], [0.3, 4.7, -0.9, 1.25], [-0.2, 3.4, 1.3, 1.2]]
      crown.forEach(([x, y, z, r], i) => parts.push(paint(blob(r, 2, i * 5 + 1, 0.3, 1, 0.82, 1).translate(x, y, z), W, { lo: 0.5, y0: 2, y1: 5.8 })))
      return mergeGeometries(parts)
    }
    case 'cypress': {
      const parts: G[] = [paint(treeTrunk(1.4, 0.16), '#5e4630')]
      for (let k = 0; k < 7; k++) {
        const t = k / 6
        parts.push(paint(blob(1.15 - t * 0.7, 2, k * 3 + 2, 0.18, 1, 1.35, 1).translate(0, 1.7 + t * 4.4, 0), W, { lo: 0.5, y0: 1, y1: 8.2 }))
      }
      return mergeGeometries(parts)
    }
    case 'palm': {
      const parts: G[] = []
      const H = 9
      const SEG = 14
      const bend = 1.1
      const rings: [number, number][] = []
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG
        rings.push([0.4 - t * 0.17 + (i % 2 === 0 ? 0.03 : 0), t * H])
      }
      const trunk = lathe(rings, 9)
      const tp = trunk.attributes.position
      for (let i = 0; i < tp.count; i++) {
        const t = tp.getY(i) / H
        tp.setX(i, tp.getX(i) + bend * t * t)
      }
      trunk.computeVertexNormals()
      parts.push(paint(trunk, '#8a6a48', { lo: 0.6, y0: 0, y1: H }))
      for (let k = 0; k < 11; k++) {
        const f = frond(4.6 + (k % 3) * 0.5, 0.75, 0.9 + (k % 4) * 0.25)
        parts.push(paint(f.rotateY((k / 11) * Math.PI * 2).translate(bend, H, 0), '#ffffff', { lo: 0.55, y0: H - 2.5, y1: H + 1.2 }))
      }
      // tandan buah
      parts.push(paint(blob(0.35, 2, 3, 0.25).translate(bend + 0.15, H - 0.45, 0.2), '#6a4a2a'))
      return mergeGeometries(parts)
    }
    case 'house': {
      const dark = '#2a2018'
      const parts: G[] = [
        paint(box(7, 4.2, 6, 0, 2.1, 0), W, { lo: 0.78, y0: 0, y1: 4.2 }),
        paint(box(7.5, 0.35, 6.5, 0, 4.4, 0), '#8f7e66'),
        paint(box(7.5, 0.45, 0.3, 0, 4.7, 3.1), '#8f7e66'),
        paint(box(7.5, 0.45, 0.3, 0, 4.7, -3.1), '#8f7e66'),
        paint(box(0.3, 0.45, 6.5, 3.6, 4.7, 0), '#8f7e66'),
        paint(box(0.3, 0.45, 6.5, -3.6, 4.7, 0), '#8f7e66'),
        paint(box(1.3, 2.3, 0.35, -1.6, 1.15, 3.0), dark),
        paint(box(1.0, 1.0, 0.3, 1.5, 2.6, 3.0), dark),
        paint(box(1.0, 1.0, 0.3, -2.6, 2.7, 3.0), dark),
        paint(box(0.3, 1.0, 1.0, 3.55, 2.6, 0.5), dark),
        paint(box(0.3, 1.0, 1.0, -3.55, 2.6, -0.8), dark),
        paint(box(0.9, 1.1, 0.9, 2.2, 5.05, -1.4), W),
        paint(box(0.7, 0.18, 0.7, 2.2, 5.7, -1.4), '#6a5a48'),
        paint(box(2.4, 0.25, 1.0, -1.6, 0.12, 3.8), '#9a8a74'),
      ]
      return mergeGeometries(parts)
    }
    case 'domehouse': {
      const dark = '#2a2018'
      const parts: G[] = [
        paint(box(9, 5.5, 9, 0, 2.75, 0), W, { lo: 0.78, y0: 0, y1: 5.5 }),
        paint(box(9.6, 0.4, 9.6, 0, 5.7, 0), '#8f7e66'),
        paint(lathe([[3.6, 5.9], [3.6, 7.4], [3.25, 7.6], [3.1, 7.8]], 20), W),
        paint(lathe(Array.from({ length: 11 }, (_, i): [number, number] => { const a = (i / 10) * (Math.PI / 2); return [3.1 * Math.cos(a), 7.8 + 3.3 * Math.sin(a)] }), 24), '#8fa5a0', { lo: 0.7, y0: 7.8, y1: 11.1 }),
        paint(new CylinderGeometry(0.06, 0.06, 1.4, 5).translate(0, 11.8, 0), '#c9a050'),
        paint(blob(0.22, 1, 2, 0.1).translate(0, 11.1, 0), '#c9a050'),
        paint(box(1.6, 3.2, 0.3, 0, 1.6, 4.55), dark),
      ]
      for (let k = 0; k < 4; k++) parts.push(paint(box(0.8, 1.4, 0.3, -3.2 + k * 2.1, 3.6, 4.55), dark))
      return mergeGeometries(parts)
    }
    case 'minaret': {
      const prof: [number, number][] = [[1.5, 0], [1.4, 0.6], [1.15, 0.9], [1.05, 5], [1.0, 11.4], [1.7, 11.5], [1.8, 12.1], [1.45, 12.2], [1.15, 12.3], [0.9, 12.9], [0.85, 15.5], [1.15, 15.6], [1.2, 15.9], [0.95, 16]]
      return mergeGeometries([
        paint(lathe(prof, 14), W, { lo: 0.78, y0: 0, y1: 16 }),
        paint(lathe([[0.95, 16], [0.7, 17.6], [0.4, 19.2], [0.12, 20.4], [0.0, 20.8]], 14), '#7f9a94', { lo: 0.7, y0: 16, y1: 20.8 }),
        paint(new CylinderGeometry(0.04, 0.04, 1.1, 5).translate(0, 21.2, 0), '#c9a050'),
        paint(box(0.35, 1.0, 0.1, 0, 7, 1.04), '#2a2018'),
        paint(box(0.35, 1.0, 0.1, 0, 9.4, 0.98), '#2a2018'),
      ])
    }
    case 'tent': {
      return mergeGeometries([
        paint(lathe([[3.3, 0], [3.1, 0.35], [2.2, 2.1], [1.0, 3.3], [0.2, 3.9], [0, 4.1]], 14), W, { lo: 0.7, y0: 0, y1: 4.1 }),
        paint(box(1.1, 2.2, 0.15, 0, 1.1, 3.05).rotateX(-0.1), '#2a2018'),
        paint(new CylinderGeometry(0.05, 0.05, 1.1, 5).translate(0, 4.4, 0), '#6a5238'),
      ])
    }
    case 'tower': {
      const dark = '#38424e'
      const parts: G[] = [
        paint(box(9, 1.2, 9, 0, 0.6, 0), '#8e96a2'),
        paint(box(7, 20, 7, 0, 11.2, 0), W, { lo: 0.8, y0: 0, y1: 20 }),
        paint(box(5.8, 1.2, 5.8, 0, 21.8, 0), '#8e96a2'),
        paint(box(1.6, 2.2, 1.6, 1, 23.5, 0.8), '#8e96a2'),
        paint(new CylinderGeometry(0.06, 0.06, 3, 5).translate(-1.4, 24.5, -1.2), '#6a727c'),
      ]
      for (let f = 0; f < 6; f++) for (let c = 0; c < 4; c++) {
        const y = 3 + f * 3
        const x = -2.4 + c * 1.6
        parts.push(paint(box(1.0, 1.7, 0.12, x, y, 3.53), dark), paint(box(1.0, 1.7, 0.12, x, y, -3.53), dark))
        parts.push(paint(box(0.12, 1.7, 1.0, 3.53, y, x), dark), paint(box(0.12, 1.7, 1.0, -3.53, y, x), dark))
      }
      return mergeGeometries(parts)
    }
  }
}
