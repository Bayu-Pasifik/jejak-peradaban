import data from '../../data/baghdad-points.json'

const HOUSE_POINTS = data.points as unknown as [number, number][]

/**
 * Skala dunia Baghdad: model dibuat dalam meter (kota berdiameter 2 km), adegan memakai diorama dengan kota berjari-jari
 * sekitar 12 satuan. Semua nilai ILUSTRATIF kecuali yang disebut sumber (lihat docs/CONTENT.md, T3.1).
 */
export const BAGHDAD_SCALE = 0.0125

/** Garis tengah sungai (sama dengan tools/blender/baghdad_river.py), x sebagai fungsi y dalam meter model Blender. */
export const riverX = (y: number) => 1300 + 55 * Math.sin(y / 420) + 18 * Math.sin(y / 130 + 1)
export const RIVER_WIDTH = 170
export const RIVER_LENGTH = 2400

/** Blender (x, y, z) meter -> posisi adegan (x, z, -y) dalam satuan adegan. */
export const toScene = (x: number, y: number, z: number): [number, number, number] => [x * BAGHDAD_SCALE, z * BAGHDAD_SCALE, -y * BAGHDAD_SCALE]

/** Mulberry32: acak berbenih agar susunan lampu dan asap sama pada tiap muat. */
export function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Lamp {
  p: [number, number, number]
  /** Kelompok: tempat lampu berada, untuk memilah per tier. */
  g: 'istana' | 'gerbang' | 'dermaga' | 'jembatan' | 'rumah'
}

/** Lampu minyak (ILUSTRATIF): pelataran istana, gerbang, dermaga, jembatan perahu, dan sebagian pintu rumah. */
export function buildLamps(): Lamp[] {
  const out: Lamp[] = []
  const add = (x: number, y: number, z: number, g: Lamp['g']) => out.push({ p: toScene(x, y, z), g })
  // pelataran tengah: sudut dan lingkaran
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(sx * 125, sy * 125, 3, 'istana')
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    add(Math.cos(a) * 70, Math.sin(a) * 70, 3, 'istana')
  }
  // gerbang pada dinding luar dan dalam
  for (const ang of [45, 135, 225, 315]) {
    const a = (ang * Math.PI) / 180
    for (const r of [996, 940]) add(Math.cos(a) * r, Math.sin(a) * r, 26, 'gerbang')
  }
  // dermaga (y = -420 dan 520)
  for (const y of [-420, 520]) {
    const xs = riverX(y) - 85 - 14
    for (let k = 0; k <= 6; k++) for (const sy of [-2.4, 2.4]) add(xs + k * 10, y + sy, 2.2, 'dermaga')
  }
  // jembatan perahu (y = 150)
  const cb = riverX(150)
  for (let i = 0; i <= 14; i++) for (const sy of [-2.6, 2.6]) add(cb - 97 + (i * 194) / 14, 150 + sy, 2.4, 'jembatan')
  // sebagian pintu rumah
  const r = rng(5)
  for (const [x, y] of HOUSE_POINTS) if (r() < 0.22) add(x, y - 7, 2.2, 'rumah')
  return out
}

/** Titik asal asap (ILUSTRATIF): cerobong di sebagian rumah. */
export function buildSmokeSources(max: number): [number, number, number][] {
  const r = rng(9)
  const out: [number, number, number][] = []
  for (const [x, y] of HOUSE_POINTS) if (r() < 0.07 && out.length < max) out.push(toScene(x, y, 9))
  return out
}
