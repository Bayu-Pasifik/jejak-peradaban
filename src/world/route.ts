import { WORLD_COUNT } from '../lib/worlds'

/** "#/dunia/4" -> indeks dunia 3. Mengembalikan null untuk hash yang tidak dikenal atau di luar 1..jumlah dunia. */
export function parseHash(hash: string, count = WORLD_COUNT): number | null {
  const m = /^#\/dunia\/(\d{1,3})\/?$/.exec(hash)
  if (!m) return null
  const n = Number(m[1])
  return n >= 1 && n <= count ? n - 1 : null
}

export function hashFor(world: number): string {
  return `#/dunia/${world + 1}`
}
