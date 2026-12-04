import { useEffect, useMemo } from 'react'
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DynamicDrawUsage, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, SphereGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useJejak } from '../store/useJejak'
import type { Quality } from '../lib/motion'
import { track } from './resources'
import { SURROUNDINGS, fbm, heightAt, type Kind, type Scatter, type Surround } from './surroundData'

const DENSITY: Record<Quality, number> = { ultra: 1, high: 0.8, medium: 0.5, low: 0.25 }
const SEG: Record<Quality, [number, number]> = { ultra: [160, 44], high: [128, 36], medium: [96, 28], low: [64, 20] }

function mulberry(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const tmp = new Color()
const lerp3 = (out: Color, a: Color, b: Color, k: number) => out.copy(a).lerp(b, Math.min(1, Math.max(0, k)))
const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Cincin medan polar: tanpa kolom ganda di ujung putaran sehingga normal mulus. */
function buildTerrain(s: Surround, quality: Quality) {
  const [AS, RS] = SEG[quality]
  const pos = new Float32Array((RS + 1) * AS * 3)
  const col = new Float32Array((RS + 1) * AS * 3)
  const base = new Color(s.colors[0])
  const rock = new Color(s.colors[1])
  const high = new Color(s.colors[2])
  for (let i = 0; i <= RS; i++) {
    const r = s.inner + (s.outer - s.inner) * Math.pow(i / RS, 1.35)
    for (let j = 0; j < AS; j++) {
      const a = (j / AS) * Math.PI * 2
      const x = s.center[0] + Math.cos(a) * r
      const z = s.center[1] + Math.sin(a) * r
      const h = heightAt(s, x, z)
      const k = (i * AS + j) * 3
      pos[k] = x
      pos[k + 1] = h - 0.01
      pos[k + 2] = z
      const rel = h / s.height
      const v = 0.88 + 0.24 * fbm(x * 0.09, z * 0.09, 3)
      lerp3(tmp, base, rock, ss(0.04, 0.4, rel))
      if (rel > 0.55) lerp3(tmp, tmp, high, ss(0.55, 0.95, rel + (fbm(x * 0.05 + 9, z * 0.05, 3) - 0.5) * 0.3))
      col[k] = tmp.r * v
      col[k + 1] = tmp.g * v
      col[k + 2] = tmp.b * v
    }
  }
  const idx: number[] = []
  for (let i = 0; i < RS; i++) {
    for (let j = 0; j < AS; j++) {
      const a = i * AS + j
      const b = i * AS + ((j + 1) % AS)
      const c = (i + 1) * AS + j
      const d = (i + 1) * AS + ((j + 1) % AS)
      idx.push(a, b, c, b, d, c)
    }
  }
  const g = track(new BufferGeometry())
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('color', new BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// --- benda sebar: dimodelkan dalam meter, titik dasar di y = 0 ---
function painted(g: BufferGeometry, color: string) {
  const n = g.toNonIndexed()
  g.dispose()
  const c = new Color(color)
  const arr = new Float32Array(n.attributes.position.count * 3)
  for (let i = 0; i < arr.length; i += 3) {
    arr[i] = c.r
    arr[i + 1] = c.g
    arr[i + 2] = c.b
  }
  n.setAttribute('color', new Float32BufferAttribute(arr, 3))
  n.deleteAttribute('uv')
  return n
}
const at = (g: BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z)

function buildKind(kind: Kind): BufferGeometry {
  const W = '#ffffff'
  switch (kind) {
    case 'rock':
      return painted(new IcosahedronGeometry(1, 0).scale(1.6, 0.8, 1.2).translate(0, 0.35, 0), W)
    case 'cypress':
      return mergeGeometries([painted(at(new CylinderGeometry(0.15, 0.2, 1.2, 5), 0, 0.6, 0), '#6b5238'), painted(at(new ConeGeometry(1.1, 7, 6), 0, 4.6, 0), W)])
    case 'tree':
      return mergeGeometries([painted(at(new CylinderGeometry(0.18, 0.28, 2.6, 5), 0, 1.3, 0), '#6b5238'), painted(at(new IcosahedronGeometry(2.1, 1).scale(1, 0.85, 1), 0, 3.9, 0), W)])
    case 'palm': {
      const parts: BufferGeometry[] = [painted(at(new CylinderGeometry(0.22, 0.4, 9, 5), 0, 4.5, 0), '#8a6a48')]
      for (let k = 0; k < 7; k++) {
        const f = new ConeGeometry(0.45, 4.4, 4).rotateZ(Math.PI / 2 + 0.5).translate(2.1, 9.2, 0).rotateY((k / 7) * Math.PI * 2)
        parts.push(painted(f, W))
      }
      return mergeGeometries(parts)
    }
    case 'house':
      return mergeGeometries([painted(at(new BoxGeometry(7, 4.2, 6), 0, 2.1, 0), W), painted(at(new BoxGeometry(7.4, 0.4, 6.4), 0, 4.4, 0), '#8f7e66')])
    case 'domehouse':
      return mergeGeometries([painted(at(new BoxGeometry(9, 5.5, 9), 0, 2.75, 0), W), painted(at(new SphereGeometry(4.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, 5.5, 0), '#8fa5a0')])
    case 'minaret':
      return mergeGeometries([painted(at(new CylinderGeometry(0.9, 1.2, 16, 8), 0, 8, 0), W), painted(at(new CylinderGeometry(1.6, 1.6, 0.5, 8), 0, 13, 0), W), painted(at(new ConeGeometry(1.0, 3.5, 8), 0, 17.8, 0), '#7f9a94')])
    case 'tent':
      return painted(at(new ConeGeometry(3.2, 3.8, 7), 0, 1.9, 0), W)
    case 'tower':
      return mergeGeometries([painted(at(new BoxGeometry(9, 1, 9), 0, 0.5, 0), W), painted(at(new BoxGeometry(7, 20, 7), 0, 10.5, 0), W)])
  }
}

function placeScatter(s: Surround, sc: Scatter, density: number, seed: number) {
  const rnd = mulberry(seed)
  const count = Math.max(1, Math.round(sc.count * density))
  const centers: [number, number][] = []
  if (sc.clusters) {
    for (let i = 0; i < sc.clusters.n; i++) {
      const a = rnd() * Math.PI * 2
      const r = sc.rMin + (sc.rMax - sc.rMin) * (0.15 + 0.7 * rnd())
      centers.push([s.center[0] + Math.cos(a) * r, s.center[1] + Math.sin(a) * r])
    }
  }
  const out: { x: number; y: number; z: number; ry: number; sc: number; col: Color }[] = []
  const palette = sc.colors.map((c) => new Color(c))
  let guard = 0
  while (out.length < count && guard++ < count * 30) {
    let x: number
    let z: number
    if (centers.length) {
      const c = centers[Math.floor(rnd() * centers.length)]
      const a = rnd() * Math.PI * 2
      const d = Math.sqrt(rnd()) * sc.clusters!.spread
      x = c[0] + Math.cos(a) * d
      z = c[1] + Math.sin(a) * d
    } else {
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(sc.rMin * sc.rMin + rnd() * (sc.rMax * sc.rMax - sc.rMin * sc.rMin))
      x = s.center[0] + Math.cos(a) * r
      z = s.center[1] + Math.sin(a) * r
    }
    const r = Math.hypot(x - s.center[0], z - s.center[1])
    if (r < sc.rMin || r > sc.rMax || sc.avoid?.(x, z)) continue
    const col = palette[Math.floor(rnd() * palette.length)].clone().multiplyScalar(0.85 + rnd() * 0.3)
    out.push({ x, y: heightAt(s, x, z) - 0.02, z, ry: rnd() * Math.PI * 2, sc: (0.7 + rnd() * 0.7) * (sc.size ?? 1) / s.mpu, col })
  }
  return out
}

export function Surroundings({ id }: { id: number }) {
  const cfg = SURROUNDINGS[id]
  const quality = useJejak((s) => s.quality)
  const parts = useMemo(() => {
    if (!cfg) return null
    const terrain = buildTerrain(cfg, quality)
    const terrainMat = track(new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }))
    const objMat = track(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }))
    const dens = DENSITY[quality]
    const dummy = new Object3D()
    const meshes = cfg.scatter.map((sc, i) => {
      const geo = track(buildKind(sc.kind))
      const items = placeScatter(cfg, sc, dens, id * 131 + i * 17 + 5)
      const m = new InstancedMesh(geo, objMat, items.length)
      m.instanceMatrix.setUsage(DynamicDrawUsage)
      items.forEach((it, k) => {
        dummy.position.set(it.x, it.y, it.z)
        dummy.rotation.set(0, it.ry, 0)
        dummy.scale.setScalar(it.sc)
        dummy.updateMatrix()
        m.setMatrixAt(k, dummy.matrix)
        m.setColorAt(k, it.col)
      })
      m.instanceMatrix.needsUpdate = true
      m.frustumCulled = false
      return m
    })
    return { terrain, terrainMat, objMat, meshes }
  }, [cfg, quality, id])
  useEffect(
    () => () => {
      if (!parts) return
      parts.terrain.dispose()
      parts.terrainMat.dispose()
      parts.objMat.dispose()
      parts.meshes.forEach((m) => { m.geometry.dispose(); m.dispose() })
    },
    [parts],
  )
  if (!parts) return null
  return (
    <group>
      <mesh geometry={parts.terrain} material={parts.terrainMat} receiveShadow={false} frustumCulled={false} />
      {parts.meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </group>
  )
}
