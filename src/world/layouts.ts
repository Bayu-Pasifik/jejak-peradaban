/** Tata letak blok kasar tiap dunia (placeholder T2.1). Tanpa sosok makhluk; diganti model nyata di Fase 3 dan seterusnya. */
export type ShapeType = 'box' | 'cyl' | 'cone' | 'dome' | 'ring' | 'plane'
export interface Shape {
  t: ShapeType
  /** Posisi pusat. */
  p: [number, number, number]
  /** Skala sumbu. */
  s: [number, number, number]
  c: string
  m?: number
  r?: number
}

const dome = (x: number, y: number, z: number, r: number, c = '#c9a45c'): Shape => ({ t: 'dome', p: [x, y, z], s: [r, r, r], c, m: 0.6, r: 0.35 })
const minaret = (x: number, z: number, h: number, c = '#e8dcc0'): Shape[] => [
  { t: 'cyl', p: [x, h / 2, z], s: [0.35, h, 0.35], c, r: 0.8 },
  { t: 'cone', p: [x, h + 0.7, z], s: [0.5, 1.4, 0.5], c: '#8aa6a0', r: 0.6 },
]
const palm = (x: number, z: number, h = 3): Shape[] => [
  { t: 'cyl', p: [x, h / 2, z], s: [0.22, h, 0.22], c: '#6a4a2a', r: 0.95 },
  { t: 'dome', p: [x, h, z], s: [1.1, 0.45, 1.1], c: '#3d5a2a', r: 0.9 },
]
const col = (x: number, z: number, h = 2.4, c = '#d9c8a4'): Shape => ({ t: 'cyl', p: [x, h / 2, z], s: [0.28, h, 0.28], c, r: 0.85 })

