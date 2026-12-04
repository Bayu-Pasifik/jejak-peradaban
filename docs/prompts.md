# Prompt ComfyUI

Model: Z-Image Turbo (`z_image_turbo_bf16.safetensors`) + `qwen_3_4b_fp8_mixed` (CLIP, tipe `lumina2`) + `ae.safetensors`.
Alur kerja: `comfy/workflows/zimage-txt2img.json` (disalin dari Cosmic Zoom). Jalankan: `node comfy/run.mjs <prefix> <seed> <lebar> <tinggi> "<prompt>"`.
Setelan: 8 langkah, cfg 1, `res_multistep` / `simple`, shift 3. Konsistensi lewat awalan, tanpa LoRA gaya.

Status: **rencana, belum dijalankan**. Setiap prompt yang dijalankan dicatat di §6 (seed, berkas, keputusan).

## 1. Aturan penggunaan

1. ComfyUI **hanya** untuk tekstur bahan, pola polos, latar jauh, variasi pelapukan, dan papan suasana.
2. **Dilarang**: tulisan Arab, kaligrafi, ayat, wajah, tubuh manusia, sosok yang dihormati, denah dan bentuk bangunan sebagai sumber kebenaran, gaya seniman hidup.
3. Selalu tambahkan negatif lewat kata dalam prompt: "no text, no letters, no people, no watermark, no logo" (model turbo tidak memiliki kolom negatif terpisah; ulangi dalam prompt positif).
4. Setiap hasil diperiksa: seamless, tanpa teks, tanpa artefak, tanpa pola yang menyerupai tulisan Arab palsu.
5. Hasil dipasca-olah (delighting, normal, roughness) sebelum masuk ke Blender atau repo.

## 2. Awalan gaya

**Tekstur material:**
`photorealistic seamless tileable material texture, top-down orthographic view, flat even lighting, no shadows, high detail, sharp, physically based material, no text, no letters, no people, no watermark,`

**Latar dan langit:**
`photorealistic cinematic matte painting, natural light, soft atmospheric haze, high dynamic range, realistic photograph, no text, no people, no watermark, no logo,`

**Papan suasana (tidak dikirim ke produksi):**
`photorealistic architectural photography mood reference, natural light, documentary style, no people, no text,`

## 3. Rencana tekstur material (ukuran 2048×2048 kecuali dicatat)

| Prefix | Dunia | Prompt (setelah awalan) |
|--------|-------|-------------------------|
| tex-mudbrick | 0 | sun-baked adobe mud brick wall, fine cracks, straw fibers, warm sand tone |
| tex-datepalm | 0 | dried date palm trunk bark and frond fibers, rough natural texture |
| tex-limestone | 1 | weathered pale limestone blocks, fine pores, subtle erosion |
| tex-goldglass | 1 | tessellated glass tesserae in warm gold with subtle irregular facets, close macro, no figures, no patterns of letters |
| tex-bakedbrick | 2 | fired clay brick wall with lime mortar, uneven edges, soot stains, warm brown |
| tex-plaster | 2 | aged lime plaster wall, hairline cracks, soft stains, cream |
| tex-cedar | 4 | carved-looking weathered cedar wood grain, fine growth rings, dark brown (no carving figures) |
| tex-redwhite | 3 | alternating red brick and pale limestone voussoir stripes, aged, flat |
| tex-stucco | 3 | pale stucco surface with hairline cracks, plain, no ornament |
| tex-zellij-base | 4 | glazed ceramic tile surface with subtle crackle glaze, plain green and white, no pattern |
| tex-turquoise | 5 | glazed turquoise ceramic surface with fine crazing and subtle color variation, plain, no pattern |
| tex-copper | 3 | oxidized copper surface with verdigris patina, subtle |
| tex-marble | 6 | polished white marble with soft grey veining |
| tex-lead | 6 | weathered lead dome sheeting, grey, seams, subtle oxidation |
| tex-teak | 7 | aged teak wood planks, deep grain, warm brown |
| tex-thatch | 7 | tropical palm leaf thatch roofing, layered, natural |
| tex-roof-shingle | 7 | ironwood shingle roof tiles, weathered, layered |
| tex-linen | 0 | undyed linen cloth weave, fine fibers, off-white |
| tex-parchment | 2 | aged parchment paper, tan, subtle stains, empty, no writing |
| tex-leather | 2 | brown tooled leather, plain, fine grain, no patterns of letters |
| tex-stone-cobble | 6 | worn cobblestone street, wet, irregular |
| tex-sand | 0 | desert sand and gravel, fine ripples, neutral |
| tex-moss | 7 | damp moss on dark stone, subtle |

