import { Suspense, useEffect, useMemo } from 'react'
import { Color, MeshStandardMaterial, PlaneGeometry } from 'three'
import { LodModel } from '../LodModel'
import { useDisposableModel } from '../loaders'
import { track } from '../resources'
import { getWater } from '../water'
import { WORLDS } from '../../lib/worlds'
import { BaghdadAtmosphere } from './Atmosphere'
import { BAGHDAD_SCALE } from './geometry'

const BASE = import.meta.env.BASE_URL
const url = (f: string) => `${BASE}models/baghdad/${f}`

/** Jumlah segitiga tiap LOD istana (untuk anggaran tier), dari docs/ASSET-PIPELINE.md §8. */
export const PALACE_TRIS = [59999, 14999, 3997, 996]

function Part({ file, shadows = true }: { file: string; shadows?: boolean }) {
  const gltf = useDisposableModel(url(file))
  const scene = useMemo(() => {
    const s = gltf.scene
    s.traverse((o) => {
      const m = o as { isMesh?: boolean; castShadow: boolean; receiveShadow: boolean }
      if (m.isMesh) {
        const mm = o as unknown as { material: { name?: string } | { name?: string }[] }
        if (!Array.isArray(mm.material) && mm.material.name === 'AirTigris') {
          mm.material = getWater('#6b6a4a')
          m.castShadow = false
          m.receiveShadow = true
          return
        }
        m.castShadow = shadows
        m.receiveShadow = true
      }
    })
    return s
  }, [gltf, shadows])
  return <primitive object={scene} />
}

function Palace({ level }: { level: number }) {
  return <Part file={`palace_LOD${level}.glb`} />
}

/**
 * Dunia 3: Baghdad (rekonstruksi interpretatif). Kota bundar, rumah, sungai Tigris, dan istana hero dengan LOD, ditambah
 * atmosfer senja. Model dibuat dalam meter dan diskalakan menjadi diorama (BAGHDAD_SCALE).
 */
export function BaghdadWorld({ active }: { active: boolean }) {
  const ground = useMemo(() => {
    const geo = track(new PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2))
    const mat = track(new MeshStandardMaterial({ color: new Color(WORLDS[3].ground), roughness: 1 }))
    return { geo, mat }
  }, [])
  useEffect(() => () => { ground.geo.dispose(); ground.mat.dispose() }, [ground])
  return (
    <group visible={active}>
      <mesh geometry={ground.geo} material={ground.mat} position={[0, -0.02, 0]} receiveShadow />
      <group scale={BAGHDAD_SCALE}>
        {/* Suspense per model: BaghdadWorld sendiri tidak boleh tertunda, karena render yang dibuang React meninggalkan resource ber-track */}
        <Suspense fallback={null}>
          <Part file="mass_LOD0.glb" />
        </Suspense>
        <Suspense fallback={null}>
          <Part file="houses_LOD0.glb" />
        </Suspense>
        <Suspense fallback={null}>
          <Part file="river_LOD0.glb" shadows={false} />
        </Suspense>
        <LodModel
          levels={[0, 1, 2, 3].map((i) => () => <Palace level={i} />)}
          triangles={PALACE_TRIS}
          radius={34 * BAGHDAD_SCALE}
        />
      </group>
      <BaghdadAtmosphere />
    </group>
  )
}
