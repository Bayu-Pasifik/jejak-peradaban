# Jejak Peradaban — Product Requirements Document

> **Penomoran dunia (v2, berlaku).** Dokumen ini ditulis saat cakupan masih delapan dunia (v1). Sekarang ada dua belas dunia bernomor 0–11 (`SCOPE-V2.md` §2, id yang sama di `src/data/worlds.json`; rute `#/dunia/N` berbasis 1, jadi dunia v2 nomor 3 = `#/dunia/4`). Pemetaan: v1 0 → v2 0 dan 1; v1 1 → 2; v1 2 → 3; v1 3 → 4; v1 4 → 5; v1 5 → 6; v1 6 → 7; v1 7 → 9; baru: 8 Isfahan dan Agra, 10 Pembaharuan dan Kemerdekaan, 11 Dunia Hari Ini. Bila teks di bawah menyebut "dunia 0–7" atau nomor lama, baca lewat pemetaan ini.

Nama kerja: **Jejak Peradaban**. Pengalaman web 3D sinematik tentang sejarah peradaban Islam, digerakkan oleh scroll. Dokumen pendamping: `DESIGN.md`, `TASKS.md`, `ARCHITECTURE.md`, `ASSET-PIPELINE.md`, `CONTENT.md`.

> **Pembaruan lingkup:** rentang dan daftar dunia diperluas menjadi 12 dunia (sekitar 570 M sampai hari ini). Lihat `SCOPE-V2.md`; dokumen tersebut berlaku bila berbeda dari §4 di bawah.

Status: draf 1, 2026-12-04. Struktur teknis diturunkan dari Portal Journey dan Cosmic Zoom (R3F, scroll layer, tier kualitas, e2e Playwright); konsep dan konten baru.

## 1. Ringkasan

Satu halaman, satu perjalanan. Pengguna menggulir dan kamera melayang melewati delapan "dunia": delapan kota dan zaman yang membentuk peradaban Islam. Tiap dunia adalah adegan 3D fotorealistik dengan landmark arsitektur berpoligon tinggi, cahaya yang sesuai waktu dan iklim kota, dan satu tema ilmu atau seni (astronomi, optik, kedokteran, matematika, mekanika, kaligrafi, arsitektur, perdagangan maritim).

Perpindahan antar dunia memakai portal sinematik: kamera menembus langit, kabut, atau kubah menuju kota berikutnya, sambil penanda garis waktu bergerak dari tahun 610 M hingga abad ke-16 M.

## 2. Tujuan dan non-tujuan

### Tujuan
1. Memberi pengalaman visual yang memukau dan realistik, dengan arsitektur yang dikenali dan detail ornamen yang tajam.
2. Menyampaikan narasi sejarah yang akurat, berimbang, dan beradab; tiap klaim dapat ditelusuri ke rujukan (`CONTENT.md`, `credits.md`).
3. Berjalan mulus: 60 fps desktop kelas menengah (tier High), 30 fps ponsel (tier Low), lewat streaming dunia, LOD, dan kuantisasi.
4. Hosting statis gratis (GitHub Pages), tanpa backend dan tanpa akun.
5. Menjadi portofolio teknis: pipeline Blender (high-poly, bake) + ComfyUI (tekstur) + R3F terdokumentasi.
6. Menampilkan kontribusi Nusantara sebagai bagian utuh dari peradaban Islam, bukan catatan kaki.

### Non-tujuan
- Bukan buku teks atau ensiklopedia lengkap; tiap dunia memuat sorotan, bukan seluruh sejarah.
- Bukan simulasi kota historis yang akurat sampai denah; rekonstruksi bersifat interpretatif dan diberi label.
- Bukan media dakwah atau polemik mazhab; narasi sejarah-budaya dan sains.
- Tidak ada visualisasi sosok Nabi, para nabi, malaikat, atau sahabat (lihat `CONTENT.md` §2).
- Tidak ada VR/AR, akun, komentar, atau gim pada versi 1.
- Bahasa versi 1: Indonesia. Inggris dan Arab dipertimbangkan setelah rilis (struktur teks disiapkan i18n).

