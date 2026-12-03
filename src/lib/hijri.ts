import type { Era } from '../data/schema'

/**
 * Perkiraan tahun Hijriah dari tahun Masehi: (M − 621,5643) × 1,030684. Galat sekitar ±1 tahun karena
 * tahun Hijriah qamariyah; cukup untuk rel garis waktu. Selalu tampilkan dengan tanda "≈".
 * Sebelum Hijrah dinyatakan "SH" (sebelum Hijrah).
 */
export function hijriYear(ce: number): number {
  return (ce - 621.5643) * 1.030684
}

export function formatHijri(ce: number): string {
  const y = hijriYear(ce)
  if (y <= 0) return `${Math.max(1, Math.round(-y))} SH`
  return `${Math.max(1, Math.round(y))} H`
}

/** Rentang era dalam Hijriah, misalnya "≈ 54 SH–12 SH" atau "≈ 132–656 H". */
export function formatEraHijri(e: Era): string {
  const a = formatHijri(e.from)
  const b = formatHijri(e.to)
  if (a === b) return `≈ ${a}`
  // sama-sama H atau sama-sama SH: sebut satuan sekali di akhir
  const [na, ua] = a.split(' ')
  const [nb, ub] = b.split(' ')
  return ua === ub ? `≈ ${na}–${nb} ${ua}` : `≈ ${a}–${b}`
}
