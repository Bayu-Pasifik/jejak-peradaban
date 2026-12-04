export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Tingkat kualitas (ARCHITECTURE §6). */
export type Quality = 'ultra' | 'high' | 'medium' | 'low'
export const QUALITY_ORDER: Quality[] = ['ultra', 'high', 'medium', 'low']
/** Pilihan pengguna: tier tetap, atau otomatis. */
export type QualityMode = 'auto' | Quality
const MODE_KEY = 'jp.quality'

export function loadQualityMode(): QualityMode {
  try {
    const v = localStorage.getItem(MODE_KEY)
    return v === 'ultra' || v === 'high' || v === 'medium' || v === 'low' ? v : 'auto'
  } catch {
    return 'auto'
  }
}
export function saveQualityMode(mode: QualityMode) {
  try {
    localStorage.setItem(MODE_KEY, mode)
  } catch {
    /* penyimpanan dinonaktifkan: abaikan */
  }
}
/** Tier yang lebih rendah dari dua (ultra paling tinggi). */
export function minQuality(a: Quality, b: Quality): Quality {
  return QUALITY_ORDER[Math.max(QUALITY_ORDER.indexOf(a), QUALITY_ORDER.indexOf(b))]
}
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

/** Pilihan gerak pengguna (T9.1): ikuti sistem, kurangi, atau penuh. */
export type MotionPref = 'auto' | 'reduce' | 'full'
const MOTION_KEY = 'jp.motion'
const ACK_KEY = 'jp.motionAck'
export function loadMotionPref(): MotionPref {
  try {
    const v = localStorage.getItem(MOTION_KEY)
    return v === 'reduce' || v === 'full' ? v : 'auto'
  } catch {
    return 'auto'
  }
}
export function saveMotionPref(p: MotionPref) {
  try {
    localStorage.setItem(MOTION_KEY, p)
  } catch {
    /* abaikan */
  }
}
export function loadMotionAck(): boolean {
  try {
    return localStorage.getItem(ACK_KEY) === '1'
  } catch {
    return false
  }
}
export function saveMotionAck() {
  try {
    localStorage.setItem(ACK_KEY, '1')
  } catch {
    /* abaikan */
  }
}
export function effectiveReduced(pref: MotionPref, system: boolean): boolean {
  return pref === 'reduce' || (pref === 'auto' && system)
}
