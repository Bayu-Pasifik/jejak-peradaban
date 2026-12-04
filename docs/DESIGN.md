# Jejak Peradaban — Design

> **Penomoran dunia (v2, berlaku).** Dokumen ini ditulis saat cakupan masih delapan dunia (v1). Sekarang ada dua belas dunia bernomor 0–11 (`SCOPE-V2.md` §2, id yang sama di `src/data/worlds.json`; rute `#/dunia/N` berbasis 1, jadi dunia v2 nomor 3 = `#/dunia/4`). Pemetaan: v1 0 → v2 0 dan 1; v1 1 → 2; v1 2 → 3; v1 3 → 4; v1 4 → 5; v1 5 → 6; v1 6 → 7; v1 7 → 9; baru: 8 Isfahan dan Agra, 10 Pembaharuan dan Kemerdekaan, 11 Dunia Hari Ini. Bila teks di bawah menyebut "dunia 0–7" atau nomor lama, baca lewat pemetaan ini.

Dokumen desain visual, kamera, gerak, suara, dan antarmuka. Pendamping `PRD.md`. Teknis implementasi ada di `ARCHITECTURE.md`.

## 1. Arah kreatif

**Satu kalimat:** film dokumenter sinematik yang bisa dikendalikan dengan jari, dengan kejujuran material dan cahaya, bukan kartun dan bukan fantasi seribu satu malam.

Pedoman:
- Realisme fotografis. Rujukan: fotografi arsitektur, dokumenter alam, sinematografi cahaya alami. Hindari estetika "AI mengilap", warna oranye-teal berlebihan, dan klise orientalis (unta di pasir senja, lampu Aladdin, penari perut).
- Hormat. Subjek adalah peradaban ilmu dan seni, bukan eksotisme.
- Tenang. Ruang kosong, kecepatan lambat, tipografi yang bernapas. Kemegahan datang dari skala dan detail, bukan dari efek berisik.
- Detail dari dekat. Pengguna harus bisa mendekat ke ubin, ukiran, atau kaligrafi dan melihat tekstur yang tajam, bukan blur.

## 2. Kerangka naratif visual

Warna dan cahaya berubah per dunia, tetapi antarmuka (panel, rel, tipografi) tetap sama sebagai benang merah.

| # | Dunia | Palet dominan | Cahaya | Bahan khas | Atmosfer |
|---|-------|---------------|--------|------------|----------|
| 0 | Makkah dan Madinah | Pasir, batu hitam, kain putih gading, langit biru tua | Fajar rendah, bintang | Batu gunung, tanah liat, batang kurma, kain | Debu halus, udara kering, bintang nyata |
| 1 | Damaskus dan Yerusalem | Emas mosaik, biru kobalt, putih batu kapur | Siang tinggi keemasan, pantulan kubah | Mosaik kaca emas, marmer, kapur | Hangat, bersih, sorot cahaya di dalam masjid |
| 2 | Baghdad | Cokelat bata, jingga lampu, biru malam sungai | Senja ke malam, lampu minyak | Bata bakar, plester, kayu, kuningan | Kabut sungai Tigris, asap tipis |
| 3 | Cordoba dan Granada | Merah-putih lengkung, hijau taman, biru kolam | Sore Mediterania, pantulan air | Batu bergaris merah-putih, stuko, ubin, air | Bayangan lengkung berirama, daun jeruk |
| 4 | Kairo dan Fez | Pasir tua, hijau zellij, putih kapur | Siang kering, bayangan tajam | Batu Mamluk, zellij, kayu cedar | Debu menari di berkas cahaya |
| 5 | Samarkand | Turkuaz, kobalt, emas, tanah liat | Jam emas dan biru, langit stepa | Ubin berglasir, kaca, bata | Udara jernih, kontras warna tinggi |
| 6 | Istanbul | Abu timah, putih marmer, biru Bosphorus | Kabut pagi ke senja ungu | Kubah timah, marmer, ubin Iznik | Kabut air, burung camar |
| 7 | Nusantara | Hijau rimba, cokelat kayu jati, biru laut | Fajar tropis, kabut hutan | Kayu jati, atap sirap atau genteng, kain | Lembap, embun, uap air |

