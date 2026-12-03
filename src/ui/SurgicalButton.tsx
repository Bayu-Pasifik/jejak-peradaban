import { lazy, Suspense } from 'react'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

const SurgicalDialog = lazy(() => import('./SurgicalDialog'))
/** Indeks dunia Cordoba dan Granada pada penomoran dua belas dunia. */
export const CORDOBA_WORLD = 4

/** Tombol interlude alat bedah az-Zahrawi (hanya di dunia Cordoba) dan dialognya, dimuat malas saat pertama dibuka. */
export function SurgicalButton() {
  const world = useJejak((s) => s.world)
  const opened = useJejak((s) => s.dialog === 'surgical')
  const openDialog = useJejak((s) => s.openDialog)
  const on = world === CORDOBA_WORLD
  return (
    <>
      <button type="button" className="astro-open surg-open" data-visible={on ? 'true' : 'false'} tabIndex={on ? 0 : -1} onClick={() => openDialog('surgical')}>
        {t('surg.open')}
      </button>
      {opened && (
        <Suspense fallback={null}>
          <SurgicalDialog />
        </Suspense>
      )}
    </>
  )
}
