import { Suspense, useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Color, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, type Material, type WebGLRenderer } from 'three'
import { LodModel } from '../LodModel'
import { useDisposableModel } from '../loaders'
import { track } from '../resources'
import { WORLDS } from '../../lib/worlds'
import { CordobaAtmosphere } from './Atmosphere'
import { applyTriplanar } from './triplanar'
import { COURT_POS, CORDOBA_SCALE, GARDEN_POS, HALL_POS, buildBays } from './geometry'

const BASE = import.meta.env.BASE_URL
const url = (f: string) => `${BASE}models/cordoba/${f}`

/** Jumlah segitiga tiap LOD (T4.6): mihrab, pelataran, taman. */
export const MIHRAB_TRIS = [11524, 3900, 757]
export const COURT_TRIS = [59456, 18398, 4202]
export const GARDEN_TRIS = [15736, 5482, 1274]

/** Air: pantulan peta lingkungan dengan riak pada normal (bukan pantulan bidang nyata), dibagi satu bahan untuk semua model. */
let waterMat: MeshStandardMaterial | null = null
function getWater(): MeshStandardMaterial {
  if (waterMat) return waterMat
  const m = track(new MeshStandardMaterial({ color: new Color('#3d6f78'), roughness: 0.04, metalness: 0.55, envMapIntensity: 2.4 }))
  const uTime = { value: 0 }
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform float uTime;\nvoid main() {')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        normal = normalize(normal + vec3(sin(vViewPosition.x * 7.0 + uTime) * 0.025 + sin(vViewPosition.z * 13.0 - uTime * 1.4) * 0.015, sin(vViewPosition.z * 9.0 - uTime * 1.1) * 0.025, 0.0));`,
      )
  }
  m.userData.uTime = uTime
  waterMat = m
  m.addEventListener('dispose', () => { if (waterMat === m) waterMat = null })
  return m
}

/** Siapkan bayangan dan ganti bahan air. Bahan lain dipakai apa adanya dari GLB. */
function prepare(root: { traverse: (f: (o: unknown) => void) => void }, gl: WebGLRenderer) {
  root.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material]
    for (const x of mats) if ((x as MeshStandardMaterial).isMeshStandardMaterial) applyTriplanar(x as MeshStandardMaterial, gl)
    const isWater = mats.some((x) => x.name.endsWith('Air'))
    if (isWater && !Array.isArray(m.material)) {
      m.material = getWater()
      m.castShadow = false
    } else {
      m.castShadow = true
    }
    m.receiveShadow = true
  })
}

function Part({ file }: { file: string }) {
  const gltf = useDisposableModel(url(file))
  const gl = useThree((s) => s.gl)
  const scene = useMemo(() => {
    prepare(gltf.scene, gl)
    return gltf.scene
  }, [gltf, gl])
  return <primitive object={scene} />
}

function Lod({ base, tris, radius, position }: { base: string; tris: number[]; radius: number; position: [number, number, number] }) {
  return <LodModel levels={tris.map((_, i) => () => <Part file={`${base}_LOD${i}.glb`} />)} triangles={tris} radius={radius} position={position} />
}

const VARIANTS = ['bay_baru.glb', 'bay_sedang.glb', 'bay_usang.glb']

/** Aula Mezquita: satu modul pilar-dan-lengkung diinstansi pada kisi, tiga varian usang menurut posisi (satu InstancedMesh per bagian bahan). */
function Hall() {
  const g0 = useDisposableModel(url(VARIANTS[0]))
  const g1 = useDisposableModel(url(VARIANTS[1]))
  const g2 = useDisposableModel(url(VARIANTS[2]))
  const gl = useThree((s) => s.gl)
  const meshes = useMemo(() => {
    const bays = buildBays()
    const out: InstancedMesh[] = []
    ;[g0, g1, g2].forEach((g, v) => {
      const list = bays.filter((b) => b.variant === v)
      if (!list.length) return
      g.scene.updateMatrixWorld(true)
      g.scene.traverse((o) => {
        const m = o as Mesh
        if (!m.isMesh) return
        const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material]
        for (const x of mats) if ((x as MeshStandardMaterial).isMeshStandardMaterial) applyTriplanar(x as MeshStandardMaterial, gl)
        const im = new InstancedMesh(m.geometry, m.material, list.length)
        const base = m.matrixWorld.clone()
        list.forEach((b, i) => {
          // Blender (x, y, z) -> glTF (x, z, -y): modul sudah y-ke-atas dari ekspor; geser ke kisi
          im.setMatrixAt(i, new Matrix4().makeTranslation(b.x, 0, b.z).multiply(base))
        })
        im.castShadow = true
        im.receiveShadow = true
        im.frustumCulled = false
        out.push(im)
      })
    })
    return out
  }, [g0, g1, g2, gl])
  return (
    <>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  )
}

/**
 * Dunia 4: Cordoba dan Granada (rekonstruksi interpretatif). Aula Mezquita dengan mihrab, Pelataran Singa, dan taman dengan noria
 * disusun sebagai satu diorama (bukan denah sejarah). Model dibuat dalam meter dan diskalakan CORDOBA_SCALE.
 */
export function CordobaWorld({ active }: { active: boolean }) {
  const ground = useMemo(() => {
    const geo = track(new PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2))
    const mat = track(new MeshStandardMaterial({ color: new Color(WORLDS[4].ground), roughness: 1 }))
    return { geo, mat }
  }, [])
  useEffect(() => () => { ground.geo.dispose(); ground.mat.dispose() }, [ground])
  const S = CORDOBA_SCALE
  return (
    <group visible={active}>
      <mesh geometry={ground.geo} material={ground.mat} position={[0, -0.02, 0]} receiveShadow />
      <group position={HALL_POS} scale={S}>
        <Suspense fallback={null}>
          <Hall />
        </Suspense>
        <Lod base="mihrab" tris={MIHRAB_TRIS} radius={4} position={[0, 0, 0]} />
      </group>
      <group position={COURT_POS} scale={S}>
        <Lod base="lion_court" tris={COURT_TRIS} radius={12} position={[0, 0, 0]} />
      </group>
      <group position={GARDEN_POS} scale={S}>
        <Lod base="garden" tris={GARDEN_TRIS} radius={10} position={[0, 0, 0]} />
      </group>
      <CordobaAtmosphere />
    </group>
  )
}
