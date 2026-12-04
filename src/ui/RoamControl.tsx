import { useEffect, useRef } from 'react'
import { useJejak } from '../store/useJejak'
import { ROAM, roam, roamInput } from '../world/roam'
import { t } from '../i18n'

const KEYS: Record<string, 'f' | 'b' | 'l' | 'r'> = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r' }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const coarse = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** Tombol dan kontrol mode Jalan Bebas (prototipe di dunia yang punya konfigurasi ROAM): WASD/panah, seret untuk menoleh, tongkat sentuh. */
export function RoamControl() {
  const mode = useJejak((s) => s.mode)
  const world = useJejak((s) => s.world)
  const setMode = useJejak((s) => s.setMode)
  const roaming = mode === 'roam'
  const supported = !!ROAM[world]
  const pad = useRef<HTMLDivElement>(null)
  const nub = useRef<HTMLDivElement>(null)

  // pindah dunia di tengah jalan-jalan: kembali ke tur
  useEffect(() => {
    if (roaming && !supported) setMode('journey')
  }, [roaming, supported, setMode])

  useEffect(() => {
    if (!roaming) return
    const reset = () => Object.assign(roamInput, { f: 0, b: 0, l: 0, r: 0, run: false, joyX: 0, joyY: 0 })
    reset()
    const key = (down: boolean) => (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toLowerCase()
      if (down && k === 'escape' && useJejak.getState().dialog === 'none') return setMode('journey')
      if (k === 'shift') roamInput.run = down
      const dir = KEYS[k]
      if (!dir) return
      roamInput[dir] = down ? 1 : 0
      if (down) e.preventDefault()
    }
    const kd = key(true)
    const ku = key(false)
    let drag: { x: number; y: number; id: number } | null = null
    const down = (e: PointerEvent) => {
      if (!(e.target instanceof HTMLCanvasElement)) return
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    }
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      roam.yaw -= (e.clientX - drag.x) * 0.0045
      roam.pitch = clamp(roam.pitch - (e.clientY - drag.y) * 0.003, -1.1, 1.1)
      drag.x = e.clientX
      drag.y = e.clientY
    }
    const up = (e: PointerEvent) => { if (drag && e.pointerId === drag.id) drag = null }
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    window.addEventListener('blur', reset)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('blur', reset)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      reset()
    }
  }, [roaming, setMode])

  // tongkat sentuh
  useEffect(() => {
    const el = pad.current
    if (!roaming || !el) return
    let id = -1
    const R = 48
    const set = (e: PointerEvent) => {
      const b = el.getBoundingClientRect()
      const dx = e.clientX - (b.left + b.width / 2)
      const dy = e.clientY - (b.top + b.height / 2)
      const m = Math.hypot(dx, dy) || 1
      const k = Math.min(1, m / R)
      roamInput.joyX = (dx / m) * k
      roamInput.joyY = (-dy / m) * k
      roamInput.run = k > 0.95
      if (nub.current) nub.current.style.transform = `translate(${(dx / m) * k * R}px, ${(dy / m) * k * R}px)`
    }
    const down = (e: PointerEvent) => { id = e.pointerId; el.setPointerCapture(id); set(e) }
    const move = (e: PointerEvent) => { if (e.pointerId === id) set(e) }
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      roamInput.joyX = roamInput.joyY = 0
      roamInput.run = false
      if (nub.current) nub.current.style.transform = 'translate(0,0)'
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', end)
      el.removeEventListener('pointercancel', end)
    }
  }, [roaming])

  if (!supported && !roaming) return null
  return (
    <>
      <button type="button" className="roam-btn" aria-pressed={roaming} onClick={() => setMode(roaming ? 'journey' : 'roam')}>
        {roaming ? t('roam.off') : t('roam.on')}
      </button>
      {roaming && <p className="roam-hint">{coarse() ? t('roam.hintTouch') : t('roam.hint')}</p>}
      {roaming && coarse() && (
        <div ref={pad} className="roam-pad" aria-hidden="true">
          <div ref={nub} className="roam-nub" />
        </div>
      )}
    </>
  )
}
