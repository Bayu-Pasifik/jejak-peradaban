import { Suspense, useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Color, Mesh, MeshStandardMaterial, PlaneGeometry, type Material, type WebGLRenderer } from 'three'
import { LodModel } from '../LodModel'
import { useDisposableModel } from '../loaders'
import { track } from '../resources'
import { getWater } from '../water'
import { applyCloth, CLOTH_MATERIAL } from '../cloth'
import { applyGroundDetail, GROUND_MATERIAL } from '../groundMat'
import { applyTriplanar, ISTANBUL_TEXTURES } from '../cordoba/triplanar'
import { WORLDS } from '../../lib/worlds'
import { IstanbulAtmosphere } from './Atmosphere'
import { GROUP_OFFSET, HAGIA_AT, ISTANBUL_SCALE, SULAY_AT, toGltf } from './geometry'

const BASE = import.meta.env.BASE_URL
const url = (f: string) => `${BASE}models/istanbul/${f}`

/** Jumlah segitiga tiap LOD (T5.5): Hagia Sophia, Sulaymaniyah, lanskap. */
export const HAGIA_TRIS = [177672, 62184, 15612]
export const SULAY_TRIS = [218752, 76563, 21463]
export const LAND_TRIS = [68394, 23933, 6393]

function prepare(root: { traverse: (f: (o: unknown) => void) => void }, gl: WebGLRenderer) {
  root.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material]
    for (const x of mats) if ((x as MeshStandardMaterial).isMeshStandardMaterial) applyTriplanar(x as MeshStandardMaterial, gl, 'istanbul', ISTANBUL_TEXTURES)
    for (const x of mats) if (CLOTH_MATERIAL.test(x.name)) applyCloth(x, 0.03, 5)
    for (const x of mats) if (GROUND_MATERIAL.test(x.name)) applyGroundDetail(x)
    const isWater = !Array.isArray(m.material) && m.material.name === 'IstAir'
    if (isWater) {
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

function Lod({ base, tris, radius, position }: { base: string; tris: number[]; radius: number; position: [number, number, number] }) {
  return <LodModel levels={tris.map((_, i) => () => <Part file={`${base}_LOD${i}.glb`} />)} triangles={tris} radius={radius} position={position} />
}

/**
 * Dunia 7: Istanbul (rekonstruksi interpretatif). Lanskap selat dan Tanduk Emas dengan rumah kayu dan kapal, Hagia Sophia dan
 * Sulaymaniyah di atas landasan. Model dibuat dalam meter dan diskalakan ISTANBUL_SCALE; Hagia Sophia berada di tengah adegan.
 */
export function IstanbulWorld({ active }: { active: boolean }) {
  const ground = useMemo(() => {
    const geo = track(new PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2))
    const mat = track(new MeshStandardMaterial({ color: new Color(WORLDS[7].ground), roughness: 1 }))
    return { geo, mat }
  }, [])
  useEffect(() => () => { ground.geo.dispose(); ground.mat.dispose() }, [ground])
  const S = ISTANBUL_SCALE
  return (
    <group visible={active}>
      <mesh geometry={ground.geo} material={ground.mat} position={[0, -1.2, 0]} receiveShadow />
      <group position={GROUP_OFFSET} scale={S}>
        <Suspense fallback={null}>
          <Lod base="istanbul_land" tris={LAND_TRIS} radius={900} position={[0, 0, 0]} />
        </Suspense>
        <Lod base="hagia" tris={HAGIA_TRIS} radius={60} position={toGltf(HAGIA_AT.x, HAGIA_AT.y, HAGIA_AT.z)} />
        <Lod base="sulay" tris={SULAY_TRIS} radius={110} position={toGltf(SULAY_AT.x, SULAY_AT.y, SULAY_AT.z)} />
      </group>
      <IstanbulAtmosphere />
    </group>
  )
}
