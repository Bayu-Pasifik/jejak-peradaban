/**
 * Susunan diorama dunia Istanbul (ILUSTRATIF, bukan peta). Hagia Sophia dan Sulaymaniyah ditaruh berdekatan di atas landasan rata pada
 * lanskap selat dan Tanduk Emas yang disederhanakan; jarak sebenarnya antar keduanya sekitar satu kilometer. Model dibuat dalam meter
 * di Blender (tools/blender/istanbul_land.py, hagia_sophia.py, sulaymaniyah.py) dan diskalakan ISTANBUL_SCALE.
 */
export const ISTANBUL_SCALE = 0.1

/** Letak landasan di koordinat Blender (x, y) dan tingginya z (dicetak oleh istanbul_land.py). */
export const HAGIA_AT = { x: -150, y: 100, z: 16.83 }
export const SULAY_AT = { x: -380, y: -60, z: 16.3 }

/** Blender (x, y, z) -> posisi glTF dalam grup berskala (x, z, -y). */
export const toGltf = (x: number, y: number, z: number): [number, number, number] => [x, z, -y]

/** Geser grup agar Hagia Sophia berada di tengah adegan (x, z = 0; dasar lanskap turun sejauh tinggi landasan). */
export const GROUP_OFFSET: [number, number, number] = [-HAGIA_AT.x * ISTANBUL_SCALE, -HAGIA_AT.z * ISTANBUL_SCALE, HAGIA_AT.y * ISTANBUL_SCALE]

/** Mulberry32: acak berbenih agar susunan camar sama pada tiap muat. */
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
