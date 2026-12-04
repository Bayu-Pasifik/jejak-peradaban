import { WORLDS } from '../lib/worlds'
import { locate } from './locate'

/** Perhentian tersebar merata di rentang ini di dalam tiap dunia (t lokal), menyisakan ruang untuk portal. */
export const STOP_RANGE: [number, number] = [0.2, 0.8]
/** Jarak (satuan t) dari perhentian yang masih ditarik magnet. */
export const MAGNET_RADIUS = 0.045
/** Jarak (satuan t) dari perhentian tempat panel naratif tampil. */
export const PANEL_WINDOW = 0.09

export interface StopRef {
  world: number
  index: number
  /** Posisi lokal 0..1 di dunia. */
  t: number
  /** Progres global 0..1. */
  p: number
}

export function stopT(count: number, index: number): number {
  const [a, b] = STOP_RANGE
  return count <= 1 ? (a + b) / 2 : a + ((b - a) * index) / (count - 1)
}

export function stopsOf(world: number): StopRef[] {
  const n = WORLDS[world]?.data.stops.length ?? 0
  return Array.from({ length: n }, (_, index) => {
    const t = stopT(n, index)
    return { world, index, t, p: (world + t) / WORLDS.length }
  })
}

/** Perhentian terdekat di dunia tempat `progress` berada, beserta jarak dalam satuan t. Null bila dunia tanpa perhentian. */
export function nearestStop(progress: number): (StopRef & { dist: number }) | null {
  const { world, t } = locate(progress)
  let best: (StopRef & { dist: number }) | null = null
  for (const s of stopsOf(world)) {
    const dist = Math.abs(s.t - t)
    if (!best || dist < best.dist) best = { ...s, dist }
  }
  return best
}

/** Progres tujuan tarikan magnet, atau null bila tidak perlu bergerak (jauh dari perhentian atau sudah tepat). */
export function magnetTarget(progress: number, radius = MAGNET_RADIUS): number | null {
  const s = nearestStop(progress)
  if (!s || s.dist > radius || s.dist < 0.002) return null
  return s.p
}

/** Kunci perhentian yang panelnya tampil ("dunia:indeks"), atau string kosong. Dipakai agar komponen hanya render ulang saat berganti. */
export function activeStopKey(progress: number, window = PANEL_WINDOW): string {
  const s = nearestStop(progress)
  return s && s.dist <= window ? `${s.world}:${s.index}` : ''
}