export const LAYOUTS: Record<number, Shape[]> = {
  // 0 Makkah menjelang kenabian: lembah berbatu, bangunan kubus gelap, kurma
  0: [
    { t: 'cone', p: [-15, 3, -10], s: [9, 6, 9], c: '#5a4632', r: 1 },
    { t: 'cone', p: [14, 3.5, -12], s: [10, 7, 10], c: '#4e3c2a', r: 1 },
    { t: 'cone', p: [0, 2.5, -20], s: [12, 5, 12], c: '#6a5238', r: 1 },
    { t: 'box', p: [0, 1.1, 0], s: [2.2, 2.2, 2], c: '#1c1814', r: 0.9 },
    { t: 'ring', p: [0, 0.05, 0], s: [5, 1, 5], c: '#8a7a5a', r: 1 },
    ...palm(-7, 3), ...palm(8, 5, 3.4), ...palm(6, -6, 2.8),
    { t: 'box', p: [-9, 0.6, -3], s: [2.4, 1.2, 2], c: '#7a5f40', r: 1 },
    { t: 'box', p: [10, 0.6, -1], s: [2, 1.2, 2.6], c: '#76593a', r: 1 },
  ],
  // 1 Wahyu dan Madinah: halaman bata lumpur, tiang batang kurma, kebun kurma
  1: [
    { t: 'box', p: [0, 0.4, -2], s: [10, 0.8, 8], c: '#7a5f40', r: 1 },
    ...[-4, -2, 0, 2, 4].flatMap((x) => [{ t: 'cyl', p: [x, 1.6, -4], s: [0.22, 3.2, 0.22], c: '#6a4a2a', r: 0.95 } as Shape]),
    { t: 'box', p: [0, 3.3, -4], s: [10.4, 0.25, 3], c: '#3f5a2a', r: 1 },
    ...palm(-9, 4), ...palm(-11, 0, 3.6), ...palm(9, 3), ...palm(11, -1, 3.4), ...palm(7, 7, 3),
    { t: 'cone', p: [-16, 2.5, -12], s: [8, 5, 8], c: '#5a4632', r: 1 },
  ],
  // 2 Khulafaur Rasyidin dan Umayyah: Kubah Shakhrah (segi delapan, kubah emas) dan halaman bertiang
  2: [
    { t: 'cyl', p: [0, 1.8, 0], s: [3.2, 3.6, 3.2], c: '#3a6a8a', r: 0.5 },
    dome(0, 3.6, 0, 2.7),
    { t: 'box', p: [0, 0.2, 0], s: [14, 0.4, 14], c: '#d9c8a4', r: 0.9 },
    ...[-6, -3, 3, 6].flatMap((x) => [col(x, 6.2), col(x, -6.2)]),
    ...minaret(-8, -7, 7), ...minaret(8, -7, 7),
  ],
  // 3 Baghdad: kota bundar, kubah hijau di tengah, empat gerbang, sungai
  3: [
    { t: 'ring', p: [0, 0.1, 0], s: [9, 2, 9], c: '#a88c64', r: 0.95 },
    { t: 'ring', p: [0, 0.1, 0], s: [6.5, 1.2, 6.5], c: '#9a7e58', r: 0.95 },
    { t: 'cyl', p: [0, 1.4, 0], s: [2.2, 2.8, 2.2], c: '#d9c8a4', r: 0.85 },
    dome(0, 2.8, 0, 2, '#2f8a5a'),
    ...[[9, 0], [-9, 0], [0, 9], [0, -9]].map(([x, z]) => ({ t: 'box', p: [x, 1.2, z], s: [1.6, 2.4, 1.6], c: '#b49a70', r: 0.9 }) as Shape),
    { t: 'plane', p: [0, 0.03, -16], s: [60, 6, 1], c: '#3a6a8a', m: 0.2, r: 0.2 },
    ...[-4, 4].map((x) => ({ t: 'box', p: [x, 0.7, 4], s: [1.6, 1.4, 1.6], c: '#c4a678', r: 0.95 }) as Shape),
  ],
  // 4 Cordoba dan Granada: hutan tiang, halaman dengan kolam
  4: [
    { t: 'box', p: [0, 0.15, 0], s: [20, 0.3, 14], c: '#c9b890', r: 0.95 },
    ...[-8, -6, -4, -2, 2, 4, 6, 8].flatMap((x) => [-4, -1.5].map((z) => col(x, z, 2.6, '#e8dcc0'))),
    { t: 'box', p: [0, 2.85, -2.7], s: [18.6, 0.35, 5], c: '#a8453a', r: 0.9 },
    { t: 'plane', p: [0, 0.35, 5], s: [8, 1, 3], c: '#4a7a90', m: 0.3, r: 0.15 },
    ...[-8, 8].map((x) => ({ t: 'cone', p: [x, 1.6, 6], s: [0.9, 3.2, 0.9], c: '#2f5a2f', r: 0.9 }) as Shape),
  ],
  // 5 Kairo dan Fez: menara, madrasah, halaman
  5: [
    { t: 'box', p: [0, 1.5, -4], s: [12, 3, 4], c: '#c4a678', r: 0.95 },
    dome(-3, 3, -4, 1.6, '#b49a70'),
    dome(3, 3, -4, 1.6, '#b49a70'),
    ...minaret(-6.5, -4, 9), ...minaret(6.5, -4, 8),
    { t: 'box', p: [0, 0.1, 3], s: [14, 0.2, 9], c: '#d4c29c', r: 0.9 },
    { t: 'box', p: [-9, 1.3, 3], s: [2.4, 2.6, 8], c: '#b49a70', r: 0.95 },
    { t: 'box', p: [9, 1.3, 3], s: [2.4, 2.6, 8], c: '#b49a70', r: 0.95 },
  ],
  // 6 Samarkand: Registan, tiga bangunan beriwan dan kubah pirus
  6: [
    { t: 'box', p: [0, 3.2, -6], s: [6, 6.4, 2.4], c: '#c9a45c', r: 0.7 },
    { t: 'box', p: [0, 2.6, -6.01], s: [2.4, 4.4, 2.4], c: '#1e3a5f', r: 0.6 },
    { t: 'box', p: [-8, 3, 0], s: [2.4, 6, 6], c: '#c9a45c', r: 0.7 },
    { t: 'box', p: [8, 3, 0], s: [2.4, 6, 6], c: '#c9a45c', r: 0.7 },
    dome(-8, 6, 0, 2, '#2aa6b8'), dome(8, 6, 0, 2, '#2aa6b8'),
    ...minaret(-5, -6, 8, '#c9a45c'), ...minaret(5, -6, 8, '#c9a45c'),
    { t: 'box', p: [0, 0.1, 0], s: [16, 0.2, 12], c: '#d4c29c', r: 0.9 },
  ],
  // 7 Istanbul: kubah utama dengan semi-kubah dan empat menara, Tanduk Emas
  7: [
    { t: 'box', p: [0, 2, 0], s: [8, 4, 8], c: '#c4a678', r: 0.9 },
    dome(0, 4, 0, 3.6, '#7a8a96'),
    dome(-5, 3.2, 0, 2, '#7a8a96'), dome(5, 3.2, 0, 2, '#7a8a96'),
    ...minaret(-6, -6, 10), ...minaret(6, -6, 10), ...minaret(-6, 6, 10), ...minaret(6, 6, 10),
    { t: 'plane', p: [0, 0.03, 16], s: [70, 18, 1], c: '#2f5a7a', m: 0.2, r: 0.2 },
  ],
  // 8 Isfahan dan Agra: pelataran marmer putih, kubah, empat menara, kolam panjang
  8: [
    { t: 'box', p: [0, 0.6, -4], s: [8, 1.2, 8], c: '#efe9dc', r: 0.5 },
    { t: 'box', p: [0, 2.6, -4], s: [5, 2.8, 5], c: '#efe9dc', r: 0.5 },
    dome(0, 4, -4, 2.6, '#efe9dc'),
    ...minaret(-5, -8, 7, '#efe9dc'), ...minaret(5, -8, 7, '#efe9dc'), ...minaret(-5, 0, 7, '#efe9dc'), ...minaret(5, 0, 7, '#efe9dc'),
    { t: 'plane', p: [0, 0.04, 6], s: [3, 14, 1], c: '#3a6a8a', m: 0.4, r: 0.1 },
    { t: 'box', p: [-7, 0.2, 6], s: [3, 0.4, 14], c: '#3f6a3a', r: 1 },
    { t: 'box', p: [7, 0.2, 6], s: [3, 0.4, 14], c: '#3f6a3a', r: 1 },
  ],
  // 9 Nusantara: atap tumpang tiga, pohon tropis, laut
  9: [
    { t: 'box', p: [0, 1, 0], s: [7, 2, 7], c: '#6a4a2a', r: 0.9 },
    { t: 'cone', p: [0, 3, 0], s: [5.4, 1.8, 5.4], c: '#4a3a2a', r: 0.9 },
    { t: 'cone', p: [0, 4.6, 0], s: [3.8, 1.6, 3.8], c: '#4a3a2a', r: 0.9 },
    { t: 'cone', p: [0, 6, 0], s: [2.4, 1.6, 2.4], c: '#4a3a2a', r: 0.9 },
    ...palm(-8, 3, 4.2), ...palm(8, 4, 4.6), ...palm(-10, -3, 4), ...palm(10, -4, 4.2),
    { t: 'plane', p: [0, 0.03, 18], s: [70, 20, 1], c: '#2f7a8a', m: 0.2, r: 0.2 },
    { t: 'cone', p: [-18, 3, -14], s: [10, 7, 10], c: '#2f5a3a', r: 1 },
  ],
  // 10 Pembaharuan dan Kemerdekaan: masjid negara bermenara tunggal, blok kota
  10: [
    { t: 'box', p: [0, 1.5, 0], s: [9, 3, 9], c: '#cfcfc8', r: 0.7 },
    dome(0, 3, 0, 4, '#b8b8b0'),
    { t: 'box', p: [8, 5, -5], s: [1.2, 10, 1.2], c: '#cfcfc8', r: 0.7 },
    ...[[-12, -4], [-12, 4], [12, 6], [14, -2]].map(([x, z]) => ({ t: 'box', p: [x, 2 + Math.abs(x % 5), z], s: [3, 4 + Math.abs(x % 5) * 2, 3], c: '#8a8a86', r: 0.8 }) as Shape),
  ],
  // 11 Dunia hari ini: menara kaca, masjid kontemporer
  11: [
    { t: 'box', p: [0, 1.2, 0], s: [6, 2.4, 6], c: '#d8d4c8', r: 0.6 },
    dome(0, 2.4, 0, 3, '#c9d4d8'),
    ...[[-9, -3, 9], [-6, -7, 12], [9, -4, 10], [6, -9, 14], [12, 3, 8]].map(([x, z, h]) => ({ t: 'box', p: [x, h / 2, z], s: [2.2, h, 2.2], c: '#3a5a7a', m: 0.7, r: 0.15 }) as Shape),
    ...minaret(-5, 5, 8, '#d8d4c8'),
  ],
}
