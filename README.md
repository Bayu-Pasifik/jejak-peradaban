# Jejak Peradaban

Perjalanan sinematik 3D melintasi sejarah peradaban Islam: dari Makkah dan Madinah abad ke-7, Damaskus, Baghdad, Cordoba, Kairo dan Fez, Samarkand, Istanbul, hingga Nusantara. Pengguna menggulir (scroll) untuk berpindah antar zaman dan kota. Setiap kota adalah satu "dunia" 3D fotorealistik berpoligon tinggi.

Status: tahap perencanaan (dokumen sebelum kode). Nama kerja, dapat berubah.

## Dokumen

| Berkas | Isi |
|--------|-----|
| `docs/SCOPE-V2.md` | Perluasan lingkup: 12 dunia dari kelahiran Nabi ﷺ sampai hari ini (berlaku bila berbeda dari PRD) |
| `docs/PRD.md` | Tujuan, pengguna, lingkup, kebutuhan fungsional dan nonfungsional, risiko, keputusan terbuka |
| `docs/DESIGN.md` | Arah visual, kamera, cahaya, tipografi, gerak, suara, tata letak panel, aksesibilitas |
| `docs/TASKS.md` | Daftar kerja bertahap per fase dengan estimasi dan kriteria selesai |
| `docs/ARCHITECTURE.md` | Arsitektur teknis React Three Fiber, streaming dunia, LOD, anggaran performa |
| `docs/ASSET-PIPELINE.md` | Alur Blender dan ComfyUI, anggaran poligon dan tekstur, ekspor, optimasi |
| `docs/CONTENT.md` | Naskah per dunia, garis waktu, aturan adab dan akurasi, daftar rujukan |
| `docs/VERIFICATION.md` | Log verifikasi fakta lewat pencarian web, temuan koreksi, dan klaim yang belum dicek |
| `docs/DECISIONS.md` | Catatan keputusan (font Al-Qur'an, katalog bintang) |
| `docs/prompts.md` | Prompt ComfyUI per aset dan aturan penggunaannya |
| `docs/credits.md` | Atribusi aset, lisensi, sumber data, tabel pemeriksaan fakta |

## Tumpukan teknologi (rencana)

React 18 + TypeScript + Vite, React Three Fiber, drei, postprocessing, zustand, Lenis (scroll), Howler atau Web Audio (suara), Playwright (uji e2e). Aset: Blender (Cycles, Geometry Nodes, sculpt, bake) dan ComfyUI (tekstur, ornamen, matte painting). Hosting: GitHub Pages.

## Prinsip utama

1. **Realistik dan berpoligon tinggi.** Bukan low-poly. Model sumber (LOD0) berjuta segitiga, dibake dan diturunkan lewat rantai LOD agar tetap berjalan di web.
2. **Adab dan akurasi dahulu.** Tidak ada gambar Nabi, para nabi, atau sahabat. Teks Al-Qur'an hanya dari sumber terverifikasi dan dirender dengan fon, bukan hasil AI.
3. **ComfyUI untuk tekstur, bukan untuk fakta.** Arsitektur dan tulisan Arab tidak dipercayakan pada generator gambar.
4. **Dapat diakses.** Mode gerak berkurang, navigasi papan ketik, pembaca layar, dan fallback statis tanpa WebGL.
