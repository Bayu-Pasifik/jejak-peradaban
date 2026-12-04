/** Dunia 0: lembah Makkah (900 x 700 m di Blender) diskalakan MAKKAH_SCALE; masjid awal Madinah ditaruh di landasan datar dalam lembah (bukan jarak sebenarnya). */
export const MAKKAH_SCALE = 0.35
/** Landasan Madinah di koordinat Blender (x, y) dan radiusnya (harus sama dengan PAD di tools/blender/makkah.py). */
export const NABAWI_PAD = { x: 180, y: -5, r: 28 }
/** Blender (x, y, z) -> glTF (x, z, -y). */
export const toGltf = (x: number, y: number, z: number): [number, number, number] => [x, z, -y]
/** Masjid awal diperbesar agar terbaca dari jalur kamera; skala diorama ILUSTRATIF (bukan perbandingan ukuran sebenarnya dengan Ka\x27bah). */
export const NABAWI_SCALE = 1.7
/** Letak pasar di koordinat Blender (x, y, z) di tepi jalur kafilah. */
export const SOUQ_AT = { x: 135, y: -30, z: 2.4 }