## 3. Pengguna dan skenario

| Persona | Kebutuhan | Skenario utama |
|---------|-----------|----------------|
| Penonton umum | Pengalaman memukau, singkat, mudah dibagikan | Buka tautan, scroll 6–10 menit, bagikan tangkapan layar |
| Pelajar dan guru | Memahami urutan zaman dan kontribusi ilmu | Berhenti di tiap dunia, baca ringkasan, buka kartu tokoh dan karya |
| Pencinta arsitektur dan seni | Melihat detail ornamen dan kaligrafi dari dekat | Mode jelajah bebas di dunia, zoom ke ornamen |
| Perekrut / developer | Menilai kemampuan teknis | Lihat performa, kode, dokumentasi pipeline, mode `?fps` |

## 4. Konsep pengalaman: delapan dunia

| # | Dunia | Rentang | Landmark utama | Tema ilmu / seni | Suasana cahaya |
|---|-------|---------|----------------|------------------|----------------|
| 0 | Makkah dan Madinah | 610–661 M | Ka'bah dan Masjidil Haram awal, Masjid Nabawi awal (batang kurma, tanah liat), lembah dan gunung | Turunnya wahyu, Hijrah (622), pasar dan jalur kafilah | Fajar gurun, langit penuh bintang |
| 1 | Damaskus dan Yerusalem | 661–750 M | Kubah Shakhrah (Dome of the Rock, 691–692), Masjid Umayyah Damaskus (sekitar 706–715) dengan mosaik emas | Arsitektur awal Islam, mosaik, administrasi dan koin | Siang keemasan |
| 2 | Baghdad | 762–1258 M | Kota Bundar al-Mansur, Baitul Hikmah, observatorium, pasar sungai Tigris | Al-Khwarizmi (aljabar), penerjemahan, astrolab, Banu Musa | Senja, lampu minyak, kabut sungai |
| 3 | Cordoba dan Granada | 756–1492 M | Mezquita Cordoba (hutan pilar lengkung ganda), Madinat al-Zahra, Alhambra (Pelataran Singa) | Az-Zahrawi (bedah), Ibnu Rusyd, Ibnu Firnas, taman dan irigasi | Matahari sore Mediterania |
| 4 | Kairo dan Fez | 859–1500-an M | Al-Azhar (970–972), Universitas al-Qarawiyyin (859, Fatima al-Fihri), menara dan kubah Mamluk | Universitas tertua, Ibnu al-Haitham (optik, Kitab al-Manazir), kedokteran | Siang berdebu, bayangan tajam |
| 5 | Samarkand | 1370–1500 M | Registan (madrasah Ulugh Beg, 1417–1420), Gur-e-Amir, observatorium Ulugh Beg | Astronomi, katalog bintang, ubin turkuaz | Biru jam emas, langit stepa |
| 6 | Istanbul | 1453–1700-an M | Hagia Sophia (menjadi masjid 1453), Masjid Sulaymaniyah (Sinan, 1550–1557), Bosphorus | Arsitektur kubah Sinan, kaligrafi Utsmani, kartografi | Kabut pagi Bosphorus, senja ungu |
| 7 | Nusantara | abad 13–17 M | Masjid Agung Demak (atap tumpang), Samudra Pasai, Masjid Baiturrahman Aceh (rekonstruksi berlabel; bangunan kini 1879+), kapal dagang | Perdagangan maritim, naskah Jawi dan pegon, akulturasi arsitektur | Fajar tropis, laut, kabut hutan |

Dunia 7 sebagai penutup menghubungkan perjalanan ke pengguna (mayoritas pembaca Indonesia), lalu kembali ke kartu penutup "Warisan untuk hari ini".

