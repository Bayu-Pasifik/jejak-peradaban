# Catatan performa

Hasil pengukuran, bukan target. Target ada di DESIGN dan PRD; anggaran per tier ada di `src/lib/motion.ts`.

## T1.5 Uji beban landmark 1,5 juta segitiga (2026-12-04)

Harness: `dev/load-test.html` (simpul torus prosedural dengan 4 tingkat LOD: 1,5 juta, 375 rb, 94 rb, 23 rb segitiga; satu material PBR; satu lampu terarah) dan `node tools/e2e/perf.mjs`.

Lingkungan: Chromium headless (Playwright) di Windows 11, **NVIDIA GeForce RTX 5070** lewat ANGLE/D3D11, viewport 1920 × 1080, `deviceScaleFactor` 2. Kamera pada jarak 3 × radius dari objek (objek memenuhi sekitar separuh layar).

| Tier | DPR (rentang) | LOD terpilih | Segitiga/frame | Anggaran | FPS (vsync) | ms/frame (tanpa vsync) |
|---|---|---|---|---|---|---|
| ultra | 1–2 | 0 | 1.500.000 | 4.000.000 | 60 | 0,37 |
| high | 1–1,5 | 0 | 1.500.000 | 2.500.000 | 60 | 0,28 |
| medium | 1–1,25 | 0 | 1.500.000 | 1.200.000 | 60 | 0,22 |
| low | 1 | 1 | 375.000 | 400.000 | 60 | 0,09 |

"ms/frame" = 90 frame dirender berturut-turut lalu `readPixels` untuk memaksa GPU selesai, dibagi 90. "FPS (vsync)" dibatasi laju layar (60 Hz).

### Cara membaca dan batasnya

- GPU ini jauh di atas perangkat pengunjung tipikal. Angka di atas hanya membuktikan jalur render dan LOD bekerja dan tidak ada biaya CPU yang aneh. **Belum membuktikan** anggaran tier untuk GPU terintegrasi, laptop tipis, atau ponsel. Perlu uji di perangkat lemah sebelum angka anggaran dipercaya (tugas T10.x dan K-perangkat).
- Percobaan awal menghitung fps dari callback `useFrame` dan menghasilkan 1.500–3.500 fps. Itu **salah ukur** (hanya mengukur antrean CPU, bukan frame yang selesai di GPU), dan sudah diganti dengan benchmark sinkron di atas.
- Satu material, satu lampu, tanpa bayangan dan tanpa pascapengolahan. Adegan nyata (bayangan, bloom, banyak material, tekstur 4K) akan jauh lebih berat; ulangi pengukuran di Fase 3.

### Temuan yang perlu ditindaklanjuti

1. **LOD belum sadar anggaran.** Tier medium (anggaran 1,2 juta) tetap memilih LOD0 1,5 juta karena `pickLod` hanya melihat jarak. Anggaran segitiga per tier perlu masuk ke pemilihan LOD (misalnya batas bawah tingkat per objek menurut sisa anggaran). Ditangani di T1.8.
2. Tier low sudah benar mulai dari LOD1 (375 rb ≤ 400 rb).
