/** Dua belas dunia (SCOPE-V2 §2). Konten naskah ada di data/worlds.json (T0.6); ini hanya kerangka navigasi dan tema. */
export interface WorldMeta {
  id: number
  slug: string
  name: string
  era: string
  /** Warna latar dan langit placeholder sampai adegan asli ada. */
  sky: string
  ground: string
}

export const WORLDS: WorldMeta[] = [
  { id: 0, slug: 'makkah-awal', name: 'Makkah menjelang kenabian', era: 'sekitar 570–610 M', sky: '#0b1020', ground: '#3a2e22' },
  { id: 1, slug: 'wahyu-madinah', name: 'Wahyu dan Madinah', era: '610–632 M', sky: '#1a2540', ground: '#4a3a2a' },
  { id: 2, slug: 'khulafa-umayyah', name: 'Khulafaur Rasyidin dan Umayyah', era: '632–750 M', sky: '#d9b86a', ground: '#b59a6a' },
  { id: 3, slug: 'baghdad', name: 'Baghdad', era: '750–1258 M', sky: '#3a2a38', ground: '#5a3d2b' },
  { id: 4, slug: 'cordoba', name: 'Cordoba dan Granada', era: '756–1492 M', sky: '#e0a860', ground: '#7a5a42' },
  { id: 5, slug: 'kairo-fez', name: 'Kairo dan Fez', era: '859–1500-an M', sky: '#d8c49a', ground: '#a88c64' },
  { id: 6, slug: 'samarkand', name: 'Samarkand', era: '1370–1500 M', sky: '#1d3a5f', ground: '#6b5a40' },
  { id: 7, slug: 'istanbul', name: 'Istanbul', era: '1453–1700-an M', sky: '#6b7a8c', ground: '#58534c' },
  { id: 8, slug: 'isfahan-agra', name: 'Isfahan dan Agra', era: '1500–1700-an M', sky: '#7fb0c8', ground: '#8a7a5a' },
  { id: 9, slug: 'nusantara', name: 'Nusantara', era: 'abad 13–19 M', sky: '#4a7a6a', ground: '#3a4a2e' },
  { id: 10, slug: 'pembaharuan', name: 'Pembaharuan dan Kemerdekaan', era: 'abad 19–20 M', sky: '#8a8a8a', ground: '#4a4a46' },
  { id: 11, slug: 'dunia-kini', name: 'Dunia Hari Ini', era: 'abad 21 M', sky: '#20304a', ground: '#2a2a30' },
]

export const WORLD_COUNT = WORLDS.length
