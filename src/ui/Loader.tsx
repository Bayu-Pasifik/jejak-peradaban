import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

export function Loader() {
  const { progress, active, total } = useProgress()
  const setReady = useJejak((s) => s.setReady)
  const idle = !active && total === 0 // belum ada aset yang diminta (placeholder prosedural)
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')

  useEffect(() => {
    if ((progress < 100 && !idle) || phase !== 'loading') return
    const t = setTimeout(() => {
      setPhase('leaving')
      setReady()
    }, 400)
    return () => clearTimeout(t)
  }, [progress, idle, phase, setReady])

  // pengaman: jangan menahan pengunjung bila ada aset yang gagal dimuat
  useEffect(() => {
    const t = setTimeout(() => {
      setPhase((p) => (p === 'loading' ? 'leaving' : p))
      setReady()
    }, 12000)
    return () => clearTimeout(t)
  }, [setReady])

  if (phase === 'gone') return null
  return (
    <div className={`loader ${phase === 'leaving' ? 'leaving' : ''}`} onAnimationEnd={() => phase === 'leaving' && setPhase('gone')} role="status" aria-live="polite">
      <div className="loader-title">{t('app.title')}</div>
      <div className="loader-label">{t('loader.label')}</div>
      <div className="loader-bar"><i style={{ transform: `scaleX(${Math.max(0.04, progress / 100)})` }} /></div>
    </div>
  )
}
