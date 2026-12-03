import { createRoot } from 'react-dom/client'
import { Canvas, useFrame } from '@react-three/fiber'
import { LodModel } from '../src/world/LodModel'
import { LOD_DISTANCES, LOD_MIN_LEVEL, budgetLevel, pickLod } from '../src/world/lod'
import { classifyGpu } from '../src/lib/gpu'
import { useJejak } from '../src/store/useJejak'

// --- uji murni histeresis ---
const T = [5, 11, 24]
const unit: Record<string, boolean> = {}
unit['dekat -> LOD0'] = pickLod(2, T, 0) === 0
unit['jauh -> LOD3'] = pickLod(100, T, 0) === 3
unit['tepat di ambang tidak berpindah (turun)'] = pickLod(5.2, T, 0) === 0 // < 5*(1.12)
unit['lewat pita -> LOD1'] = pickLod(5.7, T, 0) === 1
unit['di pita naik tidak berpindah'] = pickLod(4.8, T, 1) === 1 // > 5*(0.88)
unit['di bawah pita -> LOD0'] = pickLod(4.3, T, 1) === 0
unit['lompat beberapa tingkat'] = pickLod(30, T, 0) === 3
unit['minLevel dihormati'] = pickLod(0.5, T, 0, 0.12, 1) === 1
// tidak berkedip: sapuan jarak berayun kecil di sekitar ambang tidak mengganti tingkat lebih dari sekali
let lv = 0, flips = 0
for (let i = 0; i < 400; i++) {
  const d = 5 + Math.sin(i / 3) * 0.3 // ayunan ±0,3 di sekitar ambang 5 (di dalam pita ±0,6)
  const n = pickLod(d, T, lv)
  if (n !== lv) flips++
  lv = n
}
unit['tidak berkedip di sekitar ambang'] = flips === 0
// anggaran
const TR = [1_500_000, 375_000, 93_750, 23_560]
unit['anggaran besar -> LOD0'] = budgetLevel(TR, 2_000_000) === 0
unit['anggaran sedang -> LOD1'] = budgetLevel(TR, 720_000) === 1
unit['anggaran kecil -> LOD2'] = budgetLevel(TR, 240_000) === 2
unit['anggaran sangat kecil -> terkasar'] = budgetLevel(TR, 100) === 3
// klasifikasi GPU
const G = (r: string, m = false) => classifyGpu(r, m)
unit['RTX 5070 -> ultra'] = G('ANGLE (NVIDIA, NVIDIA GeForce RTX 5070 Direct3D11)') === 'ultra'
unit['RTX 3060 -> ultra'] = G('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)') === 'ultra'
unit['GTX 1660 -> high'] = G('NVIDIA GeForce GTX 1660 Ti') === 'high'
unit['Intel UHD -> low'] = G('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)') === 'low'
unit['Intel Iris Xe -> medium'] = G('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)') === 'medium'
unit['SwiftShader -> low'] = G('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))') === 'low'
unit['Adreno 740 -> medium'] = G('Adreno (TM) 740') === 'medium'
unit['Mali-G52 -> low'] = G('Mali-G52 MC2') === 'low'
unit['Apple M2 Pro -> ultra'] = G('Apple M2 Pro') === 'ultra'
unit['tak dikenal -> medium'] = G('Foo Graphics 9000') === 'medium'
;(window as unknown as { __lodUnit: unknown }).__lodUnit = unit

const sphere = (w: number, h: number) => () => (
  <mesh>
    <sphereGeometry args={[1, w, h]} />
    <meshStandardMaterial color="#c9a45c" metalness={0.3} roughness={0.5} flatShading={w < 20} />
  </mesh>
)
const levels = [sphere(256, 128), sphere(96, 48), sphere(32, 16), sphere(12, 6)]

const state = { dist: 4, level: 0, tris: 0, frames: 0, quality: 'high' as string }
;(window as unknown as { __lod: unknown }).__lod = state
Object.defineProperty(window, '__setDist', { value: (d: number) => (state.dist = d) })
Object.defineProperty(window, '__setQuality', { value: (q: 'ultra' | 'high' | 'medium' | 'low') => { useJejak.getState().setQuality(q); state.quality = q } })

function Rig() {
  useFrame(({ camera, gl }) => {
    camera.position.set(0, 0, state.dist)
    camera.lookAt(0, 0, 0)
    state.tris = gl.info.render.triangles
    state.frames++
    const hud = document.getElementById('hud')
    if (hud) hud.textContent = `jarak ${state.dist.toFixed(1)} | tier ${state.quality} | LOD ${state.level} | segitiga digambar ${state.tris}\nambang ${JSON.stringify(LOD_DISTANCES[state.quality as keyof typeof LOD_DISTANCES])} minLevel ${LOD_MIN_LEVEL[state.quality as keyof typeof LOD_MIN_LEVEL]}`
  })
  return null
}

createRoot(document.getElementById('root')!).render(
  <Canvas camera={{ fov: 45, near: 0.1, far: 500 }}>
    <ambientLight intensity={0.6} />
    <directionalLight position={[3, 4, 5]} intensity={2} />
    <Rig />
    <LodModel levels={levels} radius={1} onLevel={(l) => (state.level = l)} />
  </Canvas>,
)
