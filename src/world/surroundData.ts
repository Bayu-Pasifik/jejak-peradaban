import { riverX } from './baghdad/geometry'

/**
 * Lingkungan di luar isi dunia: cincin pegunungan atau bukit prosedural dan sebaran benda (pohon, batu, rumah, menara) agar cakrawala tidak kosong.
 * Semua ILUSTRATIF: bentuk dan letak bukan peta sebenarnya. Tanpa sosok manusia atau hewan (audit-adab).
 */
export type TerrainStyle = 'mountain' | 'hills' | 'dunes'
export type Kind = 'rock' | 'cypress' | 'tree' | 'palm' | 'house' | 'domehouse' | 'minaret' | 'tent' | 'tower'

export interface Scatter {
  kind: Kind
  count: number
  /** Jarak dari pusat (satuan dunia). */
  rMin: number
  rMax: number
  /** Pengali ukuran tambahan di atas ukuran meter asli (adegan diorama butuh benda lebih besar agar terbaca). */
  size?: number
  /** Kelompokkan jadi dusun: jumlah pusat dan sebaran (satuan dunia). */
  clusters?: { n: number; spread: number }
  colors: string[]
  /** Tolak titik (x, z) bila benar. */
  avoid?: (x: number, z: number) => boolean
}

export interface Surround {
  center: [number, number]
  /** Cincin medan dimulai di sini (datar sebelum itu) dan berakhir di `outer`. */
  inner: number
  outer: number
  height: number
  style: TerrainStyle
  /** Warna dasar (sama dengan tanah dunia), batuan, dan puncak. */
  colors: [string, string, string]
  /** Meter per satuan dunia; ukuran benda dihitung dari sini. */
  mpu: number
  scatter: Scatter[]
  /** Kabut khusus dunia ini: dekat dan jauh. Medan jauh perlu kabut yang lebih longgar agar siluetnya terbaca. */
  fog: [number, number]
}

const nearAny = (pts: [number, number][], d: number) => (x: number, z: number) => pts.some(([px, pz]) => Math.hypot(x - px, z - pz) < d)

const SAND = ['#c9ad82', '#b99a70', '#d3b98f', '#a98b63']
const MUD = ['#a98463', '#9a7656', '#b8946f', '#8f6d50']
const STONE = ['#cfc6b4', '#bdb4a2', '#d9d1c0']
const GREEN = ['#5f7a3c', '#4f6b34', '#6f8a47']
const DARKGREEN = ['#2f4a2c', '#3a5532', '#27402a']
const ROCK = ['#7a6a56', '#8a7a64', '#6a5c4a']

