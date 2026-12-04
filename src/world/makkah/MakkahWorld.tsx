import { Suspense, useEffect, useMemo } from 'react'
import { Mesh } from 'three'
import { useDisposableModel } from '../loaders'
import { useJejak } from '../../store/useJejak'
import { MAKKAH_SCALE, NABAWI_PAD, NABAWI_SCALE, toGltf } from './geometry'
import { Starfield } from './Starfield'

const BASE = import.meta.env.BASE_URL
const url = (f: string) => `${BASE}models/makkah/${f}`

/** Jumlah bintang menurut tier (Low tetap menampilkan bintang terang saja). */
export const STAR_COUNT = { ultra: Infinity, high: 6000, medium: 3000, low: 1200 } as const

function Part({ file }: { file: string }) {
  const gltf = useDisposableModel(url(file))
  const scene = useMemo(() => {
    gltf.scene.traverse((o) => {
      const m = o as Mesh
      if (m.isMesh) {
        m.castShadow = true
        m.receiveShadow = true
      }
    })
    return gltf.scene
  }, [gltf])
  return <primitive object={scene} />
}

/**
 * Dunia 0: lembah Makkah dengan Ka'bah awal (ilustratif), masjid awal Madinah di landasan terpisah, dan langit berbintang nyata yang
 * memudar saat fajar. Tanpa sosok manusia atau hewan. Model dibuat dalam meter dan diskalakan MAKKAH_SCALE.
 */
export function MakkahWorld({ active }: { active: boolean }) {
  const quality = useJejak((s) => s.quality)
  const S = MAKKAH_SCALE
  useEffect(() => undefined, [])
  return (
    <group visible={active}>
      <group scale={S}>
        <Suspense fallback={null}>
          <Part file="makkah.glb" />
        </Suspense>
        <group position={toGltf(NABAWI_PAD.x, NABAWI_PAD.y, 0.05)} scale={NABAWI_SCALE}>
          <Suspense fallback={null}>
            <Part file="nabawi.glb" />
          </Suspense>
        </group>
      </group>
      {active && <Starfield count={STAR_COUNT[quality]} />}
    </group>
  )
}