## 4. Rencana latar jauh (2560×1280 atau 4096×2048 untuk panorama)

| Prefix | Dunia | Prompt (setelah awalan) |
|--------|-------|-------------------------|
| bg-mecca-dawn | 0 | rocky desert valley at dawn, barren mountains, deep blue sky with a few remaining stars, very distant, no buildings, no people |
| bg-damascus | 1 | wide plain with distant mountains under bright midday haze, warm light, no buildings |
| bg-tigris-dusk | 2 | wide river at dusk with low mist, warm lantern-like glows far away, no buildings in foreground, no people |
| bg-andalusia | 3 | gentle olive-covered hills at golden afternoon, distant sierra, no buildings |
| bg-cairo-dust | 4 | dusty hazy sky above flat skyline silhouette, midday, low contrast |
| bg-steppe | 5 | wide steppe with distant snowy mountains under deep blue-hour sky, clear air |
| bg-bosphorus | 6 | misty strait at early morning, soft grey-blue haze, distant hills, no ships in foreground, no people |
| bg-tropic | 7 | tropical coast at dawn, mist over jungle hills, calm sea, no buildings, no people |

Catatan: HDRI utama berasal dari Poly Haven (CC0). Latar ComfyUI hanya melengkapi (billboard jauh, kubah langit tambahan).

## 5. Variasi pelapukan (masker, 2048×2048, greyscale)

| Prefix | Prompt (setelah awalan, tambah "greyscale, black and white mask") |
|--------|-----------------------------------------------------------------|
| mask-dirt | grime and dirt accumulation mask for architecture, corners and crevices darker |
| mask-cracks | fine crack pattern mask on stone, hairline, random |
| mask-water-stain | vertical water streak stains mask on a wall |
| mask-moss | patchy moss coverage mask, organic |
| mask-edge-wear | edge wear mask, chipped corners, subtle |

## 6. Log penjalanan

| Tanggal | Prefix | Seed | Ukuran | Berkas | Keputusan |
|---------|--------|------|--------|--------|-----------|
| 2026-12-04 | t47-stucco / stripestone / tile / copper | 4701, 4702 | 1024×1024 | comfy/output (lokal) | dipilih: stucco 4701, stripestone 4702, tile 4701, copper 4701; awalan gaya sama dengan t37 (seamless, orthographic, tanpa teks/huruf); arabesque prosedural, bukan model |
| 2026-12-04 | t56-lead / marble / iznik / wood | 5601, 5602 | 1024×1024 | comfy/output (lokal) | dipilih: lead 5602, marble 5601, iznik 5601, wood 5602; gaya sama dengan t47 plus "no calligraphy"; ubin polos tanpa motif |
| 2026-12-04 | t69-teak / shingle / cloth / adobe | 6901, 6902 | 1024×1024 | comfy/output (lokal) | dipilih: teak 6901, shingle 6902, cloth 6901, adobe 6901; gaya t56 plus "no animals, no pattern motif"; kain polos tanpa motif (sengaja, hindari motif sakral batik) |

## 7. Pasca-pengolahan

