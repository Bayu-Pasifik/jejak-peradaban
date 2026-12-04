import { BAY_SPAN, HALL_COLS, HALL_POS, HALL_ROWS, CORDOBA_SCALE } from './cordoba/geometry'

/**
 * Mode Jalan Bebas (prototipe): kamera orang pertama setinggi mata, bergerak di bidang datar dunia terpilih. Tabrakan analitik sederhana
 * (lingkaran dan kotak), bukan raycast ke model. Tanpa sosok manusia atau hewan; yang bergerak hanya kamera.
 */
export interface Circle { x: number; z: number; r: number }
export interface Box { x0: number; x1: number; z0: number; z1: number }
export interface RoamCfg {
  /** Batas area jalan. */
  bounds: Box
  /** Tinggi mata dan laju jalan/lari (satuan dunia per detik). */
  eye: number
  walk: number
  run: number
  /** Jari-jari badan. */
  body: number
  circles: Circle[]
  boxes: Box[]
}

/** Pilar aula Mezquita: satu pilar tiap modul, di kisi `buildBays` (meter model) -> satuan dunia. */
function hallPillars(): Circle[] {
  const out: Circle[] = []
  const x0 = -((HALL_COLS - 1) * BAY_SPAN) / 2
  for (let i = 0; i < HALL_COLS; i++)
    for (let j = 0; j < HALL_ROWS; j++) out.push({ x: HALL_POS[0] + (x0 + i * BAY_SPAN) * CORDOBA_SCALE, z: HALL_POS[2] + (2.4 + j * BAY_SPAN) * CORDOBA_SCALE, r: 0.3 })
  return out
}

export const ROAM: Record<number, RoamCfg> = {
  // 4 Cordoba: aula berpilar, pelataran, taman
  4: { bounds: { x0: -20, x1: 20, z0: -12, z1: 22 }, eye: 0.75, walk: 1.6, run: 3.6, body: 0.2, circles: hallPillars(), boxes: [] },
  // 8 Isfahan dan Agra: bangunan utama Taj (kotak) dan badan Masjid Imam; lapangan dan taman terbuka
  8: {
    bounds: { x0: -40, x1: 130, z0: -40, z1: 62 },
    eye: 0.4,
    walk: 3,
    run: 8,
    body: 0.4,
    circles: [],
    boxes: [
      { x0: -21, x1: 21, z0: -11.5, z1: 11.5 },
      { x0: 80.5, x1: 99.5, z0: -34, z1: -9 },
    ],
  },
}

export const roam = { x: 0, z: 0, yaw: 0, pitch: 0, active: false }
export const roamInput = { f: 0, b: 0, l: 0, r: 0, run: false, joyX: 0, joyY: 0 }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function blocked(c: RoamCfg, x: number, z: number): boolean {
  const rad = c.body
  for (const k of c.circles) if (Math.hypot(x - k.x, z - k.z) < k.r + rad) return true
  for (const b of c.boxes) if (x > b.x0 - rad && x < b.x1 + rad && z > b.z0 - rad && z < b.z1 + rad) return true
  return false
}

/** Dorong titik keluar dari penghalang (dipakai saat masuk mode). */
export function settle(c: RoamCfg, x: number, z: number): [number, number] {
  let px = clamp(x, c.bounds.x0, c.bounds.x1)
  let pz = clamp(z, c.bounds.z0, c.bounds.z1)
  for (let i = 0; i < 8 && blocked(c, px, pz); i++) {
    for (const k of c.circles) {
      const d = Math.hypot(px - k.x, pz - k.z)
      if (d < k.r + c.body) { const s = (k.r + c.body + 0.05) / Math.max(d, 1e-4); px = k.x + (px - k.x) * s; pz = k.z + (pz - k.z) * s }
    }
    for (const b of c.boxes) {
      const r = c.body
      if (px > b.x0 - r && px < b.x1 + r && pz > b.z0 - r && pz < b.z1 + r) {
        const dl = px - (b.x0 - r), dr = b.x1 + r - px, dt = pz - (b.z0 - r), db = b.z1 + r - pz
        const m = Math.min(dl, dr, dt, db)
        if (m === dl) px = b.x0 - r - 0.05
        else if (m === dr) px = b.x1 + r + 0.05
        else if (m === dt) pz = b.z0 - r - 0.05
        else pz = b.z1 + r + 0.05
      }
    }
  }
  return [px, pz]
}

/** Satu langkah gerak: maju searah pandang (yaw), geser samping, dengan luncur di sepanjang penghalang. */
export function stepRoam(c: RoamCfg, dt: number) {
  const fwd = roamInput.f - roamInput.b + roamInput.joyY
  const side = roamInput.r - roamInput.l + roamInput.joyX
  const len = Math.hypot(fwd, side)
  if (len < 0.01) return
  const speed = (roamInput.run ? c.run : c.walk) * Math.min(1, len)
  const sx = Math.sin(roam.yaw)
  const cz = Math.cos(roam.yaw)
  // maju = (-sin, -cos); kanan = (cos, -sin)
  const dx = ((-sx * fwd + cz * side) / len) * speed * dt
  const dz = ((-cz * fwd - sx * side) / len) * speed * dt
  const nx = clamp(roam.x + dx, c.bounds.x0, c.bounds.x1)
  if (!blocked(c, nx, roam.z)) roam.x = nx
  const nz = clamp(roam.z + dz, c.bounds.z0, c.bounds.z1)
  if (!blocked(c, roam.x, nz)) roam.z = nz
}