### Alur pengalaman
1. **Pembuka**: layar gelap, satu kata kaligrafi "Iqra" (dibaca, bukan dihasilkan AI) menyala; instruksi "gulir untuk memulai".
2. **Dunia 0 sampai 7**: tiap dunia berisi pengantar kota, 2–3 titik perhentian (stop) dengan panel naratif, satu "momen emas" sinematik (kamera dekat ke ornamen atau instrumen), lalu portal ke dunia berikut.
3. **Interlude ilmu** (opsional di tiap dunia): objek 3D yang bisa diputar (astrolab, kamera obscura model Ibnu al-Haitham, jam gajah al-Jazari, set alat bedah az-Zahrawi, kompas laut, sepotong naskah).
4. **Penutup**: peta garis waktu seluruh dunia, kredit, tautan sumber.

### Mode
- **Perjalanan** (default): scroll linear.
- **Jelajah**: di tiap dunia, tombol membuka orbit kamera terbatas untuk memutar landmark dan zoom ke detail.
- **Garis waktu**: lompat ke dunia mana pun lewat rel samping, tombol 1–8, atau menu.
- **Statis**: tanpa WebGL atau gerak berkurang; versi gambar dan teks.

## 5. Kebutuhan fungsional

| ID | Kebutuhan | Prioritas |
|----|-----------|-----------|
| F1 | Scroll mengendalikan posisi kamera sepanjang jalur per dunia dan transisi portal antar dunia | Wajib |
| F2 | Delapan dunia dengan landmark berpoligon tinggi, material PBR, dan cahaya sesuai konsep | Wajib |
| F3 | Panel naratif dengan judul, tahun (M dan H), teks, dan rujukan; muncul pada titik perhentian | Wajib |
| F4 | Rel garis waktu: tahun Masehi dan Hijriah, penanda dunia, lompat cepat | Wajib |
| F5 | Streaming aset per dunia: hanya dunia aktif dan tetangganya dimuat; pelepasan memori dunia lama | Wajib |
| F6 | Rantai LOD tiap landmark (LOD0 sampai LOD3) dengan pergantian berdasarkan jarak dan tier kualitas | Wajib |
| F7 | Tier kualitas otomatis (Low, Medium, High, Ultra) berdasarkan GPU dan pengukuran fps; dapat diganti manual | Wajib |
| F8 | Mode Jelajah per dunia dengan orbit terbatas dan titik minat (hotspot) pada ornamen | Tinggi |
| F9 | Objek interlude yang bisa diputar dan dibaca anotasinya (minimal 6) | Tinggi |
| F10 | Audio: ambient per kota, musik tenang, efek perpindahan; dimulai setelah interaksi, dapat dimatikan; tanpa nyanyian atau Al-Qur'an yang dilantunkan sebagai latar (lihat `CONTENT.md` §2) | Tinggi |
| F11 | Fallback statis: halaman gambar dan teks bila tidak ada WebGL; alternatif teks untuk semua panel | Wajib |
| F12 | Kartu bagikan: tombol menyalin tautan dan tangkapan layar adegan dengan atribusi | Sedang |
| F13 | Kartu tokoh dan karya (misal Al-Khwarizmi, Fatima al-Fihri) berupa teks dan benda, tanpa potret | Sedang |
| F14 | Tabel pemeriksaan fakta dan daftar rujukan di halaman kredit | Wajib |
| F15 | Tautan dalam (deep link) `#/dunia/2` untuk membuka dunia tertentu | Sedang |

## 6. Kebutuhan nonfungsional

### Performa
- Desktop (GPU terintegrasi baru atau diskret kelas menengah): 60 fps pada tier High; tidak turun di bawah 45 fps saat transisi portal.
- Ponsel kelas menengah: 30 fps pada tier Low; tanpa crash memori.
- Anggaran segitiga tampil per frame (setelah LOD dan culling): Ultra ≤ 4 juta, High ≤ 2,5 juta, Medium ≤ 1,2 juta, Low ≤ 400 ribu.
- Muatan awal (sampai dunia 0 interaktif) ≤ 6 MB; tiap dunia dimuat bertahap di latar, ≤ 35 MB terkompresi per dunia pada tier High.
- Total aset terkompresi seluruh situs ≤ 350 MB pada tier Ultra (dimuat sesuai kebutuhan, tidak sekaligus).
- Lighthouse desktop: performa ≥ 70 (halaman WebGL berat), aksesibilitas, best-practices, dan SEO ≥ 95.

