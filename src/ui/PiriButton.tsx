import { lazy, Suspense } from 'react'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

const PiriDialog = lazy(() => import('./PiriDialog'))
/** Indeks dunia Istanbul pada penomoran dua belas dunia (basis 0). */
export const ISTANBUL_WORLD = 7

/** Tombol interlude astrolab dan peta Piri Reis (hanya di dunia Istanbul) dan dialognya, dimuat malas saat pertama dibuka. */
export function PiriButton() {
  const world = useJejak((s) => s.world)
  const opened = useJejak((s) => s.dialog === 'piri')
  const openDialog = useJejak((s) => s.openDialog)
  const on = world === ISTANBUL_WORLD
  return (
    <>
      <button type="button" className="astro-open surg-open" data-visible={on ? 'true' : 'false'} tabIndex={on ? 0 : -1} onClick={() => openDialog('piri')}>
        {t('piri.open')}
      </button>
      {opened && (
        <Suspense fallback={null}>
          <PiriDialog />
        </Suspense>
      )}
    </>
  )
}
