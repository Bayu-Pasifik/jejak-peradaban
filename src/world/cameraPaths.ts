import { CatmullRomCurve3, Vector3 } from 'three'
import { WORLD_COUNT } from '../lib/worlds'

/**
 * Jalur kamera tiap dunia (placeholder T2.1). Semua dunia berawal dan berakhir di pose "gerbang" yang sama,
 * sehingga kamera tidak melompat di batas dunia (portal menutupi pergantian adegan). Di antaranya tiap
 * dunia punya gerak khas. Diganti jalur tangan per adegan di Fase 3 dan seterusnya.
 */
const GATE_POS = new Vector3(0, 3.5, 17)
const GATE_TARGET = new Vector3(0, 3, 0)

/** Titik pada orbit di sekitar pusat: radius, sudut (derajat dari sumbu +Z), tinggi. */
const o = (r: number, deg: number, h: number) => {
  const a = (deg * Math.PI) / 180
  return new Vector3(Math.sin(a) * r, h, Math.cos(a) * r)
}
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

interface Move {
  pos: Vector3[]
  /** Satu titik, atau beberapa titik bila arah pandang harus berubah sepanjang gerak. */
  target: Vector3 | Vector3[]
}

const MOVES: Record<number, Move> = {
  // 0 Makkah: sembilan titik antara (t = 0,1 ... 0,9): mengitari Ka'bah di bawah bintang, menyeberang ke masjid awal Madinah di landasan, lalu menengadah ke langit fajar
  0: {
    pos: [v(14, 4, 14), v(9, 2.2, 7), v(-7, 2.5, 7), v(-12, 5, -6), v(34, 9, 28), v(52, 9, 30), v(80, 10, 22), v(84, 6, 6), v(40, 3, 18)],
    target: [v(0, 3, 0), v(0, 2.5, 0), v(0, 2.5, 0), v(0, 3, 0), v(63, 1.5, 0), v(63, 1.5, 0), v(63, 1.5, 0), v(63, 1.5, 0), v(30, 26, -40)],
  },
  1: { pos: [o(13, 40, 2.5), o(12, 75, 3)], target: v(0, 2, -2) }, // meluncur rendah ke halaman
  2: { pos: [o(11, 60, 4.5), o(11, 150, 5)], target: v(0, 3, 0) }, // mengitari kubah
  3: { pos: [o(16, -30, 9), o(7, -75, 2.6), o(2.4, -120, 0.9)], target: [v(0, 1.2, 0), v(0, 0.5, 0), v(0, 0.3, -4), v(0, 0.6, -9)] }, // menyapu kota bundar, turun mendekati istana, lalu menatap kota ke arah sungai
  // 4 Cordoba: sembilan titik antara, dua per sepuluh posisi (t = 0,1 ... 0,9) agar tiap perhentian (t 0,2 ... 0,8) jatuh tepat di satu titik:
  // masuk di lorong tengah aula, mihrab, mundur ke aula, pelataran dan taman, Pelataran Singa, menjauh
  4: {
    pos: [v(0, 3, 11), v(0, 1.9, 3.5), v(0, 1.5, -2.8), v(-8, 5.2, 3), v(1, 3.4, 6), v(-5.5, 1.9, 8.5), v(4.5, 1.8, 10), v(2, 5, 14), v(0, 4.2, 16)],
    target: [v(0, 2, 0), v(0, 2.2, -3), v(0, 1.6, -6.5), v(0, 1.2, -3), v(3, 1.5, 2), v(-8, 1.4, 4), v(6.5, 1.2, 5), v(2, 1.5, 0), v(0, 3, 2)],
  },
  5: { pos: [o(14, -20, 6), o(10, -45, 9)], target: v(0, 4, -4) }, // naik menyusuri menara
  6: { pos: [o(15, 10, 4), o(10, 0, 3.4)], target: v(0, 3, -3) }, // mendekati Registan
  // 7 Istanbul: sembilan titik antara (t = 0,1 ... 0,9): mendekati Hagia Sophia dalam kabut pagi, mengitarinya, lalu ke Sulaymaniyah
  // dan naik tinggi menjelang senja
  7: {
    pos: [v(9, 5.5, 13), v(7, 3.2, 6), v(4, 2.4, -6.5), v(-6, 5, -8), v(-12, 5.5, 6), v(-15, 3.5, 26), v(-30, 15, 36), v(-22, 11, 30), v(-4, 8, 22)],
    target: [v(0, 3, 0), v(0, 3.5, 0), v(0, 3.2, 0), v(-3, 3, 0), v(-23, 4, 16), v(-23, 4, 16), v(-8, 0, 8), v(-10, 2, 6), v(0, 3, 2)],
  },
  8: { pos: [o(14, 5, 1.8), o(10, 0, 2.2)], target: v(0, 3, -4) }, // rendah menyusuri kolam
  // 9 Nusantara: sembilan titik antara (t = 0,1 ... 0,9): dari laut mendekati pelabuhan dan jong, naik ke Demak (di tengah), mengitari atap tumpang, lalu naik ke pemandangan luas
  9: {
    pos: [v(-14, 7, -30), v(-6, 4, -20), v(-12, 3.5, -8), v(-14, 6, 8), v(-10, 5.5, 12), v(-4, 4.5, 14), v(8, 5, 12), v(14, 8, -2), v(0, 16, 24)],
    target: [v(-8, 1, -17), v(-10, 1.5, -12), v(0, 3, 0), v(0, 3.5, 0), v(0, 3, 0), v(0, 3, 0), v(0, 3, 0), v(0, 3, 0), v(0, 2, 0)],
  },
  10: { pos: [o(18, 30, 6), o(20, 60, 10)], target: v(0, 4, 0) }, // menjauh dan naik
  11: { pos: [o(17, -30, 8), o(19, -70, 14)], target: v(0, 3, 0) }, // naik tinggi
}

interface Path {
  pos: CatmullRomCurve3
  target: CatmullRomCurve3
}

const paths: Path[] = Array.from({ length: WORLD_COUNT }, (_, i) => {
  const m = MOVES[i]
  return {
    pos: new CatmullRomCurve3([GATE_POS.clone(), ...m.pos, GATE_POS.clone()], false, 'centripetal'),
    target: new CatmullRomCurve3([GATE_TARGET.clone(), ...(Array.isArray(m.target) ? m.target : [m.target]).map((t) => t.clone()), GATE_TARGET.clone()], false, 'centripetal'),
  }
})

/** Ambil pose kamera dunia `world` pada posisi lokal `t` (0..1). */
export function sampleCamera(world: number, t: number, outPos: Vector3, outTarget: Vector3) {
  const p = paths[Math.min(WORLD_COUNT - 1, Math.max(0, world))]
  p.pos.getPoint(t, outPos)
  p.target.getPoint(t, outTarget)
}
