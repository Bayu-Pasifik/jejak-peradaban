import { create } from 'zustand'
import { QUALITY_ORDER, initialQuality, loadQualityMode, minQuality, prefersReducedMotion, saveQualityMode, effectiveReduced, loadMotionAck, loadMotionPref, saveMotionAck, saveMotionPref, type MotionPref, type Quality, type QualityMode } from '../lib/motion'
import { activeStopKey } from '../world/stops'

/** Mode pengalaman: perjalanan terpandu (scroll) atau jelajah bebas (dikerjakan di fase lanjut). */
export type ExperienceMode = 'journey' | 'explore' | 'roam'
/** Dialog modal yang sedang terbuka; hanya satu pada satu waktu. */
export type DialogName = 'none' | 'credits' | 'settings' | 'refs' | 'astrolabe' | 'surgical' | 'piri' | 'obscura' | 'jazari' | 'compass' | 'paper' | 'cards'

interface JejakState {
  // --- nav: posisi dalam perjalanan (nilai per-frame yang halus dibaca lewat `input`, bukan state) ---
  progress: number // 0..1 seluruh perjalanan (scroll mentah)
  world: number // indeks dunia aktif menurut WorldController
  stop: string // kunci perhentian yang panelnya tampil ("dunia:indeks") atau ""
  mode: ExperienceMode
  ready: boolean // aset awal selesai dimuat
  // --- ui ---
  dialog: DialogName
  refsStop: string // perhentian yang rujukannya sedang ditampilkan
  // --- quality ---
  quality: Quality // tier yang sedang dipakai
  qualityMode: QualityMode // pilihan pengguna
  qualityCeiling: Quality // batas atas otomatis dari GPU dan perangkat
  reducedMotion: boolean // efektif: pilihan pengguna atau prefers-reduced-motion, diperbarui langsung
  motionPref: MotionPref // pilihan pengguna (T9.1)
  motionAck: boolean // peringatan gerak sudah dikonfirmasi
  saveData: boolean // pengguna meminta hemat data
  // --- audio (mixer di src/audio/mixer.ts) ---
  muted: boolean
  volume: number // 0..1
  audioStarted: boolean

  setProgress: (p: number) => void
  setWorld: (w: number) => void
  setMode: (m: ExperienceMode) => void
  setReady: () => void
  openDialog: (d: Exclude<DialogName, 'none'>, refsStop?: string) => void
  closeDialog: () => void
  setQuality: (q: Quality) => void
  lowerQuality: () => void
  raiseQuality: () => void
  setQualityMode: (m: QualityMode) => void
  applyGpuTier: (t: Quality) => void
  setMotionPref: (p: MotionPref) => void
  ackMotion: () => void
  setMuted: (m: boolean) => void
  setVolume: (v: number) => void
  markAudioStarted: () => void
}

const startMode = loadQualityMode()
const startCeiling = initialQuality()
const idx = (q: Quality) => QUALITY_ORDER.indexOf(q)
const saveData = typeof navigator !== 'undefined' && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

export const useJejak = create<JejakState>((set, get) => ({
  progress: 0,
  world: 0,
  stop: '',
  mode: 'journey',
  ready: false,
  dialog: 'none',
  refsStop: '',
  quality: startMode === 'auto' ? startCeiling : startMode,
  qualityMode: startMode,
  qualityCeiling: startCeiling,
  reducedMotion: effectiveReduced(loadMotionPref(), prefersReducedMotion()),
  motionPref: loadMotionPref(),
  motionAck: loadMotionAck(),
  saveData,
  muted: true,
  volume: 0.7,
  audioStarted: false,

  setProgress: (progress) => {
    const stop = activeStopKey(progress)
    set((s) => (s.stop === stop ? { progress } : { progress, stop }))
  },
  setWorld: (world) => set((s) => (s.world === world ? s : { world })),
  setMode: (mode) => set({ mode }),
  setReady: () => set({ ready: true }),
  openDialog: (dialog, refsStop) => set((s) => ({ dialog, refsStop: refsStop ?? s.refsStop })),
  closeDialog: () => set({ dialog: 'none' }),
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
  setMotionPref: (motionPref) => {
    saveMotionPref(motionPref)
    set({ motionPref, reducedMotion: effectiveReduced(motionPref, prefersReducedMotion()) })
  },
  ackMotion: () => {
    saveMotionAck()
    set({ motionAck: true })
  },
  setMuted: (muted) => set({ muted }),
  setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
  markAudioStarted: () => set({ audioStarted: true }),
}))

// prefers-reduced-motion berubah saat halaman terbuka (pengaturan sistem): ikuti langsung.
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => useJejak.setState((s) => ({ reducedMotion: effectiveReduced(s.motionPref, e.matches) })))
  const applyMotion = (r: boolean) => { document.documentElement.dataset.motion = r ? 'reduce' : 'full' }
  applyMotion(useJejak.getState().reducedMotion)
  useJejak.subscribe((s, p) => s.reducedMotion !== p.reducedMotion && applyMotion(s.reducedMotion))
}
