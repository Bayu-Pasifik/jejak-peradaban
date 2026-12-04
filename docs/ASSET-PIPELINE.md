# Jejak Peradaban — Asset Pipeline

> **Penomoran dunia (v2, berlaku).** Dokumen ini ditulis saat cakupan masih delapan dunia (v1). Sekarang ada dua belas dunia bernomor 0–11 (`SCOPE-V2.md` §2, id yang sama di `src/data/worlds.json`; rute `#/dunia/N` berbasis 1, jadi dunia v2 nomor 3 = `#/dunia/4`). Pemetaan: v1 0 → v2 0 dan 1; v1 1 → 2; v1 2 → 3; v1 3 → 4; v1 4 → 5; v1 5 → 6; v1 6 → 7; v1 7 → 9; baru: 8 Isfahan dan Agra, 10 Pembaharuan dan Kemerdekaan, 11 Dunia Hari Ini. Bila teks di bawah menyebut "dunia 0–7" atau nomor lama, baca lewat pemetaan ini.

Alur pembuatan aset fotorealistik berpoligon tinggi dengan Blender dan ComfyUI, sampai siap pakai di web. Pendamping `ARCHITECTURE.md`.

## 1. Prinsip

1. **High-poly di sumber, ringan di runtime.** Detail diciptakan di Blender (sculpt, Geometry Nodes, displacement nyata) lalu diturunkan: retopologi atau decimate ke LOD, detail dipindahkan ke normal, AO, dan curvature map lewat bake.
2. **Modular dan prosedural.** Elemen berulang (pilar, lengkung, ubin, genteng, muqarnas, jendela) dibuat sekali sebagai modul atau Geometry Nodes, lalu disebar.
3. **ComfyUI untuk bahan dan latar, bukan arsitektur.** Hasil generator bukan sumber kebenaran bentuk bangunan atau tulisan Arab.
4. **Setiap aset terlacak.** Sumber, lisensi, versi file, dan modifikasi dicatat di `credits.md`.
5. **Skrip, bukan klik.** Pembuatan dan ekspor lewat skrip Python di `tools/blender/` agar dapat diulang dan ditinjau.

## 2. Anggaran poligon

### Model sumber (Blender, tidak dikirim ke web)
| Kelas | Contoh | Anggaran sumber |
|-------|--------|------------------|
| Hero besar | Hagia Sophia, Mezquita (satu bentang), Registan | 20–80 juta segitiga (sculpt dan modul) |
| Hero sedang | Dome of the Rock, Demak, Pelataran Singa | 8–30 juta |
| Prop ilmu | Astrolab, jam gajah, set bedah | 2–10 juta |
| Kota (latar) | Rumah dan blok kota | modular, ratusan ribu per modul |
| Medan | Lembah, bukit, garis pantai | 5–20 juta (heightfield) |

### Runtime (GLB per LOD)
| LOD | Hero besar | Hero sedang | Prop ilmu | Jarak (satuan dunia, tier High) |
|-----|------------|-------------|-----------|----------------------------------|
| LOD0 | 1,2–1,5 juta | 600–900 ribu | 300–500 ribu | < 15 |
| LOD1 | 350–450 ribu | 200–300 ribu | 100–150 ribu | 15–60 |
| LOD2 | 80–120 ribu | 50–80 ribu | 25–40 ribu | 60–200 |
| LOD3 | 10–20 ribu | 8–12 ribu | 3–6 ribu | > 200 |

Catatan: satu dunia hanya memuat LOD0 untuk satu hero pada satu waktu; sisanya LOD1 atau lebih rendah. Nilai di atas menjadi titik awal dan disetel berdasarkan uji performa (Fase 1 dan 9).

## 3. Alur Blender

