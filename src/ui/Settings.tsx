import { useEffect, useRef } from 'react'
import { QUALITY_ORDER, type MotionPref, type QualityMode } from '../lib/motion'
import { useJejak } from '../store/useJejak'
import { t, type MessageKey } from '../i18n'

const MODES: QualityMode[] = ['auto', ...QUALITY_ORDER]

/** Tombol dan dialog pengaturan kualitas (Otomatis atau tier tetap, disimpan di peramban). */
export function Settings() {
  const open = useJejak((s) => s.dialog === 'settings')
  const openDialog = useJejak((s) => s.openDialog)
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)
  const mode = useJejak((s) => s.qualityMode)
  const quality = useJejak((s) => s.quality)
  const setMode = useJejak((s) => s.setQualityMode)
  const motionPref = useJejak((s) => s.motionPref)
  const setMotionPref = useJejak((s) => s.setMotionPref)
  const volume = useJejak((s) => s.volume)
  const setVolume = useJejak((s) => s.setVolume)

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <>
      <button type="button" className="footer-link" onClick={() => openDialog('settings')}>{t('settings.button')}</button>
      <dialog ref={dlg} className="credits" onClose={() => useJejak.getState().dialog === 'settings' && closeDialog()} aria-labelledby="settings-title">
        <h2 id="settings-title">{t('settings.title')}</h2>
        <fieldset className="quality-options">
          <legend className="sr-only">{t('settings.title')}</legend>
          {MODES.map((m) => (
            <label key={m}>
              <input type="radio" name="quality" value={m} checked={mode === m} onChange={() => setMode(m)} />
              {t(`quality.${m}` as MessageKey)}
            </label>
          ))}
        </fieldset>
        <fieldset className="quality-options">
          <legend>{t('motion.setting')}</legend>
          {(['auto', 'reduce', 'full'] as MotionPref[]).map((m) => (
            <label key={m}>
              <input type="radio" name="motion" value={m} checked={motionPref === m} onChange={() => setMotionPref(m)} />
              {t((m === 'auto' ? 'motion.auto' : m === 'reduce' ? 'motion.reduceOpt' : 'motion.full') as MessageKey)}
            </label>
          ))}
        </fieldset>
        <p>{t('settings.current', { q: t(`quality.${quality}` as MessageKey) })}</p>
        <p className="credits-note">{t('settings.note')}</p>
        <label className="volume-row">
          {t('sound.volume')}
          <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
        </label>
        <p className="credits-note">{t('sound.note')}</p>
        <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
      </dialog>
    </>
  )
}
