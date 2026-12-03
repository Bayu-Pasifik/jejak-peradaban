// Uji beban T1.5: satu landmark ~1,5 juta segitiga, diukur pada tiga tier (DPR dan LOD berbeda).
// Pakai: /dev/load-test.html, lalu window.__load.run('high') dan baca window.__load.results.
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry } from 'three'
import { DPR, TRIANGLE_BUDGET, type Quality } from '../src/lib/motion'
import { LodModel } from '../src/world/LodModel'
import { useJejak } from '../src/store/useJejak'

/** Simpul torus dengan jumlah segitiga yang dipilih (2 × tubular × radial). */
function knot(tubular: number, radial: number): BufferGeometry {
  const P = 2, Q = 3, R = 2, T = 0.6
  const nv = (tubular + 1) * (radial + 1)
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3)
  const pt = (u: number) => [(R + Math.cos(u * Q)) * Math.cos(u * P), (R + Math.cos(u * Q)) * Math.sin(u * P), -Math.sin(u * Q)]
  let k = 0
  for (let i = 0; i <= tubular; i++) {
    const u = (i / tubular) * Math.PI * 2
    const p = pt(u), p2 = pt(u + 0.01)
    const tx = p2[0] - p[0], ty = p2[1] - p[1], tz = p2[2] - p[2]
    const tl = Math.hypot(tx, ty, tz)
    const t = [tx / tl, ty / tl, tz / tl]
    const a = [p2[0] + p[0], p2[1] + p[1], p2[2] + p[2]]
    let n = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]]
    const nl = Math.hypot(n[0], n[1], n[2]); n = n.map((v) => v / nl)
    const b = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]]
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2
      const cx = -Math.cos(v), cy = Math.sin(v)
      const nx = cx * n[0] + cy * b[0], ny = cx * n[1] + cy * b[1], nz = cx * n[2] + cy * b[2]
      pos.set([p[0] + T * nx, p[1] + T * ny, p[2] + T * nz], k * 3)
      nor.set([nx, ny, nz], k * 3)
      k++
    }
  }
  const idx = new Uint32Array(tubular * radial * 6)
  let m = 0
  for (let i = 0; i < tubular; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, c = (i + 1) * (radial + 1) + j
      idx.set([a, c, a + 1, c, c + 1, a + 1], m)
      m += 6
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('normal', new BufferAttribute(nor, 3))
  g.setIndex(new BufferAttribute(idx, 1))
  return g
}

// LOD0 1,5 juta; LOD1 ~375 rb; LOD2 ~94 rb; LOD3 ~23 rb
const SIZES: Array<[number, number]> = [[1500, 500], [750, 250], [375, 125], [190, 62]]
function Level({ i }: { i: number }) {
  const g = useMemo(() => knot(SIZES[i][0], SIZES[i][1]), [i])
  return (
    <mesh geometry={g}>
      <meshStandardMaterial color="#c9744c" roughness={0.6} metalness={0.1} />
    </mesh>
  )
}
const levels = SIZES.map((_, i) => () => <Level i={i} />)

const dev = {
  tier: 'high' as Quality,
  dist: 9,
  frames: 0,
  tris: 0,
  level: 0,
  results: [] as unknown[],
  render: null as null | (() => void),
  sync: null as null | (() => void),
  setTier(q: Quality) { useJejak.getState().setQuality(q); dev.tier = q },
  async run(q: Quality, ms = 4000) {
    dev.setTier(q)
    await new Promise((r) => setTimeout(r, 1500)) // biarkan tier dan LOD menetap
    const f0 = dev.frames, t0 = performance.now()
    await new Promise((r) => setTimeout(r, ms))
    const dt = (performance.now() - t0) / 1000
    const fps = +((dev.frames - f0) / dt).toFixed(1) // dibatasi vsync peramban
    // Throughput GPU: render N frame berturut-turut lalu paksa GPU selesai (readPixels), tanpa vsync.
    const n = 90
    dev.render!(); dev.sync!() // pemanasan
    const b0 = performance.now()
    for (let i = 0; i < n; i++) dev.render!()
    dev.sync!()
    const msPerFrame = +((performance.now() - b0) / n).toFixed(2)
    const row = { tier: q, dpr: DPR[q], level: dev.level, trisPerFrame: dev.tris, budget: TRIANGLE_BUDGET[q], fps, msPerFrame, maxFps: Math.round(1000 / msPerFrame) }
    dev.results.push(row)
    return row
  },
}
;(window as unknown as { __load: unknown }).__load = dev

function Rig() {
  const { gl, scene, camera } = useThree()
  dev.render = () => gl.render(scene, camera)
  dev.sync = () => {
    const ctx = gl.getContext()
    ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, new Uint8Array(4))
  }
  useFrame(({ camera }) => {
    camera.position.set(0, 0, dev.dist)
    camera.lookAt(0, 0, 0)
    dev.tris = gl.info.render.triangles
    dev.frames++
    const hud = document.getElementById('hud')
    if (hud) hud.textContent = `tier ${dev.tier} | dpr ${gl.getPixelRatio().toFixed(2)} | LOD ${dev.level} | segitiga ${dev.tris.toLocaleString('id-ID')}`
  })
  return null
}

function App() {
  const q = useJejak((s) => s.quality)
  return (
    <Canvas dpr={DPR[q]} camera={{ fov: 45, near: 0.1, far: 500 }} gl={{ antialias: q !== 'low' }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <Rig />
      <LodModel levels={levels} triangles={[1_500_000, 375_000, 93_750, 23_560]} radius={3} onLevel={(l) => (dev.level = l)} />
    </Canvas>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
