import { WORLDS } from '../lib/worlds'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

/** HUD sementara: nama dunia, era, dan indikator tingkat kualitas. Diganti panel naratif di Fase 2. */
export function Hud() {
  const world = useJejak((s) => s.world)
  const quality = useJejak((s) => s.quality)
  const progress = useJejak((s) => s.progress)
  const w = WORLDS[world]
  return (
    <>
      <div className="brand">{t('app.title')}</div>
      <div className="hud" aria-live="polite">
        <div className="hud-era">{w.era}</div>
        <div className="hud-name">{w.name}</div>
        {w.labels.map((l) => (
          <div key={l} className="hud-label">{l}</div>
        ))}
        <div className="hud-meta" aria-hidden="true">
          {t('hud.world', { n: world + 1, total: WORLDS.length })} · {t('hud.quality', { q: quality })} · {Math.round(progress * 100)}%
        </div>
      </div>
    </>
  )
}
