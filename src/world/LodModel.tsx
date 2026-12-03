import { Suspense, useRef, useState, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, type Group } from 'three'
import { useJejak } from '../store/useJejak'
import { LOD_DISTANCES, LOD_MIN_LEVEL, pickLod } from './lod'

const wp = new Vector3()

interface Props {
  /** Pembuat isi tiap tingkat, dari LOD0 (paling halus) sampai LODn. Biasanya komponen yang memanggil `useModel`. */
  levels: Array<() => ReactNode>
  /** Radius objek (satuan dunia); ambang jarak dikalikan nilai ini. */
  radius?: number
  position?: [number, number, number]
  /** Dipanggil saat tingkat aktif berganti (untuk debug dan uji). */
  onLevel?: (level: number) => void
}

/** Menampilkan satu tingkat LOD menurut jarak kamera. Tingkat tetangga ikut dimuat agar peralihan tidak menunggu. */
export function LodModel({ levels, radius = 1, position, onLevel }: Props) {
  const group = useRef<Group>(null)
  const quality = useJejak((s) => s.quality)
  const [level, setLevel] = useState(LOD_MIN_LEVEL[quality])
  const cur = useRef(level)

  useFrame(({ camera }) => {
    const g = group.current
    if (!g) return
    g.getWorldPosition(wp)
    const d = camera.position.distanceTo(wp) / radius
    const next = pickLod(d, LOD_DISTANCES[quality], cur.current, undefined, LOD_MIN_LEVEL[quality])
    const capped = Math.min(next, levels.length - 1)
    if (capped !== cur.current) {
      cur.current = capped
      setLevel(capped)
      onLevel?.(capped)
    }
  })

  const loaded = [level - 1, level, level + 1].filter((i) => i >= 0 && i < levels.length)
  return (
    <group ref={group} position={position}>
      {loaded.map((i) => (
        <Suspense key={i} fallback={null}>
          <group visible={i === level}>{levels[i]()}</group>
        </Suspense>
      ))}
    </group>
  )
}