### Aksesibilitas
- `prefers-reduced-motion`: kamera tanpa goyang, transisi berupa pudar, tanpa parallax.
- Kontras teks panel ≥ 4,5:1 (WCAG AA); ukuran teks dasar ≥ 16 px.
- Seluruh fungsi dapat dijangkau papan ketik; fokus terlihat; pembaca layar mendapat konten tiap dunia lewat wilayah live dan alternatif teks.
- Peringatan sebelum adegan dengan kedipan atau efek cahaya cepat; tidak ada kedipan di atas 3 kali per detik.

### Kompatibilitas
- Chrome, Edge, Firefox, Safari terbaru (WebGL2). WebGPU opsional di masa depan.
- iOS Safari: batas memori ketat; tier Low dan KTX2 wajib.

### Privasi dan keamanan
- Tanpa pelacak pihak ketiga. Analitik, bila ada, tanpa cookie dan tanpa data pribadi.
- Font dan aset dihosting sendiri.

## 7. Gaya visual (ringkasan; rinci di `DESIGN.md`)

Fotorealistik sinematik. Model sumber berpoligon tinggi (puluhan juta segitiga di Blender untuk landmark utama), diturunkan lewat LOD dan normal map hasil bake. Cahaya fisik (HDRI dan matahari fisik), material PBR (batu, marmer, keramik, emas, kayu), debu dan kabut volumetrik semu, bidang kedalaman dan bloom ringan. Palet tiap dunia berbeda tetapi berbagi kerangka antarmuka yang tenang: hitam hangat, krem manuskrip, dan aksen emas kusam.

## 8. Aset dan sumber

- **Blender**: modeling dan sculpt landmark, Geometry Nodes untuk pola berulang (ornamen arabesque, muqarnas, pilar, atap genteng, ubin), sistem partikel (debu, kain, burung), bake normal/AO/curvature dari high-poly ke low-poly, uji cahaya di Cycles.
- **ComfyUI**: tekstur bahan (plester, batu bata, ubin, kayu, kulit, perkamen), pola ornamen tileable, matte painting langit dan latar jauh, referensi suasana. Bukan untuk tulisan Arab, denah, atau wajah.
- **Aset eksternal** (domain publik atau lisensi terbuka): HDRI Poly Haven (CC0), tekstur ambientCG (CC0), foto rujukan Wikimedia Commons (hanya sebagai rujukan, atribusi dicatat), fon Arab terbuka (Amiri Quran (OFL), Amiri, Scheherazade New, Noto Naskh Arabic).
- **Teks Al-Qur'an**: hanya dari Tanzil.net (lisensi CC BY 3.0 dengan atribusi, hanya salinan verbatim, tanpa perubahan teks) atau Quran.com API (periksa ketentuan), dengan nomor surah dan ayat; ditinjau sebelum rilis.
- Setiap aset tercatat di `credits.md` dengan sumber, lisensi, dan modifikasi.

## 9. Metrik keberhasilan

| Metrik | Target |
|--------|--------|
| fps median desktop (High) | ≥ 55 |
| fps median ponsel (Low) | ≥ 28 |
| Waktu sampai interaktif (4G cepat) | ≤ 4 detik untuk dunia 0 |
| Skor Lighthouse performa desktop | ≥ 70 |
| Skor aksesibilitas, SEO, best-practices | ≥ 95 |
| Rata-rata kedalaman scroll (analitik tanpa cookie) | ≥ 4 dunia |
| Galat konsol pada uji e2e | 0 |
| Temuan tinjauan konten tersisa saat rilis | 0 yang kritis |

