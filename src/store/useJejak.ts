import { create } from 'zustand'
import { QUALITY_ORDER, initialQuality, type Quality } from '../lib/motion'

interface JejakState {
  progress: number // 0..1 seluruh perjalanan
  world: number // indeks dunia aktif
  audio: boolean
  ready: boolean
  quality: Quality
  setProgress: (p: number) => void
  setWorld: (w: number) => void
  setReady: () => void
  setQuality: (q: Quality) => void
  lowerQuality: () => void
  toggleAudio: () => void
}

export const useJejak = create<JejakState>((set) => ({
  progress: 0,
  world: 0,
  audio: false,
  ready: false,
  quality: initialQuality(),
  setProgress: (progress) => set({ progress }),
  setWorld: (world) => set((s) => (s.world === world ? s : { world })),
  setReady: () => set({ ready: true }),
  setQuality: (quality) => set({ quality }),
  lowerQuality: () => set((s) => ({ quality: QUALITY_ORDER[Math.min(QUALITY_ORDER.length - 1, QUALITY_ORDER.indexOf(s.quality) + 1)] })),
  toggleAudio: () => set((s) => ({ audio: !s.audio })),
}))
