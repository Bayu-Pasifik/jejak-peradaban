import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, Object3D } from 'three'
import { useJejak } from '../store/useJejak'
import type { Quality } from '../lib/motion'
import { track } from './resources'
import { groundMaterial } from './groundMat'
import { buildKind } from './sceneryGeo'
import { SURROUNDINGS, fbm, heightAt, startOf, type Scatter, type Surround } from './surroundData'

const DENSITY: Record<Quality, number> = { ultra: 1, high: 0.8, medium: 0.5, low: 0.25 }
const SEG: Record<Quality, [number, number]> = { ultra: [420, 150], high: [300, 100], medium: [180, 60], low: [96, 32] }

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
    const r0 = startOf(s)
    const r = r0 + (s.outer - r0) * Math.pow(i / RS, 1.5)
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
    const terrainMat = groundMaterial('#ffffff', true)
    const objMat = track(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide }))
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
