import { Suspense, useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Color, Mesh, MeshStandardMaterial, PlaneGeometry, type Material, type WebGLRenderer } from 'three'
import { LodModel } from '../LodModel'
import { useDisposableModel } from '../loaders'
import { track } from '../resources'
import { getWater, useWaterClock } from '../water'
import { applyCloth, CLOTH_MATERIAL } from '../cloth'
import { applyGroundDetail, GROUND_MATERIAL } from '../groundMat'
import { applyTriplanar, NUSANTARA_TEXTURES } from '../cordoba/triplanar'
import { useJejak } from '../../store/useJejak'
import { WORLDS } from '../../lib/worlds'

const BASE = import.meta.env.BASE_URL
const url = (f: string) => `${BASE}models/nusantara/${f}`

/** Skala adegan dan landasan Demak (harus sama dengan PAD dan pad_z() di tools/blender/nusantara_land.py). */
export const NUSANTARA_SCALE = 0.1
export const DEMAK_AT = { x: 170, y: 210, z: 9.31 }
/** Jumlah segitiga tiap LOD (T6.9). */
export const DEMAK_TRIS = [9554, 3286, 735]
export const NUSANTARA_TRIS = [100406, 33615, 8178]

function prepare(root: { traverse: (f: (o: unknown) => void) => void }, gl: WebGLRenderer) {
  root.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material]
    for (const x of mats) if ((x as MeshStandardMaterial).isMeshStandardMaterial) applyTriplanar(x as MeshStandardMaterial, gl, 'nusantara', NUSANTARA_TEXTURES)
    for (const x of mats) if (CLOTH_MATERIAL.test(x.name)) applyCloth(x, 0.03, 5)
    for (const x of mats) if (GROUND_MATERIAL.test(x.name)) applyGroundDetail(x)
    if (!Array.isArray(m.material) && m.material.name === 'NusAir') {
      m.material = getWater()
      m.castShadow = false
    } else m.castShadow = true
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
 * Dunia 9: pelabuhan Nusantara (rekonstruksi interpretatif) dengan Masjid Agung Demak di landasan. Model dibuat dalam meter dan
 * diskalakan NUSANTARA_SCALE; Demak berada di tengah adegan.
 */
export function NusantaraWorld({ active }: { active: boolean }) {
  const reduced = useJejak((s) => s.reducedMotion)
  useWaterClock(reduced)
  const ground = useMemo(() => {
    const geo = track(new PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2))
    const mat = track(new MeshStandardMaterial({ color: new Color(WORLDS[9].ground), roughness: 1 }))
    return { geo, mat }
  }, [])
  useEffect(() => () => { ground.geo.dispose(); ground.mat.dispose() }, [ground])
  const S = NUSANTARA_SCALE
  const offset: [number, number, number] = [-DEMAK_AT.x * S, -DEMAK_AT.z * S, DEMAK_AT.y * S]
  return (
    <group visible={active}>
      <mesh geometry={ground.geo} material={ground.mat} position={[0, -1.2, 0]} receiveShadow />
      <group position={offset} scale={S}>
        <Suspense fallback={null}>
          <Lod base="nusantara" tris={NUSANTARA_TRIS} radius={800} />
        </Suspense>
        <Lod base="demak" tris={DEMAK_TRIS} radius={40} position={[DEMAK_AT.x, DEMAK_AT.z, -DEMAK_AT.y]} />
      </group>
    </group>
  )
}