### 3.1 Penyiapan
- Blender versi sesuai MCP terhubung; periksa lewat `get_addon_status`.
- Satuan metrik, skala dunia 1 unit = 1 meter; hero diletakkan di origin lokal untuk menghindari presisi float.
- Struktur koleksi: `SRC` (high-poly), `LOD0..LOD3`, `BAKE_CAGE`, `COLLIDERS`, `REF` (rujukan, tidak diekspor).

### 3.2 Pemodelan
- Bentuk besar: blokout dari rujukan denah dan potongan; periksa proporsi dengan foto rujukan dan sumber terbit (lihat `CONTENT.md`).
- Detail: *sculpt* (Dyntopo atau Multires) untuk ukiran dan pelapukan; Geometry Nodes untuk pola geometris, muqarnas, genteng, dan sebaran.
- Pola Islam geometris: skrip pembuat pola (rosette 8, 10, 12 lipat; girih) sebagai Geometry Nodes atau Python; hindari pola acak yang tidak benar secara matematis.
- Kaligrafi: teks dari fon terverifikasi (`Object > Text`), konversi ke mesh, ekstrusi sedikit dan bevel; isi teks diambil dari sumber terverifikasi dan dicatat; tidak memakai gambar hasil generator.
- Pelapukan: Geometry Nodes untuk keausan sudut, noise displacement halus, dan noda air.

### 3.3 UV dan material
- UV otomatis (Smart UV) untuk prop; UDIM atau atlas untuk hero; texel density seragam (target 1024 piksel per meter pada LOD0 hero).
- Material PBR Principled: `Base Color`, `Roughness`, `Metallic`, `Normal`; kaca emas dengan roughness tinggi variatif; marmer dengan subsurface halus; plester dengan displacement.
- Cari node berdasarkan tipe, bukan nama (aturan MCP: nama dilokalkan).

### 3.4 LOD dan bake
- LOD0 sampai LOD3: retopologi manual untuk bentuk utama (kubah, menara) atau `Decimate (Collapse)` dengan penjaga UV dan batas; periksa siluet.
- Bake dari SRC ke LOD (cage atau ekstrusi): Normal (tangent space), AO, Curvature, Thickness (untuk SSS palsu), dan Position bila perlu. Cycles, sampel 128–512, margin 16 piksel.
- Atlas bake 4K untuk hero (dipecah menjadi 2K untuk runtime pada tier lebih rendah).
- Bake cahaya statis interior: lightmap atau AO map dari Cycles, disimpan di UV kedua.

### 3.5 Ekspor
- Ekspor GLB per LOD per hero ke `blender/export/<dunia>/<hero>_LOD<n>.glb` lewat skrip: terapkan transformasi, normal benar, tanpa kamera atau lampu, material PBR standar.
- Verifikasi tampilan lewat alat `look` di Blender dan di browser.

## 4. Alur ComfyUI

### 4.1 Model dan alur kerja
- Model: Z-Image Turbo (`z_image_turbo_bf16.safetensors`), CLIP `qwen_3_4b_fp8_mixed` (tipe `lumina2`), VAE `ae.safetensors`.
- Alur kerja: `comfy/workflows/zimage-txt2img.json` (dari Cosmic Zoom). Jalankan `node comfy/run.mjs <prefix> <seed> <lebar> <tinggi> "<prompt>"`.
- Tileable: tambahkan alur kerja `tileable` (mode lingkaran pada sampler atau offset 50% lalu inpaint garis sambungan) untuk tekstur berulang.
- Upscale: model upscale (misal 4x) untuk tekstur 2K sampai 4K, lalu perbaikan detail ringan.

### 4.2 Kegunaan yang diizinkan
| Kegunaan | Contoh | Catatan |
|----------|--------|---------|
| Tekstur bahan seamless | Bata, plester, kayu jati, kulit, perkamen, kain linen | Periksa tidak ada tulisan atau wajah |
| Pola ornamen polos | Arabesque vegetal, pola geometris | Pola geometris utama dibuat prosedural untuk presisi; AI hanya untuk variasi dan patina |
| Matte painting latar jauh | Langit, pegunungan jauh, awan | Gabungkan dengan HDRI |
| Variasi pelapukan | Noda, retak, lumut, debu | Dipakai sebagai masker |
| Referensi suasana | Papan suasana (mood board) | Tidak dikirim ke produksi |