Penutup: kembali ke gelap hangat; satu garis cahaya bergerak sepanjang rel garis waktu.

## 3. Pencahayaan dan render

Dasar fisik:
- **HDRI** langit per dunia (Poly Haven, CC0), difilter ulang untuk pencahayaan IBL. Pemilihan HDRI dicatat di `credits.md`.
- **Matahari fisik** sebagai directional light dengan bayangan; sudut sesuai waktu dunia (lihat tabel).
- **Bake cahaya**: untuk interior dan landmark statis, bake AO dan lightmap dari Cycles; di runtime hanya cahaya dinamis ringan.
- **Pantulan**: environment probe per dunia; pantulan layar-ruang (SSR) hanya tier High ke atas untuk air dan lantai marmer.
- **Atmosfer**: kabut berbasis tinggi dan jarak, partikel debu di berkas cahaya, awan bergerak lambat di kubah langit.

Postprocessing (tier-adaptif): tonemapping ACES atau AgX, bloom halus pada emas dan jendela, vinyet lembut, grain film tipis, depth of field ringan saat momen dekat, aberasi kromatik nyaris tak terlihat. Tier Low hanya tonemapping dan vinyet.

## 4. Model dan tekstur (ringkasan; rinci di `ASSET-PIPELINE.md`)

- **Sumber (Blender)**: landmark hero dibuat berpoligon sangat tinggi. Contoh anggaran model sumber: kubah dan fasad 5–20 juta segitiga, ornamen sculpt 20–60 juta, pilar dan lengkung Mezquita memakai instansi modular.
- **Runtime**: LOD0 ~800 ribu–1,5 juta segitiga untuk hero yang sedang didekati; LOD1 ~250 ribu; LOD2 ~60 ribu; LOD3 ~10 ribu. Detail halus dipindahkan ke normal, displacement, AO, dan curvature map hasil bake.
- **Tekstur**: PBR (albedo, normal, ORM) 2K default, 4K hanya hero dekat; format KTX2 (UASTC atau ETC1S) untuk web.
- **Kaligrafi dan ornamen**: pita kaligrafi dibuat dari font terverifikasi lalu diekstrusi di Blender (bukan hasil generator gambar). Pola geometris dibuat dengan Geometry Nodes agar presisi, lalu diperkaya tekstur ComfyUI untuk bahan (patina, retak halus).

## 5. Kamera dan gerak

### Jalur kamera
Tiap dunia memiliki jalur spline kamera (Catmull-Rom atau Bezier) dengan 3–5 titik perhentian. Scroll memetakan progres ke posisi dan target kamera. Easing: `easeInOutCubic` antar perhentian, dengan "magnet" ringan yang menahan kamera saat dekat perhentian agar panel terbaca.

### Bahasa kamera
- Pembuka dunia: gerakan lebar lambat (establishing shot) dari ketinggian rendah ke tinggi, 8–12 detik setara scroll.
- Momen emas: dolly mendekat ke satu detail (ubin, mihrab, instrumen) dengan kedalaman medan tipis.
- Jeda: kamera hampir diam dengan gerak napas amplitudo ≤ 2 cm (nonaktif pada mode gerak berkurang).
- Tidak ada guncangan tangan, tidak ada whip-pan.

### Portal antar dunia
Tiap transisi punya motif tema, bukan satu efek sama. Dipetakan menurut dunia tujuan (12 dunia, 11 transisi; sudah diimplementasikan sebagai versi awal di `PortalTransition`, T2.2):
- 0 → 1 Wahyu dan Madinah: fajar menyala di langit berbintang naik dari cakrawala.
- 1 → 2 Khulafaur Rasyidin dan Umayyah: debu keemasan berputar.
- 2 → 3 Baghdad: kabut berlapis senja menuju sungai Tigris.
- 3 → 4 Cordoba: lengkung merah-putih bertingkat naik dari bawah.
- 4 → 5 Kairo dan Fez: riak air dari pusat, pergantian lewat pantulan.
- 5 → 6 Samarkand: pola ubin turkuaz-lapis delapan sisi yang membesar.
- 6 → 7 Istanbul: kabut selat pagi.
- 7 → 8 Isfahan dan Agra: mozaik geometris terisi acak.
- 8 → 9 Nusantara: pita ombak laut.
- 9 → 10 Pembaharuan dan Kemerdekaan: butiran sepia seperti foto lama.
- 10 → 11 Dunia Hari Ini: kisi digital.
Aturan adab: pola murni geometris dan alami; tidak ada kaligrafi, teks, atau sosok pada portal. Motif sakral tertentu (misalnya batik bermakna khusus) tidak dipakai tanpa rujukan.
Implementasi: tiap portal adalah shader layar-penuh (noise, pola ornamen mask, atau kabut) plus pergantian adegan di titik buta; durasi setara 6–10% panjang scroll.

