# Jejak Peradaban — Architecture

> **Penomoran dunia (v2, berlaku).** Dokumen ini ditulis saat cakupan masih delapan dunia (v1). Sekarang ada dua belas dunia bernomor 0–11 (`SCOPE-V2.md` §2, id yang sama di `src/data/worlds.json`; rute `#/dunia/N` berbasis 1, jadi dunia v2 nomor 3 = `#/dunia/4`). Pemetaan: v1 0 → v2 0 dan 1; v1 1 → 2; v1 2 → 3; v1 3 → 4; v1 4 → 5; v1 5 → 6; v1 6 → 7; v1 7 → 9; baru: 8 Isfahan dan Agra, 10 Pembaharuan dan Kemerdekaan, 11 Dunia Hari Ini. Bila teks di bawah menyebut "dunia 0–7" atau nomor lama, baca lewat pemetaan ini.

Arsitektur teknis aplikasi React Three Fiber. Pendamping `PRD.md` (apa dan mengapa) dan `ASSET-PIPELINE.md` (aset).

## 1. Gambaran

Satu halaman dengan kanvas WebGL penuh layar dan lapisan HTML di atasnya. Tinggi halaman panjang (±3000 vh) sebagai "lintasan scroll". Scroll dipetakan ke `progress` global (0..1), lalu dipecah menjadi `worldIndex` dan `t` lokal. Hanya dunia aktif dan tetangganya yang dimuat.

```
index.html
└─ <App>
   ├─ <ErrorBoundary fallback=<StaticFallback/>>
   │  ├─ <Canvas>            kanvas R3F, satu renderer
   │  │  ├─ <WorldRouter>    memilih dunia aktif ± 1, mengatur streaming
   │  │  │  ├─ <World id=2>  adegan: landmark, kota, langit, partikel
   │  │  │  └─ <World id=3>
   │  │  ├─ <CameraRig>      jalur spline dan magnet perhentian
   │  │  ├─ <PortalPass>     shader transisi layar penuh
   │  │  └─ <PostFx tier>    tonemapping, bloom, DOF, grain
   │  └─ <UiLayer>           panel, rel garis waktu, HUD (HTML)
   └─ <SemanticContent>      konten terbaca layar, tersembunyi visual
```

## 2. Struktur repositori

```
jejak-peradaban/
  docs/                     dokumen ini
  src/
    app/                    App, ErrorBoundary, rute hash
    scene/
      WorldRouter.tsx
      CameraRig.tsx
      PortalPass.tsx
      PostFx.tsx
      worlds/               satu folder per dunia (lazy chunk)
        w0-makkah/
        w1-damaskus/
        w2-baghdad/
        ...
      lod/LodModel.tsx
      materials/            material kustom (kaca emas, marmer, air)
      shaders/
    ui/                     panel, rel, HUD, kartu
    state/store.ts          zustand
    audio/                  mixer
    data/worlds.json        konten per dunia
    hooks/                  useScrollProgress, useTier, useReducedMotion
    lib/                    util (spline, easing, memori)
  public/
    models/<dunia>/         GLB (meshopt/Draco), per LOD
    textures/<dunia>/       KTX2
    hdri/                   HDR terkompresi
    audio/
    fallback/               gambar statis
  blender/
    src/                    .blend sumber (tidak seluruhnya di git; lihat §10)
    export/                 GLB mentah (diabaikan git)
  comfy/                    run.mjs, workflows/, out/ (diabaikan)
  tools/                    optimize-glb.mjs, bake scripts, e2e/
  .github/workflows/        deploy Pages
```

## 3. Alur data scroll

1. `Lenis` menghaluskan scroll; `useScrollProgress` menghasilkan `progress` 0..1.
2. `WorldRouter` memetakan `progress` ke `worldIndex` dan `t` lokal memakai tabel `worldRanges` (panjang tiap dunia dapat berbeda).
3. Segmen tiap dunia dibagi: `[intro | stop1 | stop2 | stop3 | golden | portal]`. `portal` ≈ 6–10% akhir.
4. `CameraRig` mengevaluasi spline dunia aktif pada `t`, menerapkan magnet (mengurangi kecepatan efektif dekat `stop`).
5. Pada rentang `portal`, `PortalPass` menggabungkan render dunia saat ini dan dunia berikut (render target ganda atau mask shader) lalu pada titik buta mengganti dunia aktif.
6. Zustand menyimpan nilai turunan (dunia, panel aktif, mode) untuk UI; nilai per-frame (progress) dibaca via ref, bukan state, untuk menghindari render ulang.