## 10. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Poligon tinggi membuat web berat atau crash di ponsel | Pengalaman rusak | LOD ketat, bake normal map, streaming per dunia, meshopt/Draco, KTX2, instancing, tier otomatis, fallback statis |
| Ukuran aset total terlalu besar | Waktu muat lama, biaya data | Muat sesuai kebutuhan, kuantisasi, tekstur 2K default (4K hanya hero), cache HTTP, kompresi Brotli |
| Waktu pemodelan delapan landmark realistik sangat besar | Jadwal molor | Prioritas dunia (§12), kit modular dan Geometry Nodes, aset CC0 sebagai pelengkap, MVP lima dunia dahulu |
| Akurasi sejarah dan sensitivitas keagamaan | Reputasi, salah informasi | Aturan `CONTENT.md`, rujukan tiap klaim, label "rekonstruksi interpretatif", tinjauan oleh orang berkompeten sebelum rilis |
| Generator gambar salah menulis Arab atau mencampur gaya arsitektur | Kesalahan fatal pada ornamen | ComfyUI hanya untuk tekstur dan pola; tulisan Arab dari fon dan sumber teks terverifikasi; tinjauan visual tiap aset |
| Lisensi aset tidak jelas | Masalah hukum | Hanya CC0 atau buatan sendiri; log di `credits.md`; foto Commons sebatas rujukan |
| Safari iOS batas memori | Crash | Tier Low dengan tekstur 1K, LOD2 paling tinggi, matikan postprocessing berat |
| Mual akibat gerak kamera | Pengguna tidak nyaman | Easing lembut, tanpa goyang berlebih, mode gerak berkurang |

## 11. Keputusan terbuka

| # | Pertanyaan | Opsi | Rekomendasi sementara |
|---|-----------|------|-----------------------|
| K1 | Nama final | Jejak Peradaban, Cahaya Antar Zaman, Nur Journey | **DIPUTUSKAN: Jejak Peradaban** (DECISIONS D-03) |
| K2 | Cakupan MVP | 8 dunia penuh atau 5 dunia dahulu | **DIPUTUSKAN: 5 dunia dahulu** (SCOPE-V2 §9, D-03) |
| K3 | Audio | Musik instrumental, hanya ambient, tanpa audio | **DIPUTUSKAN: ambient dan instrumental tanpa vokal** (D-03) |
| K4 | Penanggalan | Masehi saja, Masehi dan Hijriah | **DIPUTUSKAN: keduanya** (D-03) |
| K5 | Reviu konten | Siapa yang meninjau (sejarawan, ustaz, dosen) | Perlu ditetapkan sebelum Fase 7 |
| K6 | Hosting aset berat | GitHub Pages saja, atau CDN | **DIPUTUSKAN: Pages dulu, CDN bila total > 800 MB** (D-03) |
| K7 | Bahasa | Indonesia dahulu, Inggris menyusul | **DIPUTUSKAN: Indonesia dahulu** (D-03) |
| K8 | Lisensi font Al-Qur'an dan katalog bintang | **DIPUTUSKAN 2026-12-04** (lihat DECISIONS.md D-01, D-02): font Amiri Quran (OFL 1.1) dan katalog Hipparcos (ESA, CC BY-NC 3.0 IGO) dengan situs non-komersial | Ditetapkan |

## 12. Tahapan rilis (milestone)

| Milestone | Isi | Kriteria |
|-----------|-----|----------|
| M0 | Prototipe teknis: satu dunia placeholder, scroll, streaming, LOD uji | Satu transisi portal mulus |
| M1 | Kerangka delapan dunia dengan placeholder dan panel teks | Seluruh alur dapat dilalui |
| M2 | Landmark hero dunia 2 (Baghdad) dan dunia 3 (Cordoba) fotorealistik | Tinjauan visual lolos |
| M3 | Dunia 0, 6, 7 selesai | MVP lima dunia siap rilis beta |
| M4 | Dunia 1, 4, 5 selesai, interlude 3D, audio | Konten lengkap |
| M5 | Optimasi, aksesibilitas, tinjauan konten, uji lintas peramban | Rilis 1.0 di GitHub Pages |

## 13. Rujukan internal

- `DESIGN.md` untuk visual, kamera, gerak, audio.
- `ARCHITECTURE.md` untuk struktur kode dan anggaran.
- `ASSET-PIPELINE.md` untuk alur aset.
- `CONTENT.md` untuk naskah, adab, dan fakta.
- `TASKS.md` untuk daftar kerja.