### Skala scroll
Total tinggi halaman ≈ 2800–3600 vh (± 350–450 vh per dunia). Kecepatan dikendalikan oleh Lenis (smooth scroll) dengan batas kecepatan maksimum agar tidak melompati perhentian secara kasar.

## 6. Tipografi

| Peran | Pilihan | Catatan |
|-------|---------|---------|
| Judul dunia (Latin) | Cormorant Garamond atau Fraunces, ringan, ukuran besar | Kesan manuskrip modern |
| Teks isi | Inter atau Source Sans 3, 17–18 px, tinggi baris 1,6 | Terbaca di latar gelap |
| Angka tahun | Tabular lining, bobot sedang | Penanda garis waktu |
| Teks Arab | Amiri Quran (OFL 1.1) untuk teks Al-Qur'an; cadangan Scheherazade New (OFL); KFGQPC tidak dipakai, Amiri (puisi dan judul), Noto Naskh Arabic (UI) | Hanya dari font; tidak pernah dirender oleh AI |
| Kaligrafi dekoratif | Dibuat dari font di Blender atau SVG yang diverifikasi | Tidak memakai hasil ComfyUI |

Panel Arab diberi atribut `lang="ar"` dan `dir="rtl"`, ukuran minimal 22 px, tinggi baris 2.

## 7. Tata letak antarmuka

- **Panel naratif**: kartu kaca buram (blur 14–24 px, opasitas 55–70%), lebar maksimum 420 px desktop, muncul di sisi berlawanan dengan titik fokus 3D; di ponsel menjadi lembar bawah (bottom sheet) setinggi ≤ 40% layar.
- **Isi panel**: label era (misal "Abad ke-9 M · 3 H"), judul, 2–4 kalimat, satu fakta kunci bergaya sorot, dan tombol "Rujukan" yang membuka daftar sumber.
- **Rel garis waktu**: vertikal di tepi kanan (desktop) atau garis tipis di atas (ponsel); delapan titik dunia, penunjuk tahun Masehi dan Hijriah; hover menampilkan nama kota.
- **HUD minimal**: tombol suara, tombol Jelajah, tombol kualitas (ikon), tombol bahasa (disiapkan), tombol bantuan.
- **Kartu interlude**: ketika objek ilmu muncul, kartu kecil di bawah objek menuliskan nama, penemu atau tradisi, tahun, dan satu kalimat fungsi.
- **Pembuka dan penutup**: layar penuh, tipografi besar, satu aksi.

Pedoman tata letak: panel tidak menutupi landmark utama; teks tidak ditumpuk di atas area terang tanpa lapisan peredam kontras.

## 8. Sistem warna antarmuka

| Token | Nilai | Fungsi |
|-------|-------|--------|
| `--ink` | `#0E0B08` | Latar utama gelap hangat |
| `--parchment` | `#EFE6D2` | Teks utama pada gelap |
| `--gold` | `#C9A45C` | Aksen, garis, penanda aktif |
| `--gold-dim` | `#8A7140` | Garis sekunder |
| `--lapis` | `#1E3A5F` | Aksen sejuk, tautan |
| `--clay` | `#8B4A2B` | Aksen hangat, peringatan lembut |
| `--glass` | `rgba(14,11,8,.62)` | Panel |

Rasio kontras `--parchment` di atas `--glass` pada latar gelap diukur dan dicatat di `credits.md` (target ≥ 7:1).

## 9. Audio

