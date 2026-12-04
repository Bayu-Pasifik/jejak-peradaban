# Jejak Peradaban

Perjalanan sinematik 3D melintasi sejarah peradaban Islam. Pengguna menggulir (scroll) untuk berpindah antar zaman dan kota; tiap kota adalah satu "dunia" 3D (React Three Fiber) berupa **rekonstruksi interpretatif**, bukan denah terukur.

Situs: <https://bayu-pasifik.github.io/jejak-peradaban/> (non-komersial). Status: **beta (v0.9.0), seluruh naskah berstatus draf dan belum ditinjau ahli.**

## Apa yang sudah ada

| Dunia (id) | Isi | Keadaan |
|------------|-----|---------|
| 0 Makkah menjelang kenabian | lembah, Ka'bah, pasar kafilah (tanpa sosok), langit berbintang menjadi fajar | adegan 3D, 3 perhentian |
| 1 Wahyu dan Madinah | adegan Makkah yang sama, masjid awal Madinah di landasan | 7 perhentian (Iqra sampai wafat) |
| 2 Khulafaur Rasyidin dan Umayyah | Kubah Shakhrah, Masjid Umayyah Damaskus | adegan 3D, 4 perhentian |
| 3 Baghdad | Kota Bundar, istana, Tigris, astrolab | adegan 3D, 6 perhentian |
| 4 Cordoba dan Granada | Mezquita, mihrab, taman, Alhambra | adegan 3D, 7 perhentian |
| 5 Kairo dan Fez | Al-Azhar, al-Qarawiyyin, menara | adegan 3D, 3 perhentian |
| 6 Samarkand | Registan, observatorium, Gur-e-Amir | adegan 3D, 3 perhentian |
| 7 Istanbul | Hagia Sophia, Sulaymaniyah, selat | adegan 3D, 7 perhentian |
| 8 Isfahan dan Agra | Masjid Imam dan Taj Mahal (sangat disederhanakan) | adegan 3D, 3 perhentian |
| 9 Nusantara | pelabuhan, Masjid Agung Demak | adegan 3D, 5 perhentian |
| 10 Pembaharuan dan Kemerdekaan, 11 Dunia Hari Ini | mesin cetak (diorama) dan masjid nasional bergaya modern (bukan replika) | adegan 3D sederhana, 3 perhentian masing-masing |

Fitur: rel garis waktu (Masehi dan Hijriah), panel perhentian dengan fakta kunci dan rujukan, interlude 3D (astrolab, alat bedah, peta Piri Reis, kamera obscura, jam air, kompas), mode Jelajah (orbit terbatas dan hotspot), kartu tokoh dan karya tanpa potret, kartu bagikan PNG, suara alam yang disintesis sendiri dan backsound instrumental per dunia buatan ACE-Step lewat ComfyUI (mulai senyap, tanpa vokal), gerak berkurang, konten semantik untuk pembaca layar, halaman statis tanpa WebGL, kualitas adaptif (ultra sampai low).

## Prinsip

1. **Adab dan akurasi dahulu.** Tidak ada gambar Nabi, para nabi, atau sahabat; tidak ada sosok bernyawa; tidak ada kaligrafi atau tulisan Arab buatan generator gambar; tidak ada azan atau lantunan sebagai latar.
2. **Jujur soal batas.** Ukuran bangunan ilustratif; sumber riset berasal dari ringkasan web dan dicatat apa adanya di `docs/VERIFICATION.md`; klaim yang diperdebatkan ditulis dengan kata hati-hati.
3. **Hanya aset yang sah.** Karya sendiri, CC0, atau domain publik; katalog bintang Hipparcos berlisensi CC BY-NC 3.0 IGO (hanya non-komersial). Lihat `docs/credits.md`.

## Menjalankan

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # periksa konten, tsc, vite build
npm run check:content
```

## Pengujian dan audit

```bash
npm run e2e:all      # semua rangkaian Playwright (butuh server dev di :5173; jalankan satu per satu, jangan paralel)
node tools/e2e/all.mjs http://localhost:5173
npm run audit:contrast   # kontras WCAG antarmuka
npm run audit:adab       # pemeriksaan adab otomatis
npm run audit:bundle     # ukuran bundel (mentah, gzip, Brotli)
npm run e2e:vitals       # FCP, LCP, CLS, TBT
```

Uji dijalankan di Chromium desktop dengan GPU nyata. Uji ponsel hanya emulasi; Safari iOS dan Android nyata belum diuji. Lighthouse resmi belum dijalankan.

## Struktur

| Jalur | Isi |
|-------|-----|
| `src/` | aplikasi React (dunia di `src/world`, UI di `src/ui`, mixer di `src/audio`, data di `src/data`) |
| `public/models`, `public/textures` | model glTF (meshopt) dan tekstur KTX2 |
| `tools/blender` | skrip Blender (bmesh) yang menghasilkan semua model |
| `comfy/` | skrip ComfyUI untuk tekstur material (bukan untuk fakta atau tulisan) |
| `tools/e2e` | uji end-to-end dan alat ukur |
| `docs/` | PRD, desain, arsitektur, naskah, log verifikasi, kredit, paket tinjauan |

## Dokumen

| Berkas | Isi |
|--------|-----|
| `docs/TASKS.md` | daftar kerja per fase dengan status dan batas jujur tiap tugas |
| `docs/CONTENT.md` | naskah, aturan adab dan akurasi, riset per dunia |
| `docs/VERIFICATION.md` | log verifikasi fakta (BELUM, LEMAH, DEBAT) |
| `docs/credits.md` | atribusi aset, lisensi, tabel pemeriksaan fakta, kontras |
| `docs/REVIEW-PACKET.md` | paket untuk peninjau ahli (peninjau belum ditetapkan) |
| `docs/PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `ASSET-PIPELINE.md`, `SCOPE-V2.md`, `DECISIONS.md` | perencanaan dan keputusan |

## Lisensi dan kredit

Kode proyek: belum ditetapkan lisensinya (hubungi pemilik repositori). Aset dan atribusi pihak ketiga ada di `docs/credits.md` dan halaman Kredit di dalam situs. Situs ini non-komersial.
