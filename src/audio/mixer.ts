/**
 * Mixer suara. Satu-satunya sumber bunyi adalah backsound instrumental per dunia hasil ACE-Step (music.ts). Sintesis ambient di peramban
 * (derau, osilator, kicau) sudah dibuang karena terdengar dobel di atas trek hasil generate. Tanpa suara manusia, lantunan, atau azan; DECISIONS K3.
 */
import { musicDebug, pauseMusic, updateMusic } from './music'

let world = 0
let muted = true
let volume = 0.6
let started = false
let hidden = false

function apply() {
  updateMusic(world, started && !muted && !hidden, volume)
}

/** Dipanggil dari gerak pengguna. Mengembalikan true bila suara bisa diputar. */
export function start(): boolean {
  if (typeof window === 'undefined') return false
  started = true
  apply()
  return true
}

export function setMuted(m: boolean) {
  muted = m
  if (!m) started = true
  apply()
}
export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, v))
  apply()
}
export function setWorld(w: number) {
  world = w
  apply()
}
export function suspend(isHidden: boolean) {
  hidden = isHidden
  if (isHidden) pauseMusic()
  else apply()
}
/** Untuk uji: keadaan mixer. */
export function debug() {
  return { state: started ? 'running' : 'none', world, muted, volume, music: musicDebug() }
}
