import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

/** Peringatan sensitivitas gerak (T9.1): tampil sekali di awal perjalanan; pilihan disimpan. */
export function MotionNotice() {
  const ready = useJejak((s) => s.ready)
  const ack = useJejak((s) => s.motionAck)
  const atStart = useJejak((s) => s.progress < 0.02)
  const reduced = useJejak((s) => s.reducedMotion)
  const setMotionPref = useJejak((s) => s.setMotionPref)
  const ackMotion = useJejak((s) => s.ackMotion)
  if (!ready || ack || !atStart || reduced) return null
  return (
    <div className="motion-notice" role="region" aria-labelledby="motion-title">
      <strong id="motion-title">{t('motion.title')}</strong>
      {t('motion.body')}
      <div className="row">
        <button type="button" onClick={() => { setMotionPref('reduce'); ackMotion() }}>{t('motion.reduce')}</button>
        <button type="button" onClick={ackMotion}>{t('motion.continue')}</button>
      </div>
    </div>
  )
}