export const SURROUNDINGS: Record<number, Surround> = {
  // 0 (dan 1, adegan yang sama) Makkah: pegunungan batu gelap di luar lembah, akasia kering, dusun batu, bongkahan batu
  0: {
    center: [0, 0], inner: 178, outer: 380, height: 75, style: 'mountain', colors: ['#7a4e30', '#4f3a2c', '#8a7a68'], mpu: 3, fog: [60, 300],
    scatter: [
      { kind: 'tree', count: 90, rMin: 170, rMax: 260, size: 1.2, colors: ['#8a8a4a', '#7a7a40', '#9a9455'] },
      { kind: 'house', count: 70, rMin: 175, rMax: 250, clusters: { n: 4, spread: 16 }, colors: MUD },
      { kind: 'palm', count: 40, rMin: 170, rMax: 240, size: 1.1, colors: GREEN },
      { kind: 'rock', count: 120, rMin: 175, rMax: 320, size: 3, colors: ROCK },
    ],
  },
  // 7 Istanbul: pantai seberang selat berbukit, pohon cemara, rumah kayu beratap merah, menara jauh
  7: {
    center: [30, -5], inner: 100, outer: 260, height: 32, style: 'hills', colors: ['#3f5058', '#556a5a', '#8a9a8e'], mpu: 10, fog: [22, 125],
    scatter: [
      { kind: 'cypress', count: 110, rMin: 100, rMax: 180, size: 2, colors: DARKGREEN },
      { kind: 'house', count: 130, rMin: 100, rMax: 190, size: 2.2, clusters: { n: 6, spread: 20 }, colors: ['#b6603f', '#a9573a', '#c47a52', '#d9c9a8'] },
      { kind: 'minaret', count: 6, rMin: 105, rMax: 180, size: 3, colors: STONE },
      { kind: 'domehouse', count: 8, rMin: 105, rMax: 180, size: 2.2, colors: STONE },
    ],
  },
  // 9 Nusantara: pantai seberang dengan gunung berapi hijau, kebun kelapa, dusun panggung
  9: {
    center: [0, -10], inner: 88, outer: 270, height: 62, style: 'mountain', colors: ['#3a4a2e', '#3f5f40', '#8aa593'], mpu: 10, fog: [50, 320],
    scatter: [
      { kind: 'palm', count: 150, rMin: 88, rMax: 150, size: 2, colors: ['#3f7a3a', '#4f8a40', '#356a34'] },
      { kind: 'tree', count: 110, rMin: 88, rMax: 170, size: 2.4, colors: ['#3f7a3a', '#2f6a32', '#4a8a40'] },
      { kind: 'house', count: 60, rMin: 92, rMax: 150, size: 2, clusters: { n: 5, spread: 14 }, colors: ['#8a6a44', '#7a5c3a', '#9a7a52'] },
    ],
  },
  // 2 Yerusalem dan Damaskus: perbukitan berbatu, kebun zaitun, dusun batu
  2: {
    center: [16, 8], inner: 75, outer: 230, height: 30, style: 'mountain', colors: ['#b59a6a', '#9b8a66', '#cfc4a8'], mpu: 5, fog: [60, 300],
    scatter: [
      { kind: 'tree', count: 140, rMin: 50, rMax: 120, size: 1.2, colors: ['#6b7a45', '#5b6a3a', '#7a8650'] },
      { kind: 'house', count: 90, rMin: 55, rMax: 120, clusters: { n: 5, spread: 14 }, colors: STONE },
      { kind: 'cypress', count: 40, rMin: 55, rMax: 120, colors: DARKGREEN },
      { kind: 'rock', count: 80, rMin: 60, rMax: 160, size: 2, colors: ROCK },
    ],
  },
  // 3 Baghdad: dataran Tigris dikelilingi pegunungan di kejauhan, kebun kurma di tepi sungai, dusun
  3: {
    center: [8, 0], inner: 55, outer: 240, height: 40, style: 'mountain', colors: ['#5a3d2b', '#8a6c4e', '#c4aa8a'], mpu: 80, fog: [50, 300],
    scatter: [
      { kind: 'palm', count: 170, rMin: 16, rMax: 55, size: 5, colors: GREEN, avoid: (x, z) => Math.abs(x - riverX(-z / 0.0125) * 0.0125) < 2.6 },
      { kind: 'house', count: 70, rMin: 20, rMax: 52, size: 5, clusters: { n: 6, spread: 4 }, colors: MUD, avoid: (x, z) => Math.abs(x - riverX(-z / 0.0125) * 0.0125) < 3 },
      { kind: 'tree', count: 90, rMin: 20, rMax: 60, size: 5, colors: GREEN },
      { kind: 'rock', count: 70, rMin: 45, rMax: 140, size: 20, colors: ROCK },
    ],
  },
  // 4 Cordoba: perbukitan hijau-cokelat dan kebun zaitun
  4: {
    center: [0, 0], inner: 40, outer: 200, height: 16, style: 'hills', colors: ['#7a5a42', '#7d6a45', '#8a8a5a'], mpu: 2.2, fog: [40, 220],
    scatter: [
      { kind: 'tree', count: 120, rMin: 24, rMax: 70, size: 1.6, colors: ['#6b7a45', '#5f7040', '#7a8650'] },
      { kind: 'cypress', count: 30, rMin: 24, rMax: 60, size: 1.3, colors: DARKGREEN },
      { kind: 'house', count: 50, rMin: 45, rMax: 90, size: 1.3, clusters: { n: 4, spread: 10 }, colors: SAND },
    ],
  },
  // 5 Kairo dan Fez: tebing gurun, rumah bata, menara kejauhan
  5: {
    center: [0, 0], inner: 70, outer: 230, height: 26, style: 'mountain', colors: ['#a88c64', '#b79c70', '#d6bf94'], mpu: 5, fog: [60, 300],
    scatter: [
      { kind: 'house', count: 170, rMin: 40, rMax: 110, clusters: { n: 7, spread: 16 }, colors: SAND },
      { kind: 'palm', count: 70, rMin: 35, rMax: 100, size: 1.2, colors: GREEN },
      { kind: 'minaret', count: 7, rMin: 50, rMax: 115, size: 1.4, colors: STONE },
      { kind: 'domehouse', count: 12, rMin: 50, rMax: 115, colors: STONE },
      { kind: 'rock', count: 60, rMin: 60, rMax: 160, size: 2, colors: ROCK },
    ],
  },
  // 6 Samarkand: stepa dengan puncak bersalju di kejauhan, pohon poplar, dusun
  6: {
    center: [10, 10], inner: 85, outer: 240, height: 58, style: 'mountain', colors: ['#6b5a40', '#7f7566', '#eef0f5'], mpu: 5, fog: [60, 320],
    scatter: [
      { kind: 'cypress', count: 140, rMin: 45, rMax: 120, size: 1.3, colors: ['#4f6b34', '#5f7a3c', '#3f5a30'] },
      { kind: 'house', count: 100, rMin: 55, rMax: 125, clusters: { n: 6, spread: 15 }, colors: MUD },
      { kind: 'tent', count: 14, rMin: 70, rMax: 130, size: 1.4, colors: ['#d8cdb2', '#c9bd9f'] },
      { kind: 'rock', count: 70, rMin: 60, rMax: 170, size: 2, colors: ROCK },
    ],
  },
  // 8 Isfahan dan Agra: pegunungan Zagros, pohon di sekeliling, dusun
  8: {
    center: [45, 20], inner: 120, outer: 280, height: 50, style: 'mountain', colors: ['#8a7a5a', '#9b8a6a', '#d9d4c8'], mpu: 5, fog: [70, 340],
    scatter: [
      { kind: 'cypress', count: 120, rMin: 70, rMax: 140, size: 1.3, colors: DARKGREEN, avoid: nearAny([[0, 0], [90, 0]], 38) },
      { kind: 'tree', count: 110, rMin: 70, rMax: 140, size: 1.4, colors: GREEN, avoid: nearAny([[0, 0], [90, 0]], 38) },
      { kind: 'house', count: 100, rMin: 90, rMax: 150, clusters: { n: 6, spread: 16 }, colors: SAND, avoid: nearAny([[0, 0], [90, 0]], 40) },
      { kind: 'rock', count: 70, rMin: 80, rMax: 190, size: 2, colors: ROCK },
    ],
  },
  // 10 dan 11 (modern): perbukitan hijau dan blok bangunan rendah-menengah di kejauhan
  10: {
    center: [-5, 10], inner: 90, outer: 240, height: 22, style: 'hills', colors: ['#4a4a46', '#5f6a50', '#7f8a6a'], mpu: 5, fog: [60, 300],
    scatter: [
      { kind: 'tower', count: 60, rMin: 70, rMax: 140, size: 1, clusters: { n: 5, spread: 18 }, colors: ['#bfc4cc', '#a9b0ba', '#d4d8de', '#8e96a2'] },
      { kind: 'tree', count: 120, rMin: 55, rMax: 120, size: 1.4, colors: GREEN },
    ],
  },
  11: {
    center: [0, 0], inner: 70, outer: 230, height: 22, style: 'hills', colors: ['#2a2a30', '#4a5a4a', '#6f7a66'], mpu: 5, fog: [60, 300],
    scatter: [
      { kind: 'tower', count: 60, rMin: 70, rMax: 140, size: 1, clusters: { n: 5, spread: 18 }, colors: ['#bfc4cc', '#a9b0ba', '#d4d8de', '#8e96a2'] },
      { kind: 'tree', count: 110, rMin: 50, rMax: 110, size: 1.4, colors: GREEN },
    ],
  },
}

