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
