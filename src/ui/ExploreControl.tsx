import { useEffect } from 'react'
import { input } from '../lib/input'
import { EXPLORE_LIMITS } from '../world/WorldController'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

/** Tombol mode Jelajah dan penanganan seret/roda untuk orbit terbatas (T8.3). */
export function ExploreControl() {
  const mode = useJejak((s) => s.mode)
  const setMode = useJejak((s) => s.setMode)
  const explore = mode === 'explore'

  useEffect(() => {
    input.yaw = input.pitch = 0
    input.zoom = 1
    if (!explore) return
    let drag: { x: number; y: number; id: number } | null = null
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
    const down = (e: PointerEvent) => {
      if (!(e.target instanceof HTMLCanvasElement)) return
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    }
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      input.yaw = clamp(input.yaw - (e.clientX - drag.x) * 0.005, -EXPLORE_LIMITS.yaw, EXPLORE_LIMITS.yaw)
      input.pitch = clamp(input.pitch + (e.clientY - drag.y) * 0.003, EXPLORE_LIMITS.pitch[0], EXPLORE_LIMITS.pitch[1])
      drag.x = e.clientX
      drag.y = e.clientY
    }
    const up = () => { drag = null }
    const wheel = (e: WheelEvent) => {
      if (!(e.target instanceof HTMLCanvasElement)) return
      input.zoom = clamp(input.zoom * (1 + Math.sign(e.deltaY) * 0.06), EXPLORE_LIMITS.zoom[0], EXPLORE_LIMITS.zoom[1])
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && useJejak.getState().dialog === 'none') setMode('journey')
    }
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
    }
  }, [explore, setMode])

  if (mode === 'roam') return null
  return (
    <>
      <button type="button" className="explore-btn" aria-pressed={explore} onClick={() => setMode(explore ? 'journey' : 'explore')}>
        {explore ? t('explore.off') : t('explore.on')}
      </button>
      {explore && <p className="explore-hint">{t('explore.hint')}</p>}
    </>
  )
}
