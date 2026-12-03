# Teks Al-Qur'an (Tanzil)

- Berkas: `quran-uthmani.txt`
- Sumber: Tanzil Project, https://tanzil.net, naskah Uthmani, versi 1.1 (tertulis di kepala berkas)
- Diunduh: 2026-12-04, dari `https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true` (format `sura|ayat|teks`)
- SHA-256: `bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8`
- Jumlah baris ayat: 6236
- Lisensi: CC BY 3.0 menurut ketentuan di kepala berkas: boleh disalin dan disebarkan **apa adanya**, **dilarang mengubah teks**, sumber (Tanzil Project) harus jelas disebut dengan tautan ke tanzil.net, dan pemberitahuan hak cipta harus ikut di setiap salinan atau turunan yang memuat bagian substansial.

## Aturan pemakaian

1. Berkas ini tidak boleh disunting. Jika diperbarui, unduh ulang, perbarui versi, tanggal, dan hash di sini.
2. Kepala ketentuan di berkas harus tetap utuh.
3. Teks hanya ditampilkan dengan font Amiri Quran (DECISIONS D-01), tanpa diubah, dan tidak dibuat oleh AI.
4. Ayat pertama setiap surah (kecuali Al-Fatihah dan At-Taubah) di berkas ini **diawali basmalah dalam baris yang sama**, misalnya `96|1` berisi basmalah lalu "ٱقْرَأْ ...". Untuk menampilkan ayat 1 saja, pemuat harus memisahkan awalan basmalah (empat kata pertama, tepat sama dengan ayat 1:1) tanpa mengubah huruf mana pun, dan hasilnya wajib diuji (T0.12).
5. Atribusi tampil di halaman kredit dan footer (T0.14).

## Hasil uji render (T0.12, 2026-12-04)

Halaman uji: `dev/quran-test.html` (hanya dev, lewat `npm run dev` di `/dev/quran-test.html`; tidak ikut build produksi). Ayat dimuat dari berkas ini, awalan basmalah dipisah pada ayat 1.

- Al-Alaq 96:1–5 dan Al-Fil 105:1–5 diuji dengan Amiri Quran dan Scheherazade New (cadangan), ukuran 40 px.
- Pemisahan basmalah: 96:1 = "ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ", 105:1 = "أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَٰبِ ٱلْفِيلِ". Jumlah ayat termuat 6236.
- Kedua font memuat subset Arab (U+0600–06FF, U+0750–077F). Tidak ada glyph hilang (kotak kosong) pada sepuluh ayat uji.
- Terlihat benar: harakat, syiddah, tanwin, alif wasla (ٱ), alif kecil (ٰ), dan tanda iqlab (ۭ) di 105:5.
- Tanda waqf tidak muncul di sepuluh ayat ini; perlu diuji pada ayat lain sebelum dipakai (misalnya Al-Baqarah).
- **Belum dilakukan:** perbandingan visual dengan Mushaf Madinah oleh orang yang menguasai rasm Utsmani. Tetap `[~]` sampai ditinjau (K5).
- Amiri Quran tetap dipilih (D-01); Scheherazade New hanya cadangan bila ada glyph yang gagal.
