import type { Quality } from '../lib/motion'

/**
 * Ambang jarak ke tingkat lebih kasar, dinyatakan dalam kelipatan radius objek: [LOD0→1, LOD1→2, LOD2→3].
 * Tier lebih tinggi memakai detail tinggi lebih jauh.
 */
export const LOD_DISTANCES: Record<Quality, [number, number, number]> = {
  ultra: [7, 16, 34],
  high: [5, 11, 24],
  medium: [4, 8, 18],
  low: [3, 6, 12],
}

/** Tingkat LOD paling halus yang boleh dipakai pada tiap tier (low tidak pernah memakai LOD0). */
export const LOD_MIN_LEVEL: Record<Quality, number> = { ultra: 0, high: 0, medium: 0, low: 1 }

/** Tingkat LOD paling halus yang muat dalam anggaran: indeks pertama dengan jumlah segitiga ≤ anggaran, atau yang terkasar. */
export function budgetLevel(triangles: readonly number[], budget: number): number {
  const i = triangles.findIndex((n) => n <= budget)
  return i === -1 ? triangles.length - 1 : i
}

/** Bagian anggaran per frame yang boleh dipakai satu objek unggulan. */
export const LOD_BUDGET_SHARE = 0.6

/** Lebar pita histeresis (pecahan dari ambang) agar tingkat tidak berkedip di sekitar ambang. */
export const LOD_HYSTERESIS = 0.12

/**
 * Pilih tingkat LOD untuk `distance`. Turun ke tingkat lebih kasar hanya bila melewati ambang × (1 + h);
 * naik ke lebih halus hanya bila di bawah ambang × (1 − h).
 */
export function pickLod(distance: number, thresholds: readonly number[], current: number, hysteresis = LOD_HYSTERESIS, minLevel = 0): number {
  const max = thresholds.length
  let lv = Math.min(max, Math.max(minLevel, current))
  while (lv < max && distance > thresholds[lv] * (1 + hysteresis)) lv++
  while (lv > minLevel && distance < thresholds[lv - 1] * (1 - hysteresis)) lv--
  return lv
}
