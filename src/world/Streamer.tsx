import { useEffect } from 'react'
import { WORLD_COUNT } from '../lib/worlds'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'
import { WorldPlaceholder } from '../scenes/WorldPlaceholder'
import { BaghdadWorld } from './baghdad/BaghdadWorld'
import { CordobaWorld } from './cordoba/CordobaWorld'
import { IstanbulWorld } from './istanbul/IstanbulWorld'
import { LandmarkWorld } from './landmarks/LandmarkWorld'
import { MakkahWorld } from './makkah/MakkahWorld'
import { NusantaraWorld } from './nusantara/NusantaraWorld'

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
    <>
      {ids.map((id) => (
        id === 2 || id === 5 || id === 6 ? (
          <LandmarkWorld key={id} id={id} active={id === world} />
        ) : id === 9 ? (
          <NusantaraWorld key={id} active={id === world} />
        ) : id === 0 ? (
          <MakkahWorld key={id} active={id === world} />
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
    </>
  )
}
