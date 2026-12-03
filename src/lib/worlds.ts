import data from '../data/worlds.json'
import { formatEra, type WorldData } from '../data/schema'

/** Tema placeholder per dunia sampai adegan asli ada (diganti di Fase 3 dan seterusnya). */
const THEME: Record<number, { sky: string; ground: string }> = {
  0: { sky: '#0b1020', ground: '#3a2e22' },
  1: { sky: '#1a2540', ground: '#4a3a2a' },
  2: { sky: '#d9b86a', ground: '#b59a6a' },
  3: { sky: '#3a2a38', ground: '#5a3d2b' },
  4: { sky: '#e0a860', ground: '#7a5a42' },
  5: { sky: '#d8c49a', ground: '#a88c64' },
  6: { sky: '#1d3a5f', ground: '#6b5a40' },
  7: { sky: '#6b7a8c', ground: '#58534c' },
  8: { sky: '#7fb0c8', ground: '#8a7a5a' },
  9: { sky: '#4a7a6a', ground: '#3a4a2e' },
  10: { sky: '#8a8a8a', ground: '#4a4a46' },
  11: { sky: '#20304a', ground: '#2a2a30' },
}

export interface WorldMeta {
  id: number
  slug: string
  name: string
  era: string
  labels: string[]
  sky: string
  ground: string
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
