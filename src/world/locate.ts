import { WORLD_COUNT } from '../lib/worlds'

export interface Located {
  /** Indeks dunia aktif. */
  world: number
  /** Posisi di dalam dunia itu, 0..1. */
  t: number
}

/** Petakan progres seluruh perjalanan (0..1) ke dunia dan posisi lokal. Tiap dunia mendapat porsi sama. */
export function locate(progress: number, count = WORLD_COUNT): Located {
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0))
  const x = p * count
  const world = Math.min(count - 1, Math.floor(x))
  return { world, t: Math.min(1, x - world) }
}

/** Redaman eksponensial yang tidak bergantung laju frame. */
export function damp(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dt))
}

/** Lebar zona portal di tiap sisi batas dunia, dalam satuan t (0..1 per dunia). */
export const PORTAL_WIDTH = 0.08

/**
 * Kekuatan portal 0..1 menurut progres seluruh perjalanan: 1 tepat di batas antardunia, 0 di luar zona.
 * Tidak ada portal di awal (p=0) dan akhir (p=1) perjalanan.
 */
export function portalStrength(progress: number, count = WORLD_COUNT, width = PORTAL_WIDTH): number {
  const x = Math.min(1, Math.max(0, progress)) * count
  const k = Math.round(x)
  if (k <= 0 || k >= count) return 0
  const d = Math.abs(x - k)
  if (d >= width) return 0
  const s = 1 - d / width
  return s * s * (3 - 2 * s) // smoothstep
}
