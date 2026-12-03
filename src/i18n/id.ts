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
  'footer.noncommercial': 'Situs non-komersial',
  'footer.credits': 'Kredit',
  'credits.title': 'Kredit dan lisensi',
  'credits.close': 'Tutup',
  'credits.stars': 'Posisi bintang: katalog Hipparcos, European Space Agency (ESA), lisensi CC BY-NC 3.0 IGO. Dipakai secara non-komersial.',
  'credits.quran': "Teks Al-Qur'an: Tanzil Project (tanzil.net), naskah Uthmani, lisensi CC BY 3.0. Teks tidak diubah.",
  'credits.fonts': 'Huruf: Amiri Quran, Cormorant Garamond, dan Inter (SIL Open Font License 1.1).',
  'credits.note': 'Rekonstruksi visual bersifat interpretatif. Daftar sumber lengkap ada di repositori proyek.',
  'fallback.note': 'Berikut ringkasan tanpa tampilan 3D.',
} as const

export type MessageKey = keyof typeof id
