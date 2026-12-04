import { lazy, Suspense } from 'react'
import { useJejak } from '../store/useJejak'
import { t, type MessageKey } from '../i18n'
import { INTERLUDE_IDS, INTERLUDES, isInterlude } from './interludes'

const InterludeDialog = lazy(() => import('./InterludeDialog'))

/** Tombol interlude 3D (kamera obscura, jam air, kompas) menurut dunia aktif dan dialog generiknya, dimuat malas saat pertama dibuka. */
export function InterludeButton() {
  const world = useJejak((s) => s.world)
  const opened = useJejak((s) => isInterlude(s.dialog))
  const openDialog = useJejak((s) => s.openDialog)
  return (
    <>
      {INTERLUDE_IDS.map((id) => {
        const on = world === INTERLUDES[id].world
        return (
          <button key={id} type="button" className="astro-open surg-open" data-interlude={id} data-visible={on ? 'true' : 'false'} tabIndex={on ? 0 : -1} onClick={() => openDialog(id)}>
            {t(`int.${id}.open` as MessageKey)}
          </button>
        )
      })}
      {opened && (
        <Suspense fallback={null}>
          <InterludeDialog />
        </Suspense>
      )}
    </>
  )
}
