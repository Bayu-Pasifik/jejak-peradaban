export const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tingkat kualitas (ARCHITECTURE §6). */
export type Quality = 'ultra' | 'high' | 'medium' | 'low'
export const QUALITY_ORDER: Quality[] = ['ultra', 'high', 'medium', 'low']
export const DPR: Record<Quality, [number, number]> = { ultra: [1, 2], high: [1, 1.5], medium: [1, 1.25], low: [1, 1] }
/** Anggaran segitiga tampil per frame setelah LOD dan culling. */
export const TRIANGLE_BUDGET: Record<Quality, number> = { ultra: 4_000_000, high: 2_500_000, medium: 1_200_000, low: 400_000 }

/** Tebakan awal; PerformanceMonitor menurunkan atau menaikkan sesudahnya. */
export function initialQuality(): Quality {
  if (typeof window === 'undefined') return 'high'
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return 'low'
  const small = window.innerWidth < 760 || window.matchMedia('(pointer: coarse)').matches
  const memory = nav.deviceMemory ?? 8
  const cores = nav.hardwareConcurrency ?? 8
  if (small) return memory <= 4 ? 'low' : 'medium'
  if (memory <= 4 || cores <= 4) return 'medium'
  return 'high'
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