1. Delighting: hapus bayangan dan gradien (filter high-pass atau alat khusus).
2. Seamless: periksa sambungan (offset 50%) dan perbaiki dengan inpaint atau clone.
3. Turunan: normal map (dari tinggi greyscale), roughness (invers luminans yang disesuaikan), AO.
4. Upscale 2× bila perlu dengan model upscale, lalu mengecilkan ke 2K.
5. Simpan PNG 16-bit di `comfy/out/` (diabaikan git); enkode KTX2 saat optimasi.

## 8. Peringatan

- Jika model menambahkan pola menyerupai huruf Arab pada tekstur ubin atau kaligrafi, buang hasil tersebut.
- Hasil yang tampak seperti foto spesifik atau karya berhak cipta dibuang.
- Tidak ada pemakaian prompt yang menyebut nama seniman hidup.

## 9. Tileable (seamless) — hasil uji T0.3

- Alur: `node comfy/run.mjs <prefix> <seed> 1024 1024 "<prompt>"` lalu `node comfy/seamless.mjs <in.png> <out.png> [plateau=0.85]`.
- `seamless.mjs` memadukan gambar dengan salinan yang digeser setengah ukuran memakai mask yang halus di tepi (tanpa node kustom ComfyUI; node seamless tidak terpasang).
- Diuji 2026-12-04 pada tekstur tembok bata (seed 11, 1024×1024), dilihat dengan tiling 2×2 di browser:
  - `plateau=0.35`: sambungan keras hilang tetapi muncul ghosting (bata ganda) di zona blend. **Tidak layak.**
  - `plateau=0.85`: ghosting hilang; masih ada sedikit olesan lokal di tepi dan garis tengah untuk pola berstruktur kuat.
- Batas: cocok untuk bahan acak (plaster, pasir, tanah, batu, kayu halus). Untuk pola berstruktur (bata, ubin) perbaiki manual atau buat prosedural di Blender.
- Catatan prompt: kata "mud brick" menghasilkan tembok bata rapi, bukan bata lumpur dengan jerami; pakai deskripsi yang lebih khusus ("rough hand-formed clay, straw inclusions, no regular brick pattern").

## 5. Tekstur Baghdad (T3.7, 2026-12-04)

Model: Z-Image Turbo, alur `comfy/workflows/zimage-txt2img.json`, 1024 x 1024, 8 langkah. Skrip: `comfy/t37.mjs` (kandidat) dan `comfy/post37.mjs` (delighting dan seamless). Dua kandidat per bahan (seed 3701 dan 3702), satu dipilih.

Awalan bersama: `seamless tileable material texture, flat orthographic top-down view, even diffuse lighting, no shadows, no perspective, no text, no writing, no people, photorealistic, high detail`

| Bahan | Seed terpilih | Deskripsi |
|---|---|---|
| brick | 3701 | weathered fired clay bricks laid in a running bond with pale lime mortar, early medieval Mesopotamian style, warm ochre and brown tones |
| plaster | 3702 | aged lime plaster wall, sandy cream colour, subtle cracks and soft patches of wear, matte |
| wood | 3701 | old dark walnut wooden planks with visible grain and nail holes, dry sun-weathered, horizontal boards |
| linen | 3701 | coarse natural undyed linen cloth weave, slight irregular threads, warm off-white |
| parchment | 3701 | aged vellum parchment sheet surface, warm yellowish tone, faint fibres and stains, blank with no marks |

Pasca-olah: delighting (bagi dengan versi buram sigma 60, kekuatan 0,7), seamless offset-blend plateau 0,8 untuk brick, plaster, wood, linen; perkamen tidak dibuat berubin karena berupa lembaran bertepi gelap. Keluaran JPEG kualitas 88 di `public/textures/baghdad/`.

Pemeriksaan: tanpa tulisan, wajah, atau sosok pada kelima hasil (dilihat langsung); ubin 2 x 2 tidak menampakkan sambungan. Batas: bata berpola kuat tetap tampak berulang pada pandangan luas; plaster dan linen sangat datar (cocok sebagai dasar, butuh peta detail atau normal di Blender); belum ada peta normal atau roughness turunan dan belum dikonversi KTX2 (dilakukan saat dipasang di material, T3.11).
