import data from '../data/worlds.json'
import { formatEra, type WorldData } from '../data/schema'

/** Tema placeholder per dunia sampai adegan asli ada (diganti di Fase 3 dan seterusnya). */
const THEME: Record<number, WorldTheme> = {
  0: { sky: '#0b1020', ground: '#3a2e22', sun: '#ffb27a', sunI: 1.1, sunPos: [-8, 5, 6] }, // fajar
  1: { sky: '#1a2540', ground: '#4a3a2a', sun: '#ffd9a0', sunI: 1.8, sunPos: [8, 10, 4] },
  2: { sky: '#d9b86a', ground: '#b59a6a', sun: '#fff0cc', sunI: 2.4, sunPos: [8, 14, 6] },
  3: { sky: '#3a2a38', ground: '#5a3d2b', sun: '#ffb070', sunI: 1.6, sunPos: [-10, 6, 6] }, // senja
  4: { sky: '#e0a860', ground: '#7a5a42', sun: '#ffcf86', sunI: 2.2, sunPos: [12, 6.5, 5] }, // sore, bayangan panjang
  5: { sky: '#d8c49a', ground: '#a88c64', sun: '#ffe3b0', sunI: 2.2, sunPos: [6, 14, 8] },
  6: { sky: '#1d3a5f', ground: '#6b5a40', sun: '#fff4dc', sunI: 2.4, sunPos: [8, 13, 6] },
  7: { sky: '#aebbc8', ground: '#3f5058', sun: '#ffe6c4', sunI: 1.7, sunPos: [9, 5, 5] }, // pagi berkabut (awal dunia); senja ungu di THEME_END
  8: { sky: '#7fb0c8', ground: '#8a7a5a', sun: '#fff0d0', sunI: 2.4, sunPos: [8, 14, 6] },
  9: { sky: '#4a7a6a', ground: '#3a4a2e', sun: '#ffe9c0', sunI: 2.2, sunPos: [6, 12, 8] },
  10: { sky: '#8a8a8a', ground: '#4a4a46', sun: '#e8e8e8', sunI: 1.8, sunPos: [8, 12, 6] },
  11: { sky: '#20304a', ground: '#2a2a30', sun: '#d0dcff', sunI: 1.6, sunPos: [6, 10, 8] },
}

/** Tema akhir dunia yang berganti waktu: tema bergeser dari THEME ke sini sepanjang dunia (t lokal). Istanbul: pagi berkabut menjadi senja ungu. */
export const THEME_END: Record<number, WorldTheme & { fogNear: number; fogFar: number }> = {
  // Makkah: malam berbintang menjadi fajar
  0: { sky: '#d79b78', ground: '#3a2e22', sun: '#ffb27a', sunI: 2.0, sunPos: [-14, 3.2, 6], fogNear: 60, fogFar: 260 },
  1: { sky: '#cfb38a', ground: '#4a3a2a', sun: '#ffe0a8', sunI: 2.2, sunPos: [8, 10, 4], fogNear: 60, fogFar: 260 },
  7: { sky: '#4b3560', ground: '#3f5058', sun: '#ff9d78', sunI: 1.25, sunPos: [-10, 3.2, -4], fogNear: 40, fogFar: 140 },
}
/** Kabut awal dunia berganti waktu (dekat dan jauh); lainnya memakai bawaan lingkungan. */
/** Rentang t lokal tempat tema bergeser (bawaan 0,1–0,92). Makkah: malam bertahan lama, fajar baru di akhir. */
export const THEME_RANGE: Record<number, [number, number]> = { 0: [0.5, 1.0], 1: [0.2, 0.5] }
export const FOG_START: Record<number, [number, number]> = { 0: [40, 200], 1: [40, 200], 7: [22, 120] }

export interface WorldTheme {
  sky: string
  ground: string
  /** Warna dan kekuatan cahaya matahari, serta arahnya. */
  sun: string
  sunI: number
  sunPos: [number, number, number]
}

export interface WorldMeta extends WorldTheme {
  id: number
  slug: string
  name: string
  era: string
  labels: string[]
  data: WorldData
}

/** Satu sumber kebenaran: nama, era, dan label berasal dari src/data/worlds.json. */
export const WORLDS: WorldMeta[] = (data as WorldData[]).map((w) => ({
  id: w.id,
  slug: w.slug,
  name: w.title,
  era: formatEra(w.era),
  labels: w.labels,
  ...THEME[w.id],
  data: w,
}))

export const WORLD_COUNT = WORLDS.length
