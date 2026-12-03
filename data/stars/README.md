# Katalog bintang (Hipparcos)

- Berkas: `hip-v65.tsv`, 8.878 baris bintang dengan V ≤ 6,5 dari Hipparcos Main Catalogue (ESA 1997), VizieR `I/239/hip_main`.
- Kolom: HIP, RAICRS, DEICRS (derajat, epos J1991,25), Plx (mas), pmRA, pmDE (mas/tahun), Vmag, B-V.
- Diunduh: 2026-12-04 lewat mirror VizieR di `vizier.cfa.harvard.edu` (server utama CDS Strasbourg mengembalikan 404 untuk kueri otomatis saat dicoba). Kueri lengkap tercatat di kepala berkas.
- Lisensi: data ESA, **CC BY-NC 3.0 IGO** (DECISIONS D-02). Situs harus tetap non-komersial dan menyebut ESA (atribusi di T0.14).
- Delapan baris tidak punya posisi atau magnitudo dan dilewati oleh `tools/stars/build-sky.mjs`, sehingga keluaran berisi 8.870 bintang.

## Keluaran

`npm run build:sky` menjalankan `tools/stars/build-sky.mjs` dan menulis `public/data/sky-<tahun>.bin` (Float32 `[x, y, z, V, B-V]`, vektor satuan ekuatorial epos tanggal) beserta `.json`. Bawaan: tahun 600 dan 2026, masing-masing sekitar 173 KB.

Metode: gerak diri linear dari J1991,25 tanpa kecepatan radial, lalu presesi Lieske 1977 dari J2000. Cukup untuk tampilan visual; bukan untuk astrometri (galat bisa beberapa menit busur untuk bintang bergerak cepat pada selisih 1400 tahun).

Pemeriksaan: Polaris dec 89,37° (2026) dan 81,56° (600 M); Sirius RA 6,77 jam (2026). Halaman uji: `dev/sky-test.html`.
