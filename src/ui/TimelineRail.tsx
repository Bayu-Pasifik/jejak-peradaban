import { useEffect } from 'react'
import { WORLDS, WORLD_COUNT } from '../lib/worlds'
import { jumpTo } from '../lib/input'
import { formatEraHijri } from '../lib/hijri'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

/** Titik di dalam dunia tempat lompatan mendarat: di luar zona portal, dan magnet menarik ke perhentian pertama. */
const LAND_T = 0.14

export function jumpToWorld(w: number) {
  const world = Math.min(WORLD_COUNT - 1, Math.max(0, w))
  jumpTo((world + LAND_T) / WORLD_COUNT)
}

/** Tiga era rel: Awal (dunia 0–2), Klasik (3–9), Modern (10–11). Indeks dunia pertama tiap era menampilkan label kelompok. */
const ERAS: { from: number; key: 'rail.era.awal' | 'rail.era.klasik' | 'rail.era.modern' }[] = [
  { from: 0, key: 'rail.era.awal' },
  { from: 3, key: 'rail.era.klasik' },
  { from: 10, key: 'rail.era.modern' },
]

/** Peta tombol ke indeks dunia: 1–9, 0 = 10, '-' = 11, '=' = 12. */
const KEY_WORLD: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7, '9': 8, '0': 9, '-': 10, '=': 11 }

/** Rel garis waktu vertikal: satu tombol per dunia, era Masehi dan Hijriah dunia aktif, serta pintasan papan ketik. */
export function TimelineRail() {
  const world = useJejak((s) => s.world)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      if (document.querySelector('dialog[open]')) return
      const cur = useJejak.getState().world
      let next: number | null = null
      if (e.key in KEY_WORLD) next = KEY_WORLD[e.key]
      else if (e.key === ']' || e.key === 'PageDown') next = cur + 1
      else if (e.key === '[' || e.key === 'PageUp') next = cur - 1
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = WORLD_COUNT - 1
      if (next === null) return
      e.preventDefault()
      jumpToWorld(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const active = WORLDS[world]
  return (
    <nav className="rail" aria-label={t('rail.aria')}>
      <ol>
        {WORLDS.map((w) => (
          <li key={w.id} data-era-start={ERAS.some((e) => e.from === w.id) ? 'true' : undefined}>
            {ERAS.filter((e) => e.from === w.id).map((e) => (
              <span key={e.key} className="rail-group" aria-hidden="true">{t(e.key)}</span>
            ))}
            <button
              type="button"
              className="rail-tick"
              data-active={w.id === world ? 'true' : 'false'}
              aria-current={w.id === world ? 'step' : undefined}
              aria-label={t('rail.world', { n: w.id + 1, name: w.name, era: w.era })}
              onClick={() => jumpToWorld(w.id)}
            >
              <span className="rail-dot" />
              <span className="rail-name">{w.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="rail-era" aria-hidden="true">
        <div>{active.era}</div>
        <div className="rail-hijri">{formatEraHijri(active.data.era)} {t('rail.hijri')}</div>
      </div>
    </nav>
  )
}
