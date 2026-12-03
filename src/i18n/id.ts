/** Kamus UI bahasa Indonesia. Kunci stabil; bahasa lain (en, ar) menambah berkas dengan kunci yang sama. */
export const id = {
  'app.title': 'Jejak Peradaban',
  'app.tagline': 'Perjalanan sejarah peradaban Islam dari Makkah hingga dunia hari ini.',
  'loader.label': 'Menyiapkan perjalanan',
  'hud.world': 'Dunia {n} dari {total}',
  'hud.quality': 'kualitas {q}',
  'scroll.aria': 'Gulir atau tekan panah untuk menjelajah; tombol angka melompat antar dunia',
  'fallback.nowebgl': 'Peramban ini tidak mendukung WebGL.',
  'fallback.failed': 'Tampilan 3D gagal dimuat.',
  'fallback.note': 'Berikut ringkasan tanpa tampilan 3D.',
} as const

export type MessageKey = keyof typeof id
