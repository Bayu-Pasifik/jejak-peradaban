import { create } from 'zustand'
import { QUALITY_ORDER, initialQuality, loadQualityMode, minQuality, saveQualityMode, type Quality, type QualityMode } from '../lib/motion'

interface JejakState {
  progress: number // 0..1 seluruh perjalanan
  world: number // indeks dunia aktif
  audio: boolean
  ready: boolean
  quality: Quality
  qualityMode: QualityMode // pilihan pengguna
  qualityCeiling: Quality // batas atas otomatis dari GPU dan perangkat
  setProgress: (p: number) => void
  setWorld: (w: number) => void
  setReady: () => void
  setQuality: (q: Quality) => void
  lowerQuality: () => void
  raiseQuality: () => void
  setQualityMode: (m: QualityMode) => void
  applyGpuTier: (t: Quality) => void
  toggleAudio: () => void
}

const startMode = loadQualityMode()
const startCeiling = initialQuality()
const idx = (q: Quality) => QUALITY_ORDER.indexOf(q)

export const useJejak = create<JejakState>((set, get) => ({
  progress: 0,
  world: 0,
  audio: false,
  ready: false,
  quality: startMode === 'auto' ? startCeiling : startMode,
  qualityMode: startMode,
  qualityCeiling: startCeiling,
  setProgress: (progress) => set({ progress }),
  setWorld: (world) => set((s) => (s.world === world ? s : { world })),
  setReady: () => set({ ready: true }),
  setQuality: (quality) => set({ quality }),
  // Penyesuaian otomatis hanya berlaku bila pengguna memilih "Otomatis".
  lowerQuality: () => set((s) => (s.qualityMode !== 'auto' ? s : { quality: QUALITY_ORDER[Math.min(QUALITY_ORDER.length - 1, idx(s.quality) + 1)] })),
  raiseQuality: () => set((s) => (s.qualityMode !== 'auto' || idx(s.quality) <= idx(s.qualityCeiling) ? s : { quality: QUALITY_ORDER[idx(s.quality) - 1] })),
  setQualityMode: (qualityMode) => {
    saveQualityMode(qualityMode)
    set((s) => ({ qualityMode, quality: qualityMode === 'auto' ? s.qualityCeiling : qualityMode }))
  },
  // Hasil deteksi GPU. Perangkat yang sudah dibatasi tebakan awal (ponsel, hemat data, memori kecil) tidak dinaikkan;
  // desktop biasa memakai tier GPU penuh (bisa naik ke ultra atau turun).
  applyGpuTier: (tier) => {
    const base = get().qualityCeiling
    const ceiling = idx(base) <= idx('high') ? tier : minQuality(base, tier)
    set((s) => ({ qualityCeiling: ceiling, quality: s.qualityMode === 'auto' ? ceiling : s.quality }))
  },
  toggleAudio: () => set((s) => ({ audio: !s.audio })),
}))