## 4. Streaming dan memori

- `WorldRouter` menjaga set `{n-1, n, n+1}` terpasang; `n+1` dimuat di latar saat `t > 0.5` pada dunia n.
- Setiap dunia adalah chunk dinamis (`React.lazy` + `Suspense`), dengan manifes aset `world.manifest.json` (daftar GLB per LOD, tekstur, HDRI, ukuran).
- Saat dunia keluar dari set, panggil `disposeWorld(id)`: `geometry.dispose()`, `material.dispose()`, `texture.dispose()`, hapus dari cache `useGLTF`/`useTexture`, `renderer.renderLists.dispose()`.
- Anggaran memori GPU (perkiraan): High ≤ 1,2 GB, Medium ≤ 700 MB, Low ≤ 350 MB, ponsel iOS ≤ 250 MB. Tekstur KTX2 UASTC 2K ≈ 5,3 MB per peta di VRAM (dengan mipmap ~ 7 MB); satu landmark hero dengan 3 peta 2K ≈ 21 MB.
- Pemantau: `renderer.info` (geometries, textures, triangles) pada mode `?debug`, log ke konsol dan HUD.

## 5. LOD dan culling

- `LodModel` menerima daftar `{url, maxDistance, triangles}` per LOD. Pergantian berdasarkan jarak kamera terbagi skala tier, dengan histeresis 10% agar tidak berkedip; crossfade dithering (alpha hash) 200 ms.
- Rantai LOD per tier: Ultra boleh LOD0; High mulai LOD0 hanya pada jarak < 15 m dunia; Medium LOD1 paling tinggi; Low LOD2.
- Pilar, ubin, dan prop berulang memakai `InstancedMesh` atau `BatchedMesh`; ratusan pilar Mezquita = satu geometri + matriks instansi.
- Frustum culling bawaan ditambah *distance culling* untuk prop kecil; oklusi kasar dengan zona (portal visibility) pada interior (Mezquita, Hagia Sophia).
- Bayangan: cascaded shadow map 3 level pada High; satu map pada Medium; bayangan di-bake pada Low.
- Penghematan poligon efektif lewat normal map dan displacement dari bake; LOD0 hanya untuk jarak dekat di jalur kamera.

## 6. Tier kualitas

| Tier | Target | Resolusi render | Tekstur | Bayangan | Postfx | Segitiga maks |
|------|--------|-----------------|---------|----------|--------|----------------|
| Ultra | GPU diskret kuat | DPR hingga 2 | 2K–4K | CSM 3 level + kontak | Bloom, DOF, SSR, grain, CA | 4 juta |
| High | Laptop menengah | DPR 1,5 | 2K | CSM 2 level | Bloom, DOF ringan, SSR air | 2,5 juta |
| Medium | iGPU baru | DPR 1,25 | 1K–2K | 1 map | Bloom | 1,2 juta |
| Low | Ponsel, perangkat lama | DPR 1 | 1K | Bake | Tonemap, vinyet | 400 ribu |

Penentuan awal: deteksi GPU (`WEBGL_debug_renderer_info`, jika tersedia), `navigator.deviceMemory`, `hardwareConcurrency`, `saveData`; lalu `PerformanceMonitor` (drei) menurunkan atau menaikkan tier berdasarkan fps rata-rata 3 detik. Pengguna dapat mengunci tier lewat pengaturan.

## 7. Material dan render

