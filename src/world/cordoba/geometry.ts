/**
 * Susunan diorama dunia Cordoba/Granada (ILUSTRATIF, bukan denah sejarah). Mezquita, Pelataran Singa, dan taman berjauhan
 * di sejarah (Cordoba dan Granada terpisah sekitar 160 km dan beberapa abad); di sini ditaruh bersama sebagai satu diorama.
 * Model dibuat dalam meter di Blender dan diskalakan CORDOBA_SCALE.
 */
export const CORDOBA_SCALE = 0.45

/** Jarak pilar Mezquita pada modul (m), sama dengan tools/blender/mezquita_bay.py. */
export const BAY_SPAN = 2.4
export const HALL_COLS = 10
export const HALL_ROWS = 6

/** Posisi gugus (satuan adegan). Mihrab menghadap +z; model glTF sumbu-Y ke atas (Blender y -> glTF -z). */
export const HALL_POS: [number, number, number] = [0, 0, -6]
export const COURT_POS: [number, number, number] = [6.5, 0, 5]
export const GARDEN_POS: [number, number, number] = [-8, 0, 4]

export interface BayInstance {
  /** Posisi dalam meter model, relatif ke pusat gugus aula. */
  x: number
  z: number
  /** 0 baru, 1 sedang, 2 usang. */
  variant: 0 | 1 | 2
}

/** Pilih varian usang dari posisi kisi (tetap, tanpa acak): tepi lebih usang, tengah lebih baru. */
export function bayVariant(i: number, j: number): 0 | 1 | 2 {
  const edge = Math.min(i, HALL_COLS - 1 - i, j, HALL_ROWS - 1 - j)
  return ((i * 7 + j * 3 + (edge === 0 ? 2 : 0)) % 3) as 0 | 1 | 2
}

/** Kisi modul aula; tiap modul punya satu pilar dengan lengkung ke +X dan +Y (Blender), jadi kisi dimulai di depan dinding mihrab. */
export function buildBays(): BayInstance[] {
  const out: BayInstance[] = []
  const x0 = -((HALL_COLS - 1) * BAY_SPAN) / 2
  for (let i = 0; i < HALL_COLS; i++)
    for (let j = 0; j < HALL_ROWS; j++) out.push({ x: x0 + i * BAY_SPAN, z: 2.4 + j * BAY_SPAN, variant: bayVariant(i, j) })
  return out
}

/** Titik awal berkas cahaya (m, relatif ke gugus aula): di atas lengkung bagian atas, tersebar pada kisi. */
export function beamStarts(max: number): [number, number, number][] {
  const out: [number, number, number][] = []
  const x0 = -((HALL_COLS - 1) * BAY_SPAN) / 2
  const step = Math.max(1, Math.floor((HALL_COLS * HALL_ROWS) / max))
  let n = 0
  for (let i = 0; i < HALL_COLS; i++)
    for (let j = 0; j < HALL_ROWS; j++, n++) if (n % step === 0 && out.length < max) out.push([x0 + i * BAY_SPAN + BAY_SPAN / 2, 6.2, 2.4 + j * BAY_SPAN + BAY_SPAN / 2])
  return out
}
