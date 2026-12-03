import { lazy, Suspense } from 'react'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

const AstrolabeDialog = lazy(() => import('./AstrolabeDialog'))
/** Indeks dunia Baghdad pada penomoran dua belas dunia. */
export const BAGHDAD_WORLD = 3

/** Tombol interlude astrolab (hanya di dunia Baghdad) dan dialognya, dimuat malas saat pertama dibuka. */
export function AstrolabeButton() {
  const world = useJejak((s) => s.world)
  const opened = useJejak((s) => s.dialog === 'astrolabe')
  const openDialog = useJejak((s) => s.openDialog)
  return (
    <>
      <button type="button" className="astro-open" data-visible={world === BAGHDAD_WORLD ? 'true' : 'false'} tabIndex={world === BAGHDAD_WORLD ? 0 : -1} onClick={() => openDialog('astrolabe')}>
        {t('astro.open')}
      </button>
      {opened && (
        <Suspense fallback={null}>
          <AstrolabeDialog />
        </Suspense>
      )}
    </>
  )
}