// --- derau nilai 2D deterministik ---
function hash(ix: number, iz: number) {
  const s = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function noise(x: number, z: number) {
  const ix = Math.floor(x)
  const iz = Math.floor(z)
  const fx = x - ix
  const fz = z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uz = fz * fz * (3 - 2 * fz)
  const a = hash(ix, iz)
  const b = hash(ix + 1, iz)
  const c = hash(ix, iz + 1)
  const d = hash(ix + 1, iz + 1)
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz
}
export function fbm(x: number, z: number, oct = 4) {
  let v = 0
  let amp = 0.5
  let f = 1
  let norm = 0
  for (let i = 0; i < oct; i++) {
    v += noise(x * f, z * f) * amp
    norm += amp
    amp *= 0.5
    f *= 2.03
  }
  return v / norm
}

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Medan mulai bergelombang halus di sini (sebagian dari `inner`), agar tanah di sekeliling isi dunia tidak serata papan. */
export const startOf = (s: Surround) => s.inner * 0.68

/** Tinggi medan di (x, z): datar di dalam startOf, gelombang halus sampai `inner`, lalu naik menjadi bukit atau gunung sampai `outer`. */
export function heightAt(s: Surround, x: number, z: number): number {
  const r = Math.hypot(x - s.center[0], z - s.center[1])
  const start = startOf(s)
  if (r <= start) return 0
  // gelombang halus: bukit rendah, selalu >= 0 agar tidak menembus bidang tanah
  const roll = smooth(Math.min(1, (r - start) / Math.max(1, s.inner - start)))
  const swell = roll * (0.25 + 1.6 * fbm(x * 0.045 + 2, z * 0.045 + 9, 4) + 0.35 * fbm(x * 0.21, z * 0.21 + 4, 3)) * (s.height / 30)
  const t = Math.min(1, Math.max(0, (r - s.inner) / (s.outer - s.inner)))
  if (t <= 0) return swell
  const ramp = smooth(t)
  const detail = ramp * s.height * (0.045 * fbm(x * 0.11 + 5, z * 0.11, 4) + 0.012 * fbm(x * 0.45, z * 0.45 + 1, 3))
  if (s.style === 'mountain') {
    const n = 1 - Math.abs(2 * fbm(x * 0.017 + 11, z * 0.017 + 7, 5) - 1)
    const n2 = 1 - Math.abs(2 * fbm(x * 0.05 + 3, z * 0.05 + 21, 4) - 1)
    return swell + s.height * ramp * (0.22 + 0.95 * n * n) * (0.88 + 0.24 * n2) + s.height * 0.07 * ramp * fbm(x * 0.06, z * 0.06, 3) + detail
  }
  return swell + s.height * ramp * (0.25 + 0.85 * fbm(x * 0.012 + 3, z * 0.012 + 5, 4)) + detail
}