- **Ambient per dunia** (loop 60–90 detik, crossfade 3 detik): angin gurun dan bintang (0), gema ruang kubah (1), air dan pasar jauh (2), air mancur dan burung (3), azan jauh tidak digunakan sebagai latar (lihat catatan), gema madrasah (4), angin stepa (5), camar dan kapal (6), hujan tropis dan ombak (7).
- **Musik**: instrumental sparse (oud, ney, santur, kanun, rebab; tanpa vokal), tempo lambat. Sumber: karya sendiri, lisensi CC0, atau ditiadakan pada rilis pertama.
- **Efek**: derau portal halus, ping lembut saat panel muncul.
- **Adab**: tidak menggunakan lantunan Al-Qur'an atau azan sebagai musik latar atau efek dekoratif. Bila suatu saat ditampilkan (misal sebagai konten edukasi), harus dengan kontrol pengguna eksplisit, sumber rekaman resmi, dan izin.
- **Kontrol**: mulai dalam keadaan senyap sampai interaksi pertama; tombol bisukan selalu terlihat; hormati `prefers-reduced-motion` dengan menurunkan efek gerak, bukan volume.

## 10. Interaksi

- Scroll, sentuh geser, tombol panah, `Page Up/Down`, `Space`.
- Angka `1`–`8` melompat ke dunia, `0` ke pembuka, `E` masuk/keluar mode Jelajah, `M` bisukan, `Esc` tutup panel.
- Hotspot di mode Jelajah: titik kecil berdenyut halus pada ornamen; klik membuka kartu detail dengan penjelasan material atau teknik (misal muqarnas, zellij, mozaik).
- Objek interlude: seret untuk memutar, roda atau pinch untuk zoom terbatas, tombol "Anotasi" menampilkan label.

## 11. Mode gerak berkurang dan fallback

| Kondisi | Perilaku |
|---------|----------|
| `prefers-reduced-motion: reduce` | Portal berupa pudar-silang; nol goyang kamera; tanpa grain animasi; kecepatan scroll smoothing minimal |
| Tanpa WebGL2 | Halaman statis dengan satu gambar hero per dunia (render Cycles) dan teks lengkap |
| Tier Low | Tanpa SSR, tanpa DOF, bayangan resolusi rendah, LOD maksimum LOD2 |
| Koneksi lambat (`saveData`) | Mulai dari tier Low, muat teks dulu, aset 3D opsional dengan tombol "Muat pengalaman 3D" |
| Galat render | Error boundary menampilkan fallback statis dan tombol coba lagi |

## 12. Aksesibilitas

- Struktur HTML semantik di balik kanvas: tiap dunia adalah `<section>` dengan `<h2>` dan teks lengkap, tersembunyi secara visual tetapi terbaca layar.
- Wilayah `aria-live="polite"` mengumumkan perubahan dunia.
- Fokus papan ketik ke rel garis waktu dan tombol HUD; tautan "Lewati ke konten" di awal.
- Kontras, ukuran target sentuh ≥ 44 px, teks dapat diperbesar sampai 200% tanpa kehilangan fungsi.
- Peringatan sensitivitas gerak di layar pembuka dengan pilihan "Gerak lembut".

## 13. Rujukan visual (untuk moodboard, bukan untuk ditiru langsung)

Rujukan dicatat sebagai tautan di `credits.md`, dengan keterangan apa yang dipelajari (cahaya, warna, komposisi), bukan untuk menyalin. Contoh kategori: fotografi interior Mezquita dan Sheikh Lotfollah (cahaya di lengkung), foto udara Registan (komposisi simetris), foto Hagia Sophia dan Sulaymaniyah (skala kubah), foto rumah tradisional dan masjid kayu Nusantara, manuskrip dan peta (Piri Reis, al-Idrisi) untuk gaya kartografi pada panel.

## 14. Larangan desain

- Tidak ada sosok manusia yang menggambarkan Nabi, para nabi, malaikat, atau sahabat; kerumunan di kejauhan boleh sebagai siluet generik.
- Tidak ada kaligrafi hasil generator gambar.
- Tidak ada musik pop, vokal, atau efek yang mengolok-olok tradisi.
- Tidak memakai lambang ormas, partai, atau negara modern.
- Tidak mencampur arsitektur antar tradisi tanpa label (misal kubah Istanbul di Cordoba).
