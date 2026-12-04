import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { Vector3 } from 'three'
import { WORLDS } from '../lib/worlds'
import { jumpTo } from '../lib/input'
import { useJejak } from '../store/useJejak'
import { stopsOf } from './stops'
import { sampleCamera } from './cameraPaths'
import { t } from '../i18n'

/** Hotspot mode Jelajah (T8.3): satu tombol per perhentian di dunia aktif, diletakkan pada titik yang dipandang kamera di perhentian itu. */
export function Hotspots() {
  const mode = useJejak((s) => s.mode)
  const world = useJejak((s) => s.world)
  const current = useJejak((s) => s.stop)
  const spots = useMemo(() => {
    const p = new Vector3()
    return stopsOf(world).map((s) => {
      const target = new Vector3()
      sampleCamera(world, s.t, p, target)
      return { ...s, target, heading: WORLDS[world].data.stops[s.index].heading }
    })
  }, [world])
  if (mode !== 'explore') return null
  return (
    <>
      {spots.map((s) => (
        <Html key={`${s.world}:${s.index}`} position={s.target} center zIndexRange={[3, 0]}>
          <button
            type="button"
            className="hotspot"
            data-active={current === `${s.world}:${s.index}` ? 'true' : 'false'}
            aria-label={t('explore.hotspot', { name: s.heading })}
            onClick={() => jumpTo(s.p)}
          >
            <span aria-hidden="true">{s.index + 1}</span>
          </button>
        </Html>
      ))}
    </>
  )
}
