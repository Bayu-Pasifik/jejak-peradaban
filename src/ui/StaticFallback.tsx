import { WORLDS } from '../lib/worlds'
import { t } from '../i18n'

const BASE = import.meta.env.BASE_URL

/**
 * Halaman statis bila WebGL tidak ada atau kanvas gagal (T9.2): untuk tiap dunia, tangkapan adegan 3D (`public/fallback/dunia-N.webp`,
 * diambil dari adegan langsung, bukan render Cycles), era, label, dan seluruh teks perhentian dengan fakta kunci serta rujukan.
 */
export function StaticFallback({ reason }: { reason: string }) {
  return (
    <main className="static" id="konten">
      <header>
        <h1>{t('app.title')}</h1>
        <p>{t('app.tagline')}</p>
        <p className="static-note" role="alert">{reason} {t('fallback.note')}</p>
      </header>
      {WORLDS.map((w) => (
        <section key={w.id} aria-labelledby={`st-w${w.id}`}>
          <div className="panel-meta">{w.era}</div>
          <h2 id={`st-w${w.id}`}>{w.name}</h2>
          <img className="static-img" src={`${BASE}fallback/dunia-${w.id + 1}.webp`} width={1280} height={720} loading="lazy" alt={t('fallback.alt', { name: w.name })} />
          {w.labels.map((l) => (
            <span key={l} className="hud-label">{l}</span>
          ))}
          {w.data.stops.map((s) => (
            <article key={s.id} className="static-stop">
              <h3>{s.heading} <small>({s.label})</small></h3>
              <p>{s.body}</p>
              <p className="static-fact">{s.fact}</p>
              <p className="static-refs">{t('a11y.refs', { refs: s.refs.join(', ') })} {t(`stop.status.${s.status}` as Parameters<typeof t>[0])}.</p>
            </article>
          ))}
        </section>
      ))}
    </main>
  )
}