### 4.3 Kegunaan yang dilarang
- Menghasilkan tulisan Arab, ayat, atau kaligrafi (hasil sering salah huruf atau tidak terbaca).
- Menghasilkan denah, potongan, atau bentuk bangunan sebagai sumber kebenaran.
- Menghasilkan wajah atau sosok Nabi, para nabi, malaikat, sahabat, atau tokoh sejarah.
- Meniru gaya seniman yang masih hidup atau karya berhak cipta.

### 4.4 Prosedur
1. Tulis prompt di `prompts.md` dengan awalan gaya, ukuran, seed.
2. Hasilkan 4–8 kandidat, pilih satu.
3. Periksa: seamless, tanpa teks, tanpa artefak, skala detail wajar.
4. Pasca-olah (Krita, GIMP, atau Blender): ratakan pencahayaan (delighting), buat peta normal dan roughness turunan.
5. Catat seed, model, dan prompt akhir di `prompts.md` dan `credits.md`.

## 5. Tekstur dan kompresi

- Format sumber: PNG 16-bit atau EXR untuk displacement; ORM packed: R=AO, G=Roughness, B=Metallic.
- Runtime: KTX2 (BasisU). UASTC untuk normal dan hero; ETC1S untuk latar dan albedo besar. Mipmap dibuat saat enkode.
- Ukuran default: 2K; hero dekat 4K (hanya Ultra); latar 1K.
- Alat: `gltf-transform` (`optimize`, `ktx`), `toktx`, dan `tools/optimize-glb.mjs`.
- HDRI: ekstensi `.hdr` atau `.exr` dari Poly Haven (CC0), diperkecil ke 2K, disimpan sebagai `.hdr` atau KTX2 cubemap.

## 6. Optimasi GLB

Urutan pada `tools/optimize-glb.mjs` (berbasis gltf-transform):
1. `dedup`, `prune`, `weld` (gabungkan simpul).
2. `simplify` untuk LOD tambahan (lockBorder, error terkontrol).
3. `quantize` (posisi 14–16 bit, normal 8, UV 12–14).
4. `meshopt` (`EXT_meshopt_compression`) atau Draco; pilih satu per aset.
5. `textureCompress` ke KTX2, ubah ukuran per tier.
6. Verifikasi `validate` (gltf-validator) dan ukuran akhir.

Target ukuran terkompresi per hero: LOD0 ≤ 12 MB, LOD1 ≤ 5 MB, LOD2 ≤ 1,5 MB, LOD3 ≤ 300 KB; tekstur per hero ≤ 18 MB (2K) pada tier High.

## 7. Medan, vegetasi, dan atmosfer

- Medan: heightfield prosedural atau data tinggi bebas lisensi; tekstur dari ambientCG (CC0) dan ComfyUI; sebar batu dan semak dengan Geometry Nodes.
- Vegetasi (kurma, zaitun, jeruk, cemara, jati): aset CC0 (Poly Haven, Quaternius) atau buatan sendiri; di runtime dengan `InstancedMesh` dan kartu billboard untuk jauh.
- Air: bidang dengan shader normal bergerak, refleksi probe, kedalaman semu; Tigris dan Bosphorus memakai parameter berbeda.
- Langit: HDRI + kubah awan prosedural; bintang Dunia 0 dari katalog domain publik (misal Yale Bright Star atau Hipparcos), diposisikan untuk tanggal dan lintang yang relevan sebagai pendekatan.

## 8. Daftar aset hero dan prop

