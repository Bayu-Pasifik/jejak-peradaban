import { useEffect, useRef } from 'react'
import { WORLD_COUNT } from '../lib/worlds'
import { input, jumpTo } from '../lib/input'
import { magnetTarget } from '../world/stops'
import { hashFor, parseHash } from '../world/route'
import { jumpToWorld } from './TimelineRail'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

/** Tinggi halaman: sekitar 4 layar per dunia (SCOPE-V2 §5). */
export const PAGES = WORLD_COUNT * 4

/** Layer scroll native di atas canvas. Mengisi `input.scroll`, dunia aktif, dan progres. */
export function ScrollLayer() {
  const ref = useRef<HTMLDivElement>(null)
  const setProgress = useJejak((s) => s.setProgress)
  const mode = useJejak((s) => s.mode)

  useEffect(() => {
    const el = ref.current!
    input.el = el
    let idle: ReturnType<typeof setTimeout> | undefined
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight
      const p = max > 0 ? el.scrollTop / max : 0
      input.scroll = p
      setProgress(p)
      // magnet: setelah gulir berhenti sebentar, tarik ke perhentian terdekat bila cukup dekat
      clearTimeout(idle)
      idle = setTimeout(() => {
        // lompatan terprogram (rel, hotspot) tidak boleh dibelokkan magnet di tengah jalan; batal bila terhenti lama atau pengguna menyela
        const j = input.jump
        if (j) {
          if (Math.abs(p - j.p) < 0.003 || performance.now() - j.at > 10000) input.jump = null
          else return
        }
        const target = magnetTarget(p)
        if (target !== null) jumpTo(target)
      }, 420)
    }
    const cancelJump = () => { input.jump = null }
    el.addEventListener('wheel', cancelJump, { passive: true })
    el.addEventListener('touchstart', cancelJump, { passive: true })
    const onMove = (e: PointerEvent) => {
      input.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      input.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    // Tautan langsung: #/dunia/N membuka dunia itu tanpa terbang melewati dunia lain.
    const initial = parseHash(location.hash)
    if (initial !== null) {
      el.scrollTop = ((initial + 0.14) / WORLD_COUNT) * (el.scrollHeight - el.clientHeight)
      input.scroll = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)
      input.snapNext = true
    }
    // Jaga hash tetap sesuai dunia aktif (tanpa menambah riwayat peramban).
    let hashTimer: ReturnType<typeof setTimeout> | undefined
    const unsub = useJejak.subscribe((s, prev) => {
      if (s.world === prev.world) return
      clearTimeout(hashTimer)
      hashTimer = setTimeout(() => history.replaceState(null, '', hashFor(s.world)), 300)
    })
    const onHash = () => {
      const w = parseHash(location.hash)
      if (w !== null && w !== useJejak.getState().world) jumpToWorld(w)
    }
    window.addEventListener('hashchange', onHash)
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove)
    onScroll()
    el.focus({ preventScroll: true })
    return () => {
      clearTimeout(idle)
      clearTimeout(hashTimer)
      unsub()
      window.removeEventListener('hashchange', onHash)
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('wheel', cancelJump)
      el.removeEventListener('touchstart', cancelJump)
      window.removeEventListener('pointermove', onMove)
    }
  }, [setProgress])

  return (
    <div ref={ref} className="scroll-layer" data-explore={mode === 'explore' || mode === 'roam' ? 'true' : 'false'} tabIndex={0} role="region" aria-label={t('scroll.aria')}>
      <div style={{ height: `${PAGES * 100}vh` }} />
    </div>
  )
}
