import { useEffect, useRef } from 'react'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'
import { Settings } from './Settings'

/** Footer kecil: pernyataan non-komersial dan panel kredit (atribusi ESA dan Tanzil). */
export function Footer() {
  const open = useJejak((s) => s.dialog === 'credits')
  const openDialog = useJejak((s) => s.openDialog)
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <>
      <footer className="footer">
        <span>{t('footer.noncommercial')}</span>
        <Settings />
        <button type="button" className="footer-link" onClick={() => openDialog('credits')}>{t('footer.credits')}</button>
      </footer>
      <dialog ref={dlg} className="credits" onClose={() => useJejak.getState().dialog === 'credits' && closeDialog()} aria-labelledby="credits-title">
        <h2 id="credits-title">{t('credits.title')}</h2>
        <p>
          {t('credits.stars')}{' '}
          <a href="https://www.cosmos.esa.int/web/hipparcos" target="_blank" rel="noreferrer">ESA Hipparcos</a>
          {' · '}
          <a href="https://creativecommons.org/licenses/by-nc/3.0/igo/" target="_blank" rel="noreferrer">CC BY-NC 3.0 IGO</a>
        </p>
        <p>
          {t('credits.quran')}{' '}
          <a href="https://tanzil.net" target="_blank" rel="noreferrer">tanzil.net</a>
          {' · '}
          <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>
        </p>
        <p>{t('credits.fonts')}</p>
        <p className="credits-note">{t('credits.note')}</p>
        <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
      </dialog>
    </>
  )
}