| Dunia | Hero | Prop ilmu | Medan/latar |
|-------|------|-----------|-------------|
| 0 | Ka'bah dan area awal (interpretatif), Masjid Nabawi awal | Pelita, kantong air, naskah pelepah (bentuk saja) | Lembah, gunung, langit berbintang |
| 1 | Dome of the Rock, Masjid Umayyah | Koin dinar Umayyah, kompas arah qiblat awal | Kota batu kapur, bukit |
| 2 | Kota Bundar, Baitul Hikmah (interpretasi) | Astrolab, buku dan penyalinan, alat ukur | Tigris, dermaga |
| 3 | Mezquita, Pelataran Singa, Madinat al-Zahra | Set bedah az-Zahrawi, sayap Ibnu Firnas (berlabel) | Taman, noria, bukit |
| 4 | Al-Azhar, al-Qarawiyyin, menara Mamluk | Kamera obscura, buku Kitab al-Manazir, jam air | Atap kota, halaman |
| 5 | Registan, Gur-e-Amir, observatorium | Sextant raksasa (potongan), globe langit | Stepa, pasar |
| 6 | Hagia Sophia, Sulaymaniyah | Astrolab Utsmani, peta (tekstur), kaligrafi hat | Bosphorus, Tanduk Emas |
| 7 | Masjid Agung Demak, makam Pasai, Baiturrahman (rekonstruksi berlabel) | Naskah Jawi dan pegon (tekstur bidang), kompas, jung | Pelabuhan, rimba |

## 9. Cadangan dan versi

- `.blend` sumber: simpan di penyimpanan lokal berversi (folder bertanggal) dan arsip rilis; hanya skrip dan metadata ke git.
- Nomor versi berkas: `<hero>_v003.blend`; GLB akhir menyertakan hash dalam nama pada build.
- Log pembuatan per aset: `docs/asset-log.md` (tanggal, sumber, perangkat, catatan).

## 10. Daftar periksa aset sebelum masuk repo

- [ ] Bentuk sesuai rujukan dan label interpretatif bila bagian direka ulang.
- [ ] Tidak ada tulisan Arab buatan generator.
- [ ] Tidak ada sosok terlarang.
- [ ] Tekstur seamless, tanpa watermark atau jejak aset berhak cipta.
- [ ] Ukuran dan anggaran segitiga dipenuhi.
- [ ] `validate` gltf lulus; tampil benar di browser pada tier Low dan High.
- [ ] Tercatat di `credits.md` (sumber, lisensi, seed).

## Hasil uji kompresi GLB (T1.3, 2026-12-04)

Model uji prosedural (simpul torus, 180.000 segitiga, 90.751 titik, tekstur bata 2048 × 2048) dibuat oleh `tools/assets/make-test-glb.mjs` dan dikompres oleh `tools/assets/optimize-glb.mjs` (glTF Transform; KTX2 lewat `ktx2-encoder`, tanpa `toktx`). Berkas keluaran lokal di `assets-build/` (tidak di-commit); tiga varian kecil ada di `public/models/test/` untuk uji pemuat.

| Varian | Ukuran | Catatan |
|---|---|---|
| Mentah (PNG, tanpa kompresi geometri) | 5.092 KB | acuan |
| meshopt (high) + PNG | 1.004 KB | dekode ~50 ms |
| Draco + PNG | 406 KB | dekode ~130 ms; paling kecil untuk geometri |
| meshopt + KTX2 ETC1S | 1.162 KB | |
| meshopt + KTX2 UASTC | 905 KB | tekstur jadi BC7 di GPU (format 36492) |

