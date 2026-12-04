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
  // 0 Makkah menjelang kenabian (tiga perhentian: t 0,2 / 0,5 / 0,8 = indeks 1 / 4 / 7): lembah dan pasar kafilah, menengadah ke bukit (Tahun Gajah), Ka'bah dari dekat (al-Amin)
  0: {
    pos: [v(46, 7, 34), v(46, 7, 26), v(30, 6, 22), v(14, 4, 14), v(10, 3, 12), v(14, 4, 14), v(-12, 5, -6), v(-7, 2.5, 7), v(9, 2.2, 7)],
    target: [v(46, 1, 10), v(46, 1, 10), v(0, 3, 0), v(0, 3, 0), v(10, 22, -45), v(0, 3, 0), v(0, 3, 0), v(0, 2.5, 0), v(30, 26, -40)],
  },
  // 1 Wahyu dan Madinah (tujuh perhentian: t 0,2 ... 0,8 = indeks 1 ... 7): langit atas lembah (Iqra), jalur keluar, masjid awal di landasan dari tiga sisi, pasar (Hudaibiyah), Ka'bah (Fathu Makkah), Ka'bah dari dekat (Haji Wada)
  1: {
    pos: [v(10, 6, 16), v(40, 3, 18), v(34, 9, 28), v(80, 10, 22), v(84, 6, 6), v(46, 7, 26), v(14, 4, 14), v(-7, 2.5, 7), v(-12, 5, -6)],
    target: [v(0, 3, 0), v(30, 26, -40), v(63, 1.5, 0), v(63, 1.5, 0), v(63, 1.5, 0), v(46, 1, 10), v(0, 3, 0), v(0, 2.5, 0), v(0, 3, 0)],
  },
  // 2 Khulafaur Rasyidin dan Umayyah: empat perhentian (t 0,2 / 0,4 / 0,6 / 0,8 = indeks 1 / 3 / 5 / 7): pandangan lebar, Kubah Shakhrah dari barat, dari dekat, lalu Masjid Umayyah (x = 32)
  2: {
    pos: [v(30, 14, 44), v(26, 10, 40), v(4, 8, 28), v(-16, 7, -2), v(-6, 6, 16), v(14, 5, 16), v(50, 9, 12), v(32, 9, 30), v(14, 6, 28)],
    target: [v(16, 3, 0), v(16, 3, 0), v(0, 4, 0), v(0, 4, 0), v(0, 4, 0), v(0, 4, 0), v(32, 3, 0), v(32, 3, 0), v(10, 3, 4)],
  },
  3: { pos: [o(16, -30, 9), o(7, -75, 2.6), o(2.4, -120, 0.9)], target: [v(0, 1.2, 0), v(0, 0.5, 0), v(0, 0.3, -4), v(0, 0.6, -9)] }, // menyapu kota bundar, turun mendekati istana, lalu menatap kota ke arah sungai
  // 4 Cordoba: sembilan titik antara, dua per sepuluh posisi (t = 0,1 ... 0,9) agar tiap perhentian (t 0,2 ... 0,8) jatuh tepat di satu titik:
  // masuk di lorong tengah aula, mihrab, mundur ke aula, pelataran dan taman, Pelataran Singa, menjauh
  4: {
    pos: [v(0, 3, 11), v(0, 1.9, 3.5), v(0, 1.5, -2.8), v(-8, 5.2, 3), v(1, 3.4, 6), v(-5.5, 1.9, 8.5), v(4.5, 1.8, 10), v(2, 5, 14), v(0, 4.2, 16)],
    target: [v(0, 2, 0), v(0, 2.2, -3), v(0, 1.6, -6.5), v(0, 1.2, -3), v(3, 1.5, 2), v(-8, 1.4, 4), v(6.5, 1.2, 5), v(2, 1.5, 0), v(0, 3, 2)],
  },
  // 5 Kairo dan Fez: t 0,2 di Al-Azhar (x = -9), t 0,5 di al-Qarawiyyin (x = 8), t 0,8 menara (z = -22)
  5: {
    pos: [v(-2, 6, 20), v(-9, 6, 14), v(-22, 6, 6), v(-2, 7, 10), v(8, 6, 12), v(20, 6, 4), v(12, 8, -10), v(4, 5, -10), v(0, 6, 8)],
    target: [v(-9, 2, -4), v(-9, 2, -4), v(-9, 2, -4), v(0, 2, -4), v(8, 2, -3), v(8, 2, -3), v(0, 3, -22), v(0, 3.5, -22), v(0, 3, -4)],
  },
  // 6 Samarkand: t 0,2 di Registan (madrasah barat), t 0,5 di observatorium (x = 34), t 0,8 di Gur-e-Amir (x = -26)
  6: {
    pos: [v(6, 6, 24), v(0, 5.5, 18), v(-8, 4, 12), v(8, 4, 10), v(34, 8, 22), v(46, 6, 16), v(14, 8, 30), v(-26, 6, 16), v(-10, 6, 26)],
    target: [v(0, 3, 0), v(0, 3, -6), v(9, 3, 0), v(-9, 3, 0), v(34, 3, 2), v(34, 3, 0), v(0, 3, 0), v(-26, 5, -1), v(-8, 3, 0)],
  },
  // 7 Istanbul: sembilan titik antara (t = 0,1 ... 0,9): mendekati Hagia Sophia dalam kabut pagi, mengitarinya, lalu ke Sulaymaniyah
  // dan naik tinggi menjelang senja
  7: {
    pos: [v(9, 5.5, 13), v(7, 3.2, 6), v(4, 2.4, -6.5), v(-6, 5, -8), v(-12, 5.5, 6), v(-15, 3.5, 26), v(-30, 15, 36), v(-22, 11, 30), v(-4, 8, 22)],
    target: [v(0, 3, 0), v(0, 3.5, 0), v(0, 3.2, 0), v(-3, 3, 0), v(-23, 4, 16), v(-23, 4, 16), v(-8, 0, 8), v(-10, 2, 6), v(0, 3, 2)],
  },
  // 8 Isfahan dan Agra: tiga perhentian (t 0,2 / 0,5 / 0,8 = indeks 1 / 4 / 7): pandangan lebar kedua bangunan, Masjid Imam dari lapangan, Taj Mahal dari taman
  8: {
    pos: [v(20, 12, 70), v(45, 14, 60), v(60, 12, 50), v(80, 7, 10), v(90, 6, -12), v(92, 8, -4), v(50, 10, 30), v(4, 7, 34), v(-18, 10, 40)],
    target: [v(45, 4, 0), v(45, 4, 0), v(90, 5, 0), v(90, 6, 6), v(90, 7, 8), v(90, 8, 10), v(0, 6, 0), v(0, 7, 0), v(0, 5, 0)],
  },
  // 9 Nusantara: sembilan titik antara (t = 0,1 ... 0,9): dari laut mendekati pelabuhan dan jong, naik ke Demak (di tengah), mengitari atap tumpang, lalu naik ke pemandangan luas
  9: {
    pos: [v(-14, 7, -30), v(-6, 4, -20), v(-12, 3.5, -8), v(-14, 6, 8), v(-10, 5.5, 12), v(-4, 4.5, 14), v(8, 5, 12), v(14, 8, -2), v(0, 16, 24)],
    target: [v(-8, 1, -17), v(-10, 1.5, -12), v(0, 3, 0), v(0, 3.5, 0), v(0, 3, 0), v(0, 3, 0), v(0, 3, 0), v(0, 3, 0), v(0, 2, 0)],
  },
  // 10 Pembaharuan dan Kemerdekaan: tiga perhentian (t 0,2 / 0,5 / 0,8): mesin cetak (diorama), pandangan lebar, masjid nasional
  10: {
    pos: [v(-34, 4, 14), v(-34, 4, 9), v(-20, 8, 25), v(0, 12, 45), v(-10, 14, 50), v(10, 12, 42), v(22, 10, 40), v(30, 9, 34), v(45, 12, 38)],
    target: [v(-40, 2, 0), v(-40, 2, 0), v(10, 5, 0), v(20, 6, 0), v(25, 6, 0), v(30, 8, 0), v(30, 8, 0), v(30, 8, 0), v(30, 6, 0)],
  },
  // 11 Dunia Hari Ini: tiga perhentian (t 0,2 / 0,5 / 0,8): masjid bergaya modern dari plaza, dari samping, menjauh
  11: {
    pos: [v(2, 8, 40), v(0, 7, 34), v(-14, 9, 30), v(-24, 10, 18), v(-26, 10, 6), v(-20, 14, -14), v(0, 18, -28), v(14, 20, -40), v(30, 24, -50)],
    target: [v(0, 8, 0), v(0, 8, 0), v(0, 8, 0), v(0, 8, 0), v(0, 8, 0), v(0, 8, 0), v(0, 8, 0), v(0, 8, 0), v(0, 6, 0)],
  },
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
