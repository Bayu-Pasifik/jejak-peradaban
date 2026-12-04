import { Suspense, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Mesh, MeshStandardMaterial, type Material, type WebGLRenderer } from 'three'
import { LodModel } from '../LodModel'
import { useDisposableModel } from '../loaders'
import { applyTriplanar, MAKKAH_TEXTURES } from '../cordoba/triplanar'
import { useJejak } from '../../store/useJejak'
import { applyCloth, CLOTH_MATERIAL } from '../cloth'
import { applyGroundDetail, GROUND_MATERIAL } from '../groundMat'
import { MAKKAH_SCALE, NABAWI_PAD, NABAWI_SCALE, SOUQ_AT, toGltf } from './geometry'
import { Starfield } from './Starfield'
import { SouqFire } from './SouqFire'

const BASE = import.meta.env.BASE_URL
const url = (f: string) => `${BASE}models/makkah/${f}`

/** Jumlah segitiga tiap LOD (T6.9). */
export const MAKKAH_TRIS = [29156, 9663, 2165]
export const NABAWI_TRIS = [3656, 1278, 333]
/** Pasar dan tempat singgah kafilah (T12.2): tanpa manusia atau hewan. */
export const SOUQ_TRIS = [4580, 1523, 305]
/** Letak pasar di koordinat Blender (x, y, z) di tepi jalur kafilah. */
export { SOUQ_AT }
/** Jumlah bintang menurut tier (Low tetap menampilkan bintang terang saja). */
export const STAR_COUNT = { ultra: Infinity, high: 6000, medium: 3000, low: 1200 } as const

function prepare(root: { traverse: (f: (o: unknown) => void) => void }, gl: WebGLRenderer) {
  root.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material]
    for (const x of mats) if ((x as MeshStandardMaterial).isMeshStandardMaterial) applyTriplanar(x as MeshStandardMaterial, gl, 'makkah', MAKKAH_TEXTURES)
    for (const x of mats) if (CLOTH_MATERIAL.test(x.name)) applyCloth(x, 0.05, 2.5)
    for (const x of mats) if (GROUND_MATERIAL.test(x.name)) applyGroundDetail(x)
    m.castShadow = true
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

function Lod({ base, tris, radius, position }: { base: string; tris: number[]; radius: number; position?: [number, number, number] }) {
  return <LodModel levels={tris.map((_, i) => () => <Part file={`${base}_LOD${i}.glb`} />)} triangles={tris} radius={radius} position={position} />
}

/**
 * Dunia 0: lembah Makkah dengan Ka'bah awal (ilustratif), masjid awal Madinah di landasan terpisah, dan langit berbintang nyata yang
 * memudar saat fajar. Tanpa sosok manusia atau hewan. Model dibuat dalam meter dan diskalakan MAKKAH_SCALE.
 */
export function MakkahWorld({ active }: { active: boolean }) {
  const quality = useJejak((s) => s.quality)
  const S = MAKKAH_SCALE
  return (
    <group visible={active}>
      <group scale={S}>
        <Suspense fallback={null}>
          <Lod base="makkah" tris={MAKKAH_TRIS} radius={500} />
        </Suspense>
        <group position={toGltf(NABAWI_PAD.x, NABAWI_PAD.y, 0.05)} scale={NABAWI_SCALE}>
          <Suspense fallback={null}>
            <Lod base="nabawi" tris={NABAWI_TRIS} radius={30} />
          </Suspense>
        </group>
        <group position={toGltf(SOUQ_AT.x, SOUQ_AT.y, SOUQ_AT.z)}>
          <Suspense fallback={null}>
            <Lod base="souq" tris={SOUQ_TRIS} radius={25} />
          </Suspense>
        </group>
      </group>
      {active && <SouqFire />}
      {active && <Starfield count={STAR_COUNT[quality]} />}
    </group>
  )
}