- Material dasar `MeshPhysicalMaterial` dengan ORM packed (AO-roughness-metal); material kustom hanya bila perlu (kaca emas mosaik dengan anisotropi, air dengan normal bergerak, kain).
- Tonemapping `ACESFilmic` atau AgX; ruang warna sRGB; pencahayaan IBL dari HDRI (PMREM satu kali per dunia).
- Dunia dalam ruangan: probe refleksi bake dari Blender atau `CubeCamera` sekali jalan saat masuk.
- Emisif untuk lampu; bloom selektif lewat ambang luminans.
- *Dithering* 8-bit untuk mengurangi banding pada langit dan kabut.

## 8. State

Zustand, irisan terpisah:
- `nav`: `worldIndex`, `stop`, `mode` (`journey` | `explore`), `portalProgress`.
- `ui`: panel terbuka, rujukan, menu, bantuan.
- `quality`: `tier`, `locked`, `reducedMotion`, `saveData`.
- `audio`: `muted`, `volume`, `started`.
Nilai kontinu (progress, kecepatan) dibaca lewat `useFrame` dan ref.

## 9. Pengujian

- **Unit** (Vitest): pemetaan scroll → dunia, interpolasi spline, penentu tier, parser `worlds.json`.
- **E2E** (Playwright): navigasi lintas delapan dunia, tidak ada galat konsol, deep link, mode Jelajah, fallback tanpa WebGL (blok `getContext`), `prefers-reduced-motion`, viewport ponsel 390×844, tangkapan layar per dunia.
- **Performa**: skrip yang menjalankan lintasan scroll penuh dan merekam fps dan `renderer.info`; ambang gagal bila fps median < target tier.
- **Lighthouse**: skrip desktop dan seluler (output ke jalur relatif proyek di Windows).
- **Visual**: tangkapan layar acuan per dunia untuk deteksi regresi (toleransi piksel longgar karena sifat 3D).
- **Konten**: skrip pemeriksa bahwa tiap panel punya `refs` tidak kosong dan tahun terformat benar.

## 10. Build dan deploy

- Vite dengan `base` dari `VITE_BASE`; di Git Bash Windows gunakan `MSYS_NO_PATHCONV=1` agar jalur dasar tidak dirusak.
- Pemisahan chunk: vendor (three, r3f, drei), tiap dunia, UI.
- Aset 3D ukuran besar: `public/models/` dioptimasi lewat `tools/optimize-glb.mjs` (gltf-transform: `weld`, `simplify` untuk LOD, `meshopt`, `resize` tekstur, `ktx2`). `.blend` sumber dan GLB mentah tidak dimasukkan ke git (ukuran); disimpan di penyimpanan lokal atau rilis GitHub (Git LFS bila perlu).
- GitHub Pages memiliki batas ukuran situs (sekitar 1 GB) dan berkas tunggal 100 MB; bila total aset melampaui, pindahkan `public/models`, `textures`, `audio` ke CDN (K6) dan atur `VITE_ASSET_BASE`.
- Workflow: build di `ubuntu-latest`, `VITE_BASE=/<nama-repo>/`, unggah artefak, deploy Pages.
- Cache: nama berkas ber-hash; header cache panjang untuk aset 3D.

## 11. Observabilitas

- Mode `?debug` memunculkan statistik `renderer.info`, tier, fps, dunia, dan memori perkiraan.
- Mode `?fps` hanya FPS meter (seperti Cosmic Zoom).
- Tanpa pengiriman telemetri ke pihak ketiga.

## 12. Keputusan arsitektur dan alasan

| Keputusan | Alasan |
|-----------|--------|
| R3F dan Three.js | Ekosistem matang, pengalaman dari proyek sebelumnya |
| Satu kanvas, banyak dunia dengan streaming | Menghindari beberapa konteks WebGL; memori terkendali |
| Poligon tinggi di sumber, LOD dan bake untuk runtime | Realisme tanpa memukul perangkat; detail dari normal map |
| KTX2 dan meshopt | Memori GPU dan unduhan jauh lebih kecil |
| Konten dalam JSON | Tinjauan konten mudah dan tanpa mengubah kode |
| HTML terpisah dari kanvas | Aksesibilitas, SEO, kontras teks |
| Fallback statis | Ketahanan pada perangkat tanpa WebGL |
