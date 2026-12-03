import { WORLDS } from '../lib/worlds'
import { useJejak } from '../store/useJejak'

/** HUD sementara: nama dunia, era, dan indikator tingkat kualitas. Diganti panel naratif di Fase 2. */
export function Hud() {
  const world = useJejak((s) => s.world)
  const quality = useJejak((s) => s.quality)
  const progress = useJejak((s) => s.progress)
  const w = WORLDS[world]
  return (
    <>
      <div className="brand">Jejak Peradaban</div>
      <div className="hud" aria-live="polite">
        <div className="hud-era">{w.era}</div>
        <div className="hud-name">{w.name}</div>
        {w.labels.map((l) => (
          <div key={l} className="hud-label">{l}</div>
        ))}
        <div className="hud-meta">
          Dunia {world + 1} dari {WORLDS.length} · kualitas {quality} · {Math.round(progress * 100)}%
        </div>
      </div>
    </>
  )
}
