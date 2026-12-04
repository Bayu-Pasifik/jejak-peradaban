import { useEffect } from 'react'
import { useJejak } from '../store/useJejak'
import * as mixer from '../audio/mixer'
import { t } from '../i18n'

/** Tombol suara dan penghubung store ke mixer. Mulai senyap; bunyi baru dibuat setelah pengguna menyalakannya (T8.1). */
export function SoundControl() {
  const muted = useJejak((s) => s.muted)
  const volume = useJejak((s) => s.volume)
  const world = useJejak((s) => s.world)
  const setMuted = useJejak((s) => s.setMuted)
  const markStarted = useJejak((s) => s.markAudioStarted)

  useEffect(() => {
    mixer.setVolume(volume)
  }, [volume])
  useEffect(() => {
    mixer.setWorld(world)
  }, [world])
  useEffect(() => {
    mixer.setMuted(muted)
  }, [muted])
  useEffect(() => {
    const on = () => mixer.suspend(document.hidden)
    document.addEventListener('visibilitychange', on)
    ;(window as unknown as { __audio: () => unknown }).__audio = mixer.debug
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  return (
    <button
      type="button"
      className="sound-btn"
      aria-pressed={!muted}
      aria-label={muted ? t('sound.on') : t('sound.off')}
      onClick={() => {
        if (muted) markStarted()
        setMuted(!muted)
      }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />}
      </svg>
      <span>{muted ? t('sound.label.off') : t('sound.label.on')}</span>
    </button>
  )
}
