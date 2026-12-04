import { lazy, Suspense, useEffect } from 'react'
import { WORLD_COUNT } from '../lib/worlds'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'
import { Surroundings } from './Surroundings'
import { SURROUNDINGS } from './surroundData'
import { WorldPlaceholder } from '../scenes/WorldPlaceholder'
// Tiap dunia menjadi potongan kode sendiri dan baru diunduh saat masuk jendela Streamer (T9.5).
const BaghdadWorld = lazy(() => import('./baghdad/BaghdadWorld').then((m) => ({ default: m.BaghdadWorld })))
const CordobaWorld = lazy(() => import('./cordoba/CordobaWorld').then((m) => ({ default: m.CordobaWorld })))
const IstanbulWorld = lazy(() => import('./istanbul/IstanbulWorld').then((m) => ({ default: m.IstanbulWorld })))
const LandmarkWorld = lazy(() => import('./landmarks/LandmarkWorld').then((m) => ({ default: m.LandmarkWorld })))
const MakkahWorld = lazy(() => import('./makkah/MakkahWorld').then((m) => ({ default: m.MakkahWorld })))
const NusantaraWorld = lazy(() => import('./nusantara/NusantaraWorld').then((m) => ({ default: m.NusantaraWorld })))

/** Dunia yang tetap dimuat: aktif ± radius. Selebihnya dilepas dari React sehingga sumber dayanya dibuang. */
export const STREAM_RADIUS = 1

export function streamWindow(active: number, count = WORLD_COUNT, radius = STREAM_RADIUS): number[] {
  const out: number[] = []
  for (let i = Math.max(0, active - radius); i <= Math.min(count - 1, active + radius); i++) out.push(i)
  return out
}

export function Streamer() {
  const world = useJejak((s) => s.world)
  const ids = streamWindow(world)
  useEffect(() => {
    input.mounted = ids
  })
  return (
    <Suspense fallback={null}>
      {ids.filter((id) => SURROUNDINGS[id]).map((id) => (
        <group key={`sr${id}`} visible={id === world || (id === 0 && world === 1)}>
          <Surroundings id={id} />
        </group>
      ))}
      {ids.map((id) => (
        id === 1 && ids.includes(0) ? null : id === 2 || id === 5 || id === 6 || id === 8 || id === 10 || id === 11 ? (
          <LandmarkWorld key={id} id={id} active={id === world} />
        ) : id === 9 ? (
          <NusantaraWorld key={id} active={id === world} />
        ) : id === 0 || id === 1 ? (
          // dunia 0 (sebelum wahyu) dan 1 (wahyu dan Madinah) memakai adegan lembah Makkah yang sama; satu salinan saja yang dimuat
          <MakkahWorld key="makkah" active={world <= 1} />
        ) : id === 7 ? (
          <IstanbulWorld key={id} active={id === world} />
        ) : id === 4 ? (
          <CordobaWorld key={id} active={id === world} />
        ) : id === 3 ? (
          <BaghdadWorld key={id} active={id === world} />
        ) : (
          <WorldPlaceholder key={id} id={id} active={id === world} />
        )
      ))}
    </Suspense>
  )
}
