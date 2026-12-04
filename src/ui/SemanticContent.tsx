import { WORLDS } from '../lib/worlds'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

/** Tautan lewati dan salinan teks semua dunia untuk pembaca layar (T9.3); tersembunyi secara visual, tetap ada di pohon aksesibilitas. */
export function SkipLink() {
  return (
    <a className="skip-link" href="#konten" onClick={(e) => { e.preventDefault(); document.getElementById('konten')?.focus() }}>
      {t('a11y.skip')}
    </a>
  )
}

export function SemanticContent() {
  const world = useJejak((s) => s.world)
  return (
    <main id="konten" className="sr-only" tabIndex={-1} aria-label={t('a11y.content')}>
      <h1>{t('app.title')}</h1>
      <p>{t('app.tagline')}</p>
      {WORLDS.map((w) => (
        <section key={w.id} aria-labelledby={`sem-w${w.id}`} aria-current={w.id === world ? 'true' : undefined}>
          <h2 id={`sem-w${w.id}`}>{w.name} ({w.era})</h2>
          {w.labels.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {w.data.stops.map((s) => (
            <article key={s.id}>
              <h3>{s.heading} ({s.label})</h3>
              <p>{s.body}</p>
              <p>{s.fact}</p>
              <p>{t(`stop.status.${s.status}` as Parameters<typeof t>[0])}. {t('a11y.refs', { refs: s.refs.join(', ') })}</p>
            </article>
          ))}
        </section>
      ))}
    </main>
  )
}
