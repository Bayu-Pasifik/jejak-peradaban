import { useJejak } from '../store/useJejak'
import { input } from '../lib/input'
import { t } from '../i18n'

/** Ambang progres: pembuka tampil di awal perjalanan, penutup di akhir. */
export const INTRO_UNTIL = 0.012
export const OUTRO_FROM = 0.972

/** Kembali ke awal secara langsung, tanpa terbang melintasi semua dunia. */
function restart() {
  input.snapNext = true
  input.el?.scrollTo({ top: 0, behavior: 'instant' })
}

/** Layar pembuka (judul dan ajakan menggulir) dan penutup ("Warisan untuk hari ini"). */
export function IntroOutro() {
  const ready = useJejak((s) => s.ready)
  const intro = useJejak((s) => s.progress < INTRO_UNTIL)
  const outro = useJejak((s) => s.progress > OUTRO_FROM)
  return (
    <>
      <section className="intro" data-visible={ready && intro ? 'true' : 'false'} aria-hidden={!(ready && intro)}>
        <h1>{t('intro.title')}</h1>
        <p>{t('intro.sub')}</p>
        <div className="intro-cue">{t('intro.cue')}</div>
      </section>
      <section className="outro" data-visible={outro ? 'true' : 'false'} aria-hidden={!outro} inert={!outro}>
        <h2>{t('outro.title')}</h2>
        <p>{t('outro.body')}</p>
        <button type="button" className="stop-refs-btn" onClick={restart}>{t('outro.restart')}</button>
      </section>
    </>
  )
}
