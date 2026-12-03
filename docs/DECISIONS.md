# Catatan Keputusan

Keputusan yang mengikat dokumen lain. Tiap entri: konteks, pilihan, keputusan, alasan, syarat, dan siapa yang dapat membatalkan.

## D-01 Font teks Al-Qur'an (2026-12-04)

**Konteks.** Teks Al-Qur'an dari Tanzil (Uthmani) harus ditampilkan dengan font yang benar menampilkan harakat dan tanda baca Mushaf. Font KFGQPC Uthmanic Hafs awalnya direncanakan, tetapi lisensinya tidak jelas (VERIFICATION V-53).

**Pilihan.**
| Opsi | Lisensi | Catatan |
|------|---------|---------|
| KFGQPC Uthmanic Hafs | Bertentangan antar sumber: milik KFGQPC, tidak boleh direproduksi atau diubah tanpa izin tertulis, versus salinan yang menyebut gratis. Klausul resmi tidak terbaca | Standar Mushaf Madinah, tetapi risiko hukum |
| **Amiri Quran** | SIL OFL 1.1 (Fontsource, CTAN, Wikipedia sepakat) | Khusus penulisan Al-Qur'an, dirancang Khaled Hosny dan Sebastian Kosch; boleh disajikan sebagai web font |
| Scheherazade New | SIL OFL | Cakupan Unicode Arab luas; dukungan ortografi Uthmani tidak terverifikasi (variannya Kitab dibuat untuk teks Qur'an) |

**Keputusan.** Pakai **Amiri Quran** sebagai font utama teks Al-Qur'an. Cadangan: Scheherazade New. KFGQPC tidak dipakai kecuali ada izin tertulis dari KFGQPC.

**Alasan.** Lisensi terbuka dan jelas; dirancang khusus untuk teks Al-Qur'an; tanpa risiko hukum; mudah di-host sendiri.

**Syarat dan pekerjaan lanjutan.**
- T0.12: uji render ayat yang dipakai (Al-Alaq 96:1–5, Al-Fil 105:1–5, ayat lain bila ditambah) terhadap Mushaf Madinah; bila ada tanda yang salah tampil, periksa versi font atau gunakan Scheherazade New.
- Teks diambil verbatim dari Tanzil, tanpa mengubah karakter (syarat lisensi Tanzil).
- Jangan menyimpulkan kesesuaian dengan Mushaf Madinah dari lisensi; periksa visual.
- Beri atribusi font (OFL) di halaman kredit.
- Tinjauan ahli (T10.3) atas tampilan akhir ayat.

**Dapat dibatalkan jika.** KFGQPC memberi izin tertulis yang jelas untuk web hosting, atau uji T0.12 menunjukkan cacat render pada kedua font OFL.

## D-02 Sumber katalog bintang (2026-12-04)

**Konteks.** Dunia 0 menampilkan langit malam Makkah abad ke-6 sampai ke-7 dengan bintang nyata (posisi dikoreksi gerak diri dan presesi). Hipparcos ternyata CC BY-NC 3.0 IGO, bukan domain publik (V-54).

**Pilihan.**
| Opsi | Lisensi | Catatan |
|------|---------|---------|
| **Hipparcos langsung (ESA)** | CC BY-NC 3.0 IGO, atribusi wajib, hanya non-komersial | 118.218 bintang; lengkap dan posisinya presisi; syarat non-komersial |
| Yale Bright Star Catalogue | Tidak ada pernyataan lisensi eksplisit; salinan NASA berlabel "U.S. government work" tetapi metadata tidak konsisten | Hanya ±9.110 bintang, cukup untuk mata telanjang; status hukum tidak pasti |
| HYG database | CC BY-SA 4.0 | Menggabungkan Hipparcos, Yale, Gliese; berlisensi lebih longgar dibanding Hipparcos NC, tetapi apakah relisensi ini sah terhadap data sumber Hipparcos tidak terverifikasi; share-alike mewajibkan data turunan sama lisensinya |
| Gaia (ESA) | "Open and free to use", kredit ESA/Gaia/DPAC | Terbuka, tetapi bintang paling terang kurang andal di Gaia (dari pengetahuan umum, belum diverifikasi di sesi ini), sehingga tidak ideal untuk mata telanjang |

**Keputusan.** Pakai **Hipparcos langsung dari ESA**, subset bintang kasat mata (V ≤ 6,5), dan tetapkan situs **non-komersial** (tanpa iklan, penjualan, atau langganan). Beri atribusi ESA. Hasil pemrosesan (`.bin`) tidak diperlakukan sebagai domain publik; sebutkan sumber dan lisensi di berkas dan halaman kredit.

**Alasan.** Satu sumber yang jelas lisensinya dan kualitasnya tinggi; proyek ini portofolio non-komersial di GitHub Pages sehingga syarat NC dapat dipenuhi; menghindari ketidakpastian relisensi HYG dan status hukum Yale BSC.

**Syarat.**
- Situs tidak boleh dimonetisasi (iklan, produk berbayar, afiliasi, donasi wajib). Bila rencana berubah, keputusan ini harus dibuka kembali (D-02 batal).
- Atribusi: "ESA, 1997, The Hipparcos and Tycho Catalogues, ESA SP-1200" ditambah tautan CC BY-NC 3.0 IGO; tuliskan bahwa data diolah (subset dan penyesuaian epos).
- Proses data: skrip di `tools/stars/` (T0.13); simpan versi dan tanggal unduh; periksa ulang ketentuan di cosmos.esa.int sebelum rilis.
- Pernyataan "situs non-komersial" di footer dan README (T0.14).

**Dapat dibatalkan jika.** Proyek akan dimonetisasi; atau ESA/pemegang hak memberi izin lain; atau ditemukan sumber bintang berlisensi lebih longgar yang tervalidasi (misal Gaia untuk bintang redup ditambah catalog bintang terang berlisensi jelas).

## Catatan
- Kedua keputusan berbasis hasil pencarian web (lihat VERIFICATION §7 dan hasil putaran keempat di bawah); belum ditinjau penasihat hukum. Bila proyek akan didistribusikan secara komersial atau di luar portofolio pribadi, minta nasihat hukum.
- Sumber lisensi yang dibaca: halaman Fontsource, CTAN, Wikipedia (Amiri); halaman ESA (Hipparcos); halaman astronexus dan Codeberg (HYG); halaman Gaia ESA; halaman Tanzil. Teks lisensi asli tiap font dan katalog harus diunduh dan diarsipkan saat dipakai (`licenses/` di repo).

## D-03 Keputusan blokir Fase 0 (2026-12-04)

Memakai rekomendasi sementara di PRD §11. Pemilik proyek dapat mengubahnya kapan saja; perubahan dicatat sebagai entri baru.

| ID | Pertanyaan | Keputusan | Catatan |
|----|-----------|-----------|---------|
| K1 | Nama final | **Jejak Peradaban** | Nama repositori `jejak-peradaban` |
| K2 | Cakupan MVP | **Beta 1 = dunia 1, 3, 4, 7, 9** (penomoran SCOPE-V2), lalu 0 dan 2, lalu 5, 6, 8, lalu 10 dan 11 | Sesuai SCOPE-V2 §9 |
| K3 | Audio | **Ambient dan instrumental tanpa vokal; tanpa Al-Qur'an atau azan sebagai latar**; dimulai senyap | Sumber CC0 atau buatan sendiri |
| K4 | Penanggalan | **Masehi dan Hijriah** | Rumus pendekatan hanya untuk label umum |
| K5 | Peninjau konten | **Belum ditetapkan** | Wajib sebelum rilis 1.0 (T10.2); tidak memblokir pengembangan |
| K6 | Hosting aset berat | **GitHub Pages dulu**; pindah ke CDN bila total aset > 800 MB atau berkas > 90 MB | Diputuskan ulang di T9.5 |
| K7 | Bahasa | **Indonesia dahulu**, struktur i18n disiapkan | |
| K8 | Font Al-Qur'an dan katalog bintang | Lihat D-01 dan D-02 | |

## D-04 Cara kerja (2026-12-04)

- Tugas dikerjakan satu per satu dari `docs/TASKS.md`. Tiap tugas selesai: centang, **verifikasi di browser** (untuk tugas yang menyentuh tampilan atau perilaku), lalu commit dan push ke `main`.
- Satu commit per tugas (atau per kelompok yang tak terpisahkan, dicatat di pesan commit).
- Tugas yang tidak punya tampilan (dokumen, konfigurasi) diverifikasi dengan cara yang relevan (build, lint, uji skrip) dan dicatat.
- Tugas bertanda **(reviu)** tidak dianggap selesai penuh tanpa tinjauan ahli; tandai `[~]` sampai ditinjau.