Catatan:
- Tekstur uji bersifat sintetis (pola bata teratur), sangat mudah dikompres PNG, jadi KTX2 **tidak** lebih kecil di disk. Keuntungan KTX2 adalah memori GPU: 2048² RGBA8 dengan mip sekitar 21 MB, sedangkan BC7 sekitar 5 MB. Tekstur foto dari ComfyUI akan memberi gambaran ukuran disk yang lebih jujur.
- Ketiga varian terurai ke 180.000 segitiga di peramban, sama dengan model asal. Draco memakai dekoder `public/draco/` (WASM), KTX2 memakai transcoder `public/basis/`; keduanya dihosting sendiri, tanpa CDN.
- Pilihan awal: **meshopt** untuk geometri adegan (dekode cepat di thread utama, ukuran sedang), **Draco** bila ukuran unduhan jadi kendala utama, **KTX2 UASTC** untuk tekstur penting dan ETC1S untuk tekstur biasa. Putuskan ulang setelah aset nyata ada.
- Halaman uji dev: `dev/glb-test.html`. Pemuat produksi: `useModel(url)` di `src/world/loaders.ts`.

## 8. Hasil bake hero Baghdad (T3.6, 2026-12-04)

Skrip: `tools/blender/bake_palace.py`. SRC Istana Kubah Hijau 1.126.680 segitiga dibake ke LOD0 60.000 segitiga ber-UV (Smart UV Project) pada tekstur 2048 x 2048, Cycles GPU, bake sekitar 17 detik.

| LOD | Segitiga | Berkas | Ukuran (meshopt + KTX2 UASTC) |
|---|---|---|---|
| 0 | 59.999 | palace_LOD0.glb | 842 KB |
| 1 | 14.999 | palace_LOD1.glb | 560 KB |
| 2 | 3.997 | palace_LOD2.glb | 481 KB |
| 3 | 996 | palace_LOD3.glb | 451 KB |

Keputusan dan batasan:
- Peta yang dibake: albedo (warna saja), normal tangent, dan AO. AO dikalikan ke albedo (kekuatan 0,75) sehingga satu tekstur warna dan satu normal cukup; tidak ada peta oklusi terpisah.
- Curvature tidak dibake: Blender tidak punya bake curvature langsung. Bila dibutuhkan, hitung dari peta normal pada tahap tekstur.
- Jarak sinar bake 3,4 m (kedalaman relung iwan 3 m); nilai 0,6 m membuat sebagian lantai relung tidak terbake.
- LOD1 sampai LOD3 didesimasi dari LOD0 dan memakai tekstur yang sama, jadi setiap berkas LOD membawa salinan tekstur (sekitar 440 KB). Bila memuat beberapa LOD sekaligus terasa boros, pisahkan tekstur menjadi berkas bersama.
- Tekstur 2048, bukan 4096 seperti target awal; cukup pada ukuran bangunan 48 m. Naikkan bila tampilan dekat terlihat lembek.
- Hanya hero (istana) yang dibake dan punya LOD. Blok massa, rumah, dan sungai masih satu LOD tanpa UV dan tanpa bake; LOD-nya dibuat saat integrasi (T3.11).

## Anggaran total aset (v2, T11.3)

| Ukuran | Anggaran | Terukur 2026-12-04 |
|--------|----------|--------------------|
| Total terkompresi tier Ultra, 12 dunia (SCOPE-V2 §5) | ≤ 500 MB | model 46 MB + tekstur 8 MB + fallback 1 MB ≈ 55 MB, delapan dunia berisi |
| Batas hosting GitHub Pages (K6) | pindah ke CDN bila total > 800 MB atau satu berkas > 90 MB | jauh di bawah; berkas terbesar jauh di bawah 90 MB |
| Per pengguna sekali jalan | hanya dunia aktif ±1 yang diunduh (Streamer) | ≤ 3 dunia termuat (uji `mobile.mjs`) |

Selama total di bawah 500 MB, CDN tidak diperlukan. Proyeksi: dunia 0, 8, 10, 11 menambah model baru; dengan rata-rata 6–10 MB per dunia (meshopt, KTX2) total tetap sekitar 100–150 MB. `npm run audit:bundle` melaporkan angka terkini; periksa ulang setelah dunia 8, 10, 11 masuk.
