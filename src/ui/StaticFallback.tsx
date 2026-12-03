import { WORLDS } from '../lib/worlds'
import { t } from '../i18n'

/** Halaman statis bila WebGL tidak ada atau kanvas gagal. Diperkaya gambar dan teks penuh di T9.2. */
export function StaticFallback({ reason }: { reason: string }) {
  return (
    <main className="static">
      <header>
        <h1>{t('app.title')}</h1>
        <p>{t('app.tagline')}</p>
        <p className="static-note">{reason} {t('fallback.note')}</p>
      </header>
      {WORLDS.map((w) => (
        <section key={w.id}>
          <div className="panel-meta">{w.era}</div>
          <h2>{w.name}</h2>
        </section>
      ))}
    </main>
  )
}
