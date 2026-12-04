import { lazy, Suspense } from 'react'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

const CardsDialog = lazy(() => import('./CardsDialog'))

/** Tombol kartu tokoh dan karya (T8.4) dan dialognya, dimuat malas saat pertama dibuka. */
export function CardsButton() {
  const opened = useJejak((s) => s.dialog === 'cards')
  const openDialog = useJejak((s) => s.openDialog)
  return (
    <>
      <button type="button" className="cards-btn" onClick={() => openDialog('cards')}>{t('cards.open')}</button>
      {opened && (
        <Suspense fallback={null}>
          <CardsDialog />
        </Suspense>
      )}
    </>
  )
}
