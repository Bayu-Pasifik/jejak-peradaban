import { useEffect, useRef } from 'react'
import { WORLD_COUNT } from '../lib/worlds'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'

/** Tinggi halaman: sekitar 4 layar per dunia (SCOPE-V2 §5). */
export const PAGES = WORLD_COUNT * 4

/** Layer scroll native di atas canvas. Mengisi `input.scroll`, dunia aktif, dan progres. */
export function ScrollLayer() {
  const ref = useRef<HTMLDivElement>(null)
  const setProgress = useJejak((s) => s.setProgress)
  const setWorld = useJejak((s) => s.setWorld)

  useEffect(() => {
    const el = ref.current!
    input.el = el
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight
      const p = max > 0 ? el.scrollTop / max : 0
      input.scroll = p
      setProgress(p)
      setWorld(Math.min(WORLD_COUNT - 1, Math.floor(p * WORLD_COUNT)))
    }
    const onMove = (e: PointerEvent) => {
      input.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      input.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove)
    onScroll()
    el.focus({ preventScroll: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
    }
  }, [setProgress, setWorld])

  return (
    <div ref={ref} className="scroll-layer" tabIndex={0} role="region" aria-label="Gulir atau tekan panah untuk menjelajah; tombol angka melompat antar dunia">
      <div style={{ height: `${PAGES * 100}vh` }} />
    </div>
  )
}
