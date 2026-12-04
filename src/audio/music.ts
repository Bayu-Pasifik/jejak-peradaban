/**
 * Backsound instrumental per dunia (revisi audio). Trek dibuat sendiri dengan ACE-Step 1.5 lewat ComfyUI (comfy/music.mjs): tanpa vokal,
 * tanpa Al-Qur'an, tanpa azan (DECISIONS K3). Dua elemen audio bergantian agar pergantian dunia berupa crossfade; berkas baru diunduh
 * setelah pengguna menyalakan suara. Volume mengikuti slider suara dan bisu.
 */
export const TRACK_OF = ['makkah', 'wahyu', 'levant', 'baghdad', 'cordoba', 'kairo', 'samarkand', 'istanbul', 'samarkand', 'nusantara', 'modern', 'modern'] as const
const MUSIC_GAIN = 0.55
const FADE_S = 2.5

interface Slot {
  el: HTMLAudioElement
  name: string
  level: number
  target: number
}
const slots: Slot[] = []
let timer = 0
let last = 0

const url = (n: string) => `${import.meta.env.BASE_URL}audio/${n}.mp3`

function slotFor(name: string): Slot {
  let s = slots.find((x) => x.name === name)
  if (s) return s
  const el = new Audio(url(name))
  el.loop = true
  el.preload = 'auto'
  el.volume = 0
  s = { el, name, level: 0, target: 0 }
  slots.push(s)
  return s
}

function tick() {
  const now = performance.now()
  const dt = Math.min(0.2, (now - last) / 1000)
  last = now
  let busy = false
  for (const s of slots) {
    const d = s.target - s.level
    if (Math.abs(d) > 0.001) {
      s.level += Math.sign(d) * Math.min(Math.abs(d), (dt / FADE_S) * MUSIC_GAIN)
      busy = true
    } else s.level = s.target
    s.el.volume = Math.min(1, Math.max(0, s.level))
    if (s.level === 0 && s.target === 0 && !s.el.paused) s.el.pause()
  }
  if (!busy) {
    clearInterval(timer)
    timer = 0
  }
}

/** Atur trek yang terdengar: `world` aktif, `audible` bila suara menyala; `volume` 0..1. */
export function updateMusic(world: number, audible: boolean, volume: number) {
  if (typeof window === 'undefined') return
  const want = audible ? TRACK_OF[world] ?? 'modern' : null
  if (!want && !slots.length) return
  for (const s of slots) s.target = s.name === want ? volume * MUSIC_GAIN : 0
  if (want) {
    const s = slotFor(want)
    s.target = volume * MUSIC_GAIN
    if (s.el.paused) void s.el.play().catch(() => undefined)
  }
  if (!timer) {
    last = performance.now()
    timer = window.setInterval(tick, 100)
  }
}

/** Jeda semua trek seketika (tab tersembunyi). */
export function pauseMusic() {
  for (const s of slots) if (!s.el.paused) s.el.pause()
}

export function musicDebug() {
  return slots.map((s) => ({ name: s.name, level: +s.level.toFixed(3), paused: s.el.paused }))
}
