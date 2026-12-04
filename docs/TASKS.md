# Jejak Peradaban — Tasks

Legenda: `[ ]` belum, `[~]` berjalan, `[x]` selesai, `[-]` ditunda/dibatalkan. Estimasi dalam jam kerja efektif.
Item **(blokir)** menunggu keputusan di `PRD.md` §11. Item **(reviu)** memerlukan tinjauan konten oleh orang berkompeten (`CONTENT.md` §8).

Urutan prioritas dunia untuk MVP (K2): 2 Baghdad, 3 Cordoba, 6 Istanbul, 0 Makkah-Madinah, 7 Nusantara; lalu 1, 4, 5.

## Fase 0 — Persiapan

- [x] T0.1 Putuskan nama final, cakupan MVP, audio, penanggalan, hosting aset (PRD §11; lihat DECISIONS D-03) — 1 jam **(blokir)**
- [x] T0.2 Verifikasi Blender MCP (Blender 5.3.0 terhubung; addon protokol 16 vs 17 hanya peringatan; `execute_blender_code` berjalan) — 0,5 jam
- [x] T0.3 Verifikasi ComfyUI hidup (v0.47.1), salin `comfy/run.mjs` dan workflow txt2img, tambah pembuat tileable `comfy/seamless.mjs` (batas: lihat prompts.md §9) — 2 jam
- [x] T0.4 Scaffold Vite + React + TS + R3F + drei + postprocessing + zustand + Lenis; ScrollLayer, loader, tier kualitas (4 tingkat), error boundary, e2e asap (`npm run e2e`); Lenis terpasang tetapi dipakai di T1.1 — 3 jam
- [x] T0.5 Init git, `.gitignore`, repo GitHub (Bayu-Pasifik/jejak-peradaban), workflow GitHub Pages (`.github/workflows/deploy.yml`, base `/jejak-peradaban/`), cek ukuran repo (.git 5 MB) — 1 jam
- [x] T0.6 Skema `src/data/worlds.json` (12 dunia, 3 perhentian draf dunia 0), tipe `schema.ts`, validator `npm run check:content` (dijalankan saat build); credits.md dan prompts.md sudah ada (R26–R34, Q2 ditambahkan) — 1 jam
- [x] T0.7 Struktur i18n: `src/i18n/id.ts` (kunci stabil), `t()` dengan isian `{var}`, semua string UI dipindah — 1 jam
- [x] T0.8 docs/references.md: kumpulan rujukan visual dan arsitektur per dunia (hanya tautan hasil riset; celah dicatat; status tautan dicek) — 2 jam

## Fase 1 — Prototipe teknis (M0)

- [x] T1.1 `WorldController` (`src/world/`): scroll diredam → `world` + `t` (0..1) lewat `locate()`, jalur kamera spline per dunia yang bersambung di batas, e2e kontinuitas; Lenis tidak dipakai (scroll native + redaman sendiri, dependensi dilepas) — 4 jam
- [x] T1.2 Streaming: `Streamer` memuat dunia aktif ±1 (`STREAM_RADIUS`), sisanya dilepas dan `dispose` (geometri, material, tekstur); pelacak `world/resources.ts`; e2e kebocoran lulus (awal 14, puncak 21, akhir 14) — 4 jam
- [x] T1.3 Pemuat GLB: `useModel()` (meshopt, Draco, KTX2; dekoder dihosting sendiri), skrip `tools/assets/` untuk membuat dan mengompres model uji; hasil di ASSET-PIPELINE; diuji di browser (180 rb segitiga, tekstur BC7) — 3 jam
- [x] T1.4 Sistem LOD: `LodModel` + `pickLod()` (ambang jarak per tier, histeresis ±12%, tier low tanpa LOD0); `npm run e2e:lod` lulus di Chromium dengan GPU nyata (9 uji murni + 14 titik jarak, jumlah segitiga sesuai LOD) — 4 jam
- [x] T1.5 Uji beban: landmark 1,5 juta segitiga di empat tier (`dev/load-test.html`, `tools/e2e/perf.mjs`); hasil di docs/PERFORMANCE.md (RTX 5070: 0,09–0,37 ms/frame); batas pengukuran dan temuan "LOD belum sadar anggaran" dicatat — 3 jam
- [x] T1.6 Portal dasar (`PortalTransition`): overlay shader iris + noise fbm, menutup tepat di batas dunia saat dunia aktif berganti, warna tepi emas dan warna dunia tujuan, mode reduced-motion hanya pudar; `npm run e2e:portal` lulus dan tangkapan layar diperiksa — 4 jam
- [x] T1.7 Magnet perhentian (`world/stops.ts`: tarik ke perhentian terdekat dalam radius 0,07 t setelah gulir berhenti 220 ms) dan panel naratif placeholder (`StopPanel`, data dari worlds.json); dunia tanpa konten riset belum punya perhentian; `npm run e2e:stops` lulus — 3 jam
- [x] T1.8 Tier otomatis: deteksi GPU (`lib/gpu.ts`) + tebakan perangkat sebagai batas atas, PerformanceMonitor turun/naik, panel "Kualitas" (Otomatis/Ultra/Tinggi/Sedang/Rendah, tersimpan), LOD sadar anggaran; `npm run e2e:tier` lulus. Belum diuji: penurunan otomatis di bawah beban nyata dan perangkat lemah (lihat PERFORMANCE.md) — 3 jam

**Selesai bila:** dua dunia placeholder dapat dilalui maju-mundur tanpa lompatan, dunia lama dilepas dari memori, fps terukur di tiga tier.

## Fase 2 — Kerangka delapan dunia (M1)

- [x] T2.1 Placeholder 12 dunia (SCOPE-V2): blok kasar per dunia (`world/layouts.ts`, tanpa sosok), cahaya matahari/kabut/langit per dunia yang berubah halus, peta lingkungan prosedural (tanpa HDRI unduhan, tanpa CDN), jalur kamera khas tiap dunia dengan pose gerbang bersama; lembar kontak `tools/e2e/worlds-sheet.mjs` diperiksa — 6 jam
- [x] T2.2 Portal bermotif: 11 motif shader menurut dunia tujuan (fajar berbintang, debu, kabut senja, lengkung merah-putih, riak, ubin turkuaz, kabut selat, mozaik, ombak, butiran sepia, kisi digital), tanpa teks/kaligrafi/sosok; pemetaan baru di DESIGN §5; lembar kontak `tools/e2e/portals-sheet.mjs` diperiksa; versi awal — 8 jam
- [x] T2.3 Rel garis waktu (`TimelineRail`): 12 tombol dunia dengan label aksesibel, era Masehi + perkiraan Hijriah (`lib/hijri.ts`, diuji pada 632/750/1258/1453/1492 M), lompat dengan klik dan pintasan 1–9, 0, -, =, [ ], PageUp/Down, Home, End (ditahan saat dialog terbuka); `npm run e2e:rail` lulus — 4 jam
- [x] T2.4 Panel naratif final (label era, judul, isi, fakta kunci, status tinjauan) dari worlds.json; tombol "Rujukan" membuka dialog daftar rujukan (`src/data/refs.json` dibangun dari credits.md §5 oleh `npm run refs`, sinkronisasi diperiksa saat build); panel nonaktif `inert`; `npm run e2e:stops` lulus — 4 jam
- [x] T2.5 Pembuka (judul + ajakan gulir) dan penutup ("Warisan untuk hari ini", tombol Mulai dari awal), rute `#/dunia/N` (tautan langsung tanpa terbang melewati dunia lain, hash mengikuti dunia aktif tanpa menambah riwayat, `hashchange` melompat, hash tidak valid diabaikan); `npm run e2e:route` lulus — 3 jam
- [x] T2.6 Store zustand dengan irisan nav (world, progress, stop, mode), ui (dialog tunggal), quality (tier, mode, batas GPU, reducedMotion hidup mengikuti media query, saveData), audio (muted, volume, started); dialog Kredit/Kualitas/Rujukan dipindah ke store; nilai per-frame tetap di `input`; `npm run e2e:store` lulus — 3 jam
- [x] T2.7 Uji Playwright: pemetaan scroll → dunia, kontinuitas kamera, streaming tanpa kebocoran, tanpa galat konsol (`smoke`), deep link `#/dunia/N`, pembuka/penutup (`route`), plus stops, rail, portal, store, lod, tier; runner tunggal `npm run e2e:all` (8 rangkaian lulus pada GPU nyata); belum ada di CI karena butuh GPU/WebGL — 3 jam

**Selesai bila:** delapan placeholder dapat dilalui dari awal sampai akhir dan sebaliknya, panel dan rel berfungsi.

## Fase 3 — Dunia 2: Baghdad (hero pertama)

- [~] T3.1 Riset denah Kota Bundar al-Mansur, Baitul Hikmah, tata kota; rujukan di `CONTENT.md` — 4 jam **(reviu)**. Draf riset sudah ada di CONTENT.md (dunia 2): hanya dari ringkasan web, diameter dan tata ruang diperdebatkan, menunggu reviu sejarawan
- [x] T3.2 Blok massa Kota Bundar: skrip `tools/blender/baghdad_mass.py` (diameter 2000 m, dinding ganda, empat gerbang ganda di antara arah mata angin, istana + Kubah Hijau puncak 48 m, masjid, pelataran), 8416 segitiga, GLB 79 KB (meshopt) di `public/models/baghdad/`; dimensi ilustratif dicatat di skrip dan credits §7; diperiksa di Blender dan peramban (`dev/model-test.html`); tanpa label rekonstruksi di UI sampai T3.11 — 8 jam
- [x] T3.3 Modul rumah (3 varian: rumah kecil, rumah tiga lantai, rumah berhalaman; bata, atap datar bertembok pengaman, jendela mashrabiya dari kisi kayu) dan penyebaran Geometry Nodes (Poisson jarak 26 m, putaran dan skala acak) di cincin antara pelataran dan dinding dalam: skrip `tools/blender/baghdad_houses.py`, 336.756 segitiga, GLB 181 KB (meshopt); penyebaran ILUSTRATIF karena belum ada sumber denah permukiman; diperiksa di Blender dan peramban — 10 jam
- [x] T3.4 Bangunan hero: Istana Kubah Hijau interpretatif (skrip `tools/blender/baghdad_palace.py`): empat iwan lengkung runcing, alur bata besar, pita lengkung buta, tambur berjendela, kubah beriga, puncak tiang tanpa patung makhluk, tinggi 48,0 m; SRC 1,13 juta segitiga (`blender/src/baghdad_v001.blend`, lokal); pratinjau LOD0 112 rb segitiga, 91 KB meshopt, diperiksa di Blender dan peramban. Catatan jujur: detail dibuat dengan displacement prosedural dan derau pelapukan, BUKAN pahatan tangan; LOD dan bake sebenarnya di T3.6; bentuk belum ditinjau ahli — 16 jam
- [x] T3.5 Sungai Tigris berkelok di timur kota (170 m, tebing dan dataran tepi), 9 perahu di aliran, jembatan perahu 53 lambung berpapan, dua dermaga kayu dengan 5 perahu tertambat: skrip `tools/blender/baghdad_river.py`, 26.972 segitiga, GLB 92 KB (meshopt), diperiksa di Blender dan peramban. Seluruh letak dan bentuk ILUSTRATIF (sumber hanya: kota di tepi Tigris); belum ada tekstur air/kabut (T3.8) dan tepi sungai bertumpang tindih sedikit dengan tanah kota — 6 jam
- [x] T3.6 Bake dan LOD hero (istana): UV, bake albedo/normal/AO dari SRC 1,13 juta segitiga ke LOD0 60 rb pada 2048 px, LOD1–3 = 15 rb / 4 rb / 996 segitiga berbagi tekstur, GLB meshopt + KTX2 UASTC (451–842 KB), keempat LOD diperiksa di peramban (`dev/model-test.html`) tanpa galat; hasil dan batasan di ASSET-PIPELINE §8. Batasan jujur: curvature tidak dibake, hanya hero yang dibake (massa/rumah/sungai belum), tekstur 2K bukan 4K — 8 jam
- [x] T3.7 Tekstur ComfyUI (Z-Image Turbo, 1024 px): bata, plester, kayu, kain linen, perkamen; 2 kandidat tiap bahan, satu dipilih; delighting dan seamless (bata, plester, kayu, linen; ubin 2×2 diperiksa), perkamen tidak berubin; JPEG 25–67 KB di `public/textures/baghdad/`; prompt dan seed di prompts.md §5. Batas jujur: belum ada peta normal/roughness turunan, belum KTX2, bata tampak berulang di pandangan luas, belum dipasang pada model (T3.11) — 6 jam
- [x] T3.8 Atmosfer senja Baghdad (indeks dunia 3; "dunia 2" di fase ini memakai penomoran delapan dunia lama): lampu minyak berpijar (instanced, di atas ambang Bloom, berkedip, 4 kelompok + pintu rumah), asap cerobong (partikel shader, 40 sumber), kabut sungai (pita mengikuti alur Tigris, 3 lapis); jumlah per tier (Low: lampu saja, tanpa asap/kabut); cahaya senja dari tema dunia 3 + bias bayangan global yang menghilangkan pita bayangan. Termasuk integrasi awal model Baghdad ke Streamer (`src/world/baghdad/`, skala diorama 0,0125, jalur kamera baru: sapuan kota, turun ke istana, menatap ke sungai), `useDisposableModel`, titik rumah dari Blender; seluruh e2e (8 rangkaian) lulus. Batas jujur: lampu hanya sprite berpijar, bukan PointLight (mahal); letak lampu/asap ilustratif; sebagian T3.11 (integrasi) sudah dikerjakan, uji performa tier belum — 5 jam
- [x] T3.9 Interlude astrolab Baghdad: model kerja 34.584 segitiga (mater berskala 0–360°, pelat bergaris untuk lintang 33,3° LU dengan lingkaran ketinggian/azimut/ekuator/titik balik hasil proyeksi stereografis, rete dengan ekliptika dan 12 penunjuk bintang nyata dari Hipparcos epos 1000 M, penunjuk, kursi dan cincin), GLB 32 KB; dialog `AstrolabeDialog` dimuat malas: seret untuk memutar, pegangan memutar rete dan penunjuk, putar otomatis (nonaktif bila reduced-motion), 5 anotasi bagian dengan penyorotan; tombol hanya di dunia Baghdad; `npm run e2e:astrolabe` lulus. Batas jujur: tanpa tulisan (sengaja, aturan adab), sisi belakang tidak dimodelkan, teks anotasi draf belum ditinjau ahli, lintang 33,3° belum diverifikasi sumber. Juga: smoke menunggu pose kamera konvergen (adegan Baghdad berat) — 8 jam
- [~] T3.10 Naskah dunia Baghdad (indeks 3): 6 perhentian draf (kota bundar 762, penerjemahan, al-Khwarizmi, astrolab dengan interlude, Banu Musa, 1258 secara netral), tiap body ≤60 kata, fakta dan rujukan dari VERIFICATION V-10/14/15/39/41 (rujukan baru R35); angka korban 1258 sengaja tidak disebut; Baitul Hikmah ditulis sebagai diperdebatkan. Tetap `[~]` sampai ditinjau sejarawan (D-04) — 4 jam **(reviu)**
- [x] T3.11 Integrasi dan uji performa Baghdad per tier: `npm run e2e:perf` menggulir seluruh dunia 3 selama 6 detik di tiap tier (ultra, high, medium, low), p95 frame < 50 ms, tetap di dunia 3, nol galat; hasil di RTX 5070 desktop: 60 fps (terkunci vsync, p95 16,7 ms) di keempat tier, label "rekonstruksi interpretatif" tampil di HUD. Batas jujur: GPU desktop kuat dan vsync menutupi selisih antar tier, jadi uji ini hanya membuktikan tidak ada hambatan besar dan tier berfungsi; angka perangkat seluler/iGPU belum diukur (butuh perangkat nyata) — 6 jam

**Selesai bila:** dunia 2 memenuhi anggaran segitiga dan memori, tampilan dekat tajam, naskah lolos reviu.

## Fase 4 — Dunia 3: Cordoba dan Granada

- [~] T4.1 Riset Mezquita (lima tahap 785–990), Madinat al-Zahra (936–sekitar 1010), Alhambra (1238; Pelataran Singa masa Muhammad V): ringkasan dan larangan di CONTENT.md §4 "Riset Mezquita…"; berasal dari pencarian web, belum dari karya akademik; tetap `[~]` sampai ditinjau ahli (D-04) — 5 jam **(reviu)**
- [x] T4.2 Modul pilar dan lengkung ganda Mezquita: `tools/blender/mezquita_bay.py` (satu pilar marmer dengan alas dan kepala, lengkung tapal kuda bawah dan lengkung setengah lingkaran atas ke arah +X dan +Y, 15 batu bata merah/batu putih bergantian, 1.280 segitiga, tinggi 5,84 m, jarak pilar 2,4 m yang bisa dikisi); tiga varian usang (baru, sedang, usang: warna lebih pudar dan geseran titik kecil), GLB 18–20 KB di `public/models/cordoba/`; diperiksa di Blender dan lewat `dev/model-test.html?grid=12x8&view=hall` (96 modul, 288 mesh). Batas jujur: dimensi ilustratif (tercatat di skrip), pilar tanpa ukiran kepala pilar, belum diinstansi di runtime (T4.11), varian usang masih ringan, belum tekstur (T4.7) — 10 jam
- [x] T4.3 Mihrab dan kubah mihrab: `tools/blender/mihrab.py` (dinding kiblat 5,4×7,2 m, bukaan tapal kuda dengan 25 batu bata/putih, alfiz tiga lapis, pita tesera emas tanpa tulisan, relief bintang delapan stuko, dua pasang kolom kecil, ceruk setengah-oktagon, kubah kerang beriga 13 iga); 9.659 segitiga, GLB sumber di `blender/export/mihrab_hi.glb` (tidak di-commit). Batas jujur: dimensi ilustratif, relief stuko baru tonjolan datar (belum arabesque, T4.7), kubah polos tanpa mosaik tesera, hanya sekitar 10 ribu segitiga (bukan jutaan), belum LOD/bake (T4.6) — 14 jam
- [x] T4.4 Pelataran Singa: `tools/blender/lion_court.py` (pelataran 18×11 m, galeri tiang ramping berkelompok di empat sisi dengan balok dan lengkung datar berlubang, dua paviliun dengan kanopi muqarnas enam tingkat, pancuran: kolam bulat, dua belas singa, mangkuk atas, empat saluran air); 49.484 segitiga, GLB sumber `blender/export/lion_court.glb` (tidak di-commit); dua belas singa dari rujukan, masa Muhammad V. Batas jujur: ukuran, jumlah tiang, singa (balok sederhana, bukan patung), muqarnas semua ilustratif; tanpa tekstur (T4.7), tanpa tulisan, bukan salinan Alhambra — 16 jam
- [x] T4.5 Taman dan irigasi: `tools/blender/garden.py` (petak 14×10 m bersilang jalan dan saluran, kolam persegi panjang, 12 pohon jeruk dengan buah, noria bergaris tengah 5,2 m dengan 16 timba, sungai kecil, talang ke taman); 13.604 segitiga, GLB sumber `blender/export/garden.glb` (tidak di-commit). Batas jujur: semua ukuran dan jumlah ilustratif, pohon bentuk sederhana, talang menembus tepi petak, belum tekstur (T4.7), belum LOD (T4.6) — 6 jam
- [x] T4.6 LOD, bake AO, dan KTX2 dunia 3: `tools/blender/lods_cordoba.py` memadatkan sisi panjang (maks 1,2 m) lalu membake AO Cycles ke warna titik (atribut sudut FLOAT_COLOR, diekspor sebagai COLOR_0, mengalikan warna dasar) dan mengekspor LOD0–LOD2 (desimasi 1,0 / 0,35 / 0,1): mihrab 11.524 / 3.900 / 757, pelataran 59.456 / 18.398 / 4.202, taman 15.736 / 5.482 / 1.274 segitiga; meshopt, 26–844 KB. Lima tekstur T4.7 dienkode ke KTX2 ETC1S (`tools/assets/encode-ktx2.mjs`, 48–209 KB) dan dipasang TRIPALANAR di runtime (`src/world/cordoba/triplanar.ts`, per nama bahan; stuko dan ubin) karena model belum ber-UV. Terverifikasi: warna titik bervariasi (0–255) di ketiga LOD tiap model, tangkapan layar menampilkan ubin KTX2 dan AO, 11 rangkaian e2e lulus. Batas jujur: BUKAN bake albedo/normal bertekstur seperti T3.6 (tidak ada UV), AO per titik kasar pada bidang besar dan tampak agak gelap, modul aula (bay) tidak dibake AO karena diinstansi, tekstur KTX2 baru dipasang pada sebagian bahan, arabesque dan tembaga belum dipakai pada model — 8 jam
- [x] T4.7 Tekstur Cordoba/Granada: `comfy/t47.mjs` (Z-Image Turbo, 1024 px, 2 seed tiap bahan: stuko 4701, batu bergaris 4702, ubin 4701, tembaga 4701 dipilih), `comfy/post47.mjs` (delighting dan seamless; plateau 0,8–0,9) menghasilkan JPEG 135–275 KB di `public/textures/cordoba/`; arabesque dibuat PROSEDURAL (SVG, bintang delapan emas di dasar biru, tepat berulang 4×4) agar tidak ada huruf palsu dari model gambar. Diperiksa dengan ubin 2×2: tidak ada huruf; arabesque bersih. Batas jujur: ubin keramik dan batu bergaris menunjukkan olesan di sambungan (batas seamless-blend untuk pola berstruktur, lihat prompts.md §9); tembaga tampak berpetak; belum peta normal/roughness, belum KTX2, belum dipasang ke model (UV baru di T4.6/T4.11) — 6 jam
- [x] T4.8 Atmosfer sore Cordoba (indeks dunia 4): `src/world/cordoba/` (`CordobaWorld`, `Atmosphere`, `geometry`) memasang diorama aula Mezquita (60 modul pilar-lengkung diinstansi, tiga varian usang), mihrab, Pelataran Singa, dan taman dengan LOD dari T4.6; matahari sore rendah (`sunPos` [12, 6.5, 5]) menjatuhkan bayangan lengkung panjang di tanah; berkas cahaya aditif (dua bidang bersilang tiap berkas, searah matahari) dengan debu melayang di dalamnya (Points, berkelip); air memakai bahan pantulan peta lingkungan dengan riak pada normal; jumlah per tier: ultra 8 berkas/520 debu, high 6/300, medium 3/120, low tidak ada (gerak berhenti bila reduced-motion). Diperiksa lewat tangkapan layar ultra dan high tanpa galat konsol. Batas jujur: pantulan air dari peta lingkungan, BUKAN pantulan bidang nyata; berkas dan debu ilustratif; model belum bertekstur (UV dan bake menunggu T4.6 lanjutan); susunan diorama bukan denah sejarah; jalur kamera, naskah, dan uji performa tier menyusul di T4.11 — 5 jam
- [x] T4.9 Interlude alat bedah az-Zahrawi: `tools/blender/surgical_set.py` (nampan kayu dan lima alat bernama: pisau bedah, penjepit, besi kauter, sonde, kait; 1.142 segitiga, GLB `public/models/cordoba/surgical_set.glb`); dialog `SurgicalDialog` + `SurgicalButton` dimuat malas, tombol hanya di dunia Cordoba, seret untuk memutar, pilih alat untuk anotasi dan alat terangkat berpijar; `npm run e2e:surgical` lulus (12 pemeriksaan, masuk e2e:all). Ibnu Firnas SENGAJA ditiadakan (V-42: satu sumber primer berabad kemudian, legenda); uji memastikan teks dialog tidak menyebutnya. Batas jujur: bentuk alat disederhanakan dan ilustratif (bukan salinan gambar naskah), tanpa tulisan, tidak berskala asli, deskripsi alat draf belum ditinjau ahli (D-04), at-Tasrif 30 jilid dan sekitar 200 alat dari V-17 — 8 jam
- [~] T4.10 Naskah dunia Cordoba (indeks 4): 7 perhentian draf (Mezquita 785/786, mihrab al-Hakam II, az-Zahrawi dengan interlude `surgical`, Ibnu Rusyd dan perdebatan convivencia, taman dan perdebatan tesis Watson, Alhambra dan Pelataran Singa masa Muhammad V, 1492 netral), tiap body ≤60 kata (31–37), label "rekonstruksi interpretatif"; rujukan baru R36 dan R37, baris verifikasi V-61 (convivencia, dari pencarian web) dan V-62 (tesis Watson; noria dan klaim ulasan Ibnu Rusyd atas Aristoteles BELUM diverifikasi); tanggal 2 Januari 1492 sengaja tidak disebut; `check:content` dan e2e stops/route lulus. Tetap `[~]` sampai ditinjau sejarawan Andalusia (D-04) — 4 jam **(reviu)**
- [x] T4.11 Integrasi dan uji performa Cordoba: jalur kamera dunia 4 baru (`cameraPaths.ts`, sembilan titik antara sehingga tiap dari tujuh perhentian jatuh tepat di satu titik: lorong aula, mihrab, tinjauan udara aula, Ibnu Rusyd, taman dengan noria, Pelataran Singa, mundur) diperiksa lewat tangkapan layar tiap perhentian; `perf.mjs` kini mengukur Baghdad DAN Cordoba pada empat tier: 60 fps terkunci vsync, p95 16,7–16,8 ms di kedelapan kombinasi (RTX 5070 desktop; lonjakan satu frame 50–67 ms saat memuat di ultra dan low), nol galat; semua 11 rangkaian e2e lulus. `smoke.mjs` diperbaiki: pose dianggap konvergen hanya bila dunia sudah yang diharapkan dan diam tiga pembacaan berturut-turut, dan pengukuran sumber daya menunggu jendela dunia terpasang (adegan Cordoba yang lebih berat membuat versi lama mengambil pembacaan saat macet). Batas jujur: GPU desktop kuat dan vsync menutupi selisih antar tier, angka bukan untuk seluler; naskah masih draf (T4.10); model belum bertekstur dan bake/KTX2 T4.6 belum selesai — 6 jam

## Fase 5 — Dunia 6: Istanbul

- [~] T5.1 Riset Hagia Sophia (532–537, runtuh 558, dibangun ulang 562, menjadi masjid 1453), Sulaymaniyah (Sinan, 1550–1557, dibuka 16 Agustus 1557), Sinan, dan kronologi 1453: ringkasan dan larangan di CONTENT.md §4 "Riset Hagia Sophia…", baris verifikasi V-63 sampai V-65 (V-64 menara dan peran Sinan: LEMAH); berasal dari pencarian web, belum dari karya akademik; diameter kubah Hagia Sophia tidak terkonfirmasi (dipakai ilustratif); tetap `[~]` sampai ditinjau ahli (D-04) — 4 jam **(reviu)**
- [x] T5.2 Hagia Sophia: `tools/blender/hagia_sophia.py` (empat pilar, pendentif berupa potongan bola sungguhan dari persegi ke lingkaran, kubah utama dengan cincin 40 jendela dan 40 iga, dua setengah-kubah dengan apsis, empat eksedra, timpanon berjendela, lorong dan galeri dengan tiang, penyangga luar, narteks, empat menara; cangkang kubah dua lapis sehingga permukaan dalam ada); 162.124 segitiga, GLB sumber `blender/export/hagia_src.glb` (tidak di-commit); dimensi (sisi pusat 31 m, tinggi puncak sekitar 62 m termasuk menara) ILUSTRATIF; jumlah 40 jendela dan 40 iga dari sumber. Diperiksa dengan render material dari tiga sisi dan dari atas. Batas jujur: interior hanya permukaan polos dan lantai (belum ada galeri, mosaik, atau pantulan cahaya; pantulan baru di T5.7/T5.10), tanpa mosaik figur dan tulisan, penyangga dan menara bentuk sederhana (urutan penambahan menara tidak pasti, V-64), belum UV/bake/LOD (T5.5) — 18 jam
- [x] T5.3 Sulaymaniyah dan kulliye: `tools/blender/sulaymaniyah.py` (ruang salat dengan kubah utama diameter 26,5 m dan puncak 53 m di atas pendentif bola, tambur 32 jendela, dua setengah-kubah di sumbu kiblat, empat kubah lorong, halaman berserambi 54×54 m dengan kubah kecil dan pancuran, empat menara dengan total sepuluh balkon 3+3+2+2, empat madrasah, rumah sakit, dapur umum, dua makam segi delapan); 208.412 segitiga, GLB sumber `blender/export/sulay_src.glb` (tidak di-commit). Ukuran kubah, empat menara, sepuluh balkon, dan jenis bangunan kulliye dari sumber (V-65); denah, letak, tinggi menara rendah, jumlah jendela, dan bentuk sel ILUSTRATIF. Diperiksa lewat render material dari sudut dan dari atas. Batas jujur: ruang salat kecil dibanding kulliye dan penyederhanaan besar (dinding dengan alur jendela, bukan lubang), interior polos, tanpa tulisan, tinggi menara 76 m dari satu infobox, belum UV/bake/LOD (T5.5) — 14 jam
- [x] T5.4 Lanskap Istanbul: `tools/blender/istanbul_land.py` (medan 1,7×1,5 km dengan selat Bosphorus berkelok dan Tanduk Emas ke barat, bidang air, 260 rumah kayu dua lantai berjorokan dan atap pelana yang menghadap air, 33 kapal: kayik, galai berdayung, kapal layar lateen); 68.394 segitiga, GLB sumber `blender/export/istanbul_land_src.glb` (tidak di-commit). Seluruh bentuk garis pantai, ukuran, letak, dan jumlah ILUSTRATIF (bukan peta Istanbul sungguhan). Diperiksa lewat render dari atas dan miring serta pandangan samping; rumah dan kapal tampak tersebar tetapi BELUM diperiksa dari dekat (dilakukan saat integrasi di peramban, T5.10). Batas jujur: rumah dan kapal sangat sederhana, tanpa tekstur, lambung kapal kasar, belum UV/bake/LOD (T5.5) — 8 jam
- [~] T5.5 Bake AO, LOD, KTX2 dunia 6: `tools/blender/lods_istanbul.py` memadatkan sisi panjang (maks 5 m, bangunan), membake AO Cycles ke warna titik (COLOR_0) dan mengekspor LOD0–LOD2 (1,0 / 0,35 / 0,1): Hagia Sophia 177.672 / 62.184 / 15.612, Sulaymaniyah 218.752 / 76.563 / 21.463, lanskap 68.394 / 23.933 / 6.393 segitiga; meshopt, di `public/models/istanbul/` (LOD0 0,8–2,6 MB, LOD2 146–304 KB); warna titik bervariasi (0–255) di semua LOD. BELUM: tekstur KTX2 (menunggu T5.6) dan pemasangannya; seperti T4.6 tanpa bake albedo/normal karena model tidak ber-UV; LOD0 relatif berat untuk unduhan (2,4–2,6 MB) — 8 jam
- [x] T5.6 Tekstur Istanbul: `comfy/t56.mjs` (Z-Image Turbo, 1024 px, 2 seed tiap bahan; dipilih timah 5602, marmer 5601, ubin 5601, kayu 5602), `comfy/post56.mjs` (delighting dan seamless) menghasilkan JPEG 52–238 KB di `public/textures/istanbul/` dan KTX2 ETC1S 87–209 KB (`tools/assets/encode-ktx2.mjs`). Ubin "Iznik" sengaja HANYA polos (kobalt, pirus, putih) tanpa pola bunga atau tulisan karena model gambar tidak bisa dipercaya untuk motif Iznik asli; diperiksa dengan ubin 2×2: tidak ada huruf. Batas jujur: kayu sangat gelap (hampir hitam), ubin dan timah menunjukkan olesan sambungan (batas seamless-blend untuk pola berstruktur, prompts.md §9), belum peta normal/roughness, belum dipasang ke model (T5.5/T5.10) — 5 jam
- [x] T5.7 Cahaya Istanbul: dunia 7 bergeser dari pagi berkabut (langit #aebbc8, matahari rendah hangat) ke senja ungu (#4b3560, matahari oranye rendah dari barat) mengikuti t lokal (`THEME_END`/`FOG_START` di `src/lib/worlds.ts`, dipakai `Experience.tsx`; kabut jarak menipis di senja). `src/world/istanbul/Atmosphere.tsx`: 1–3 lapisan kabut shader di atas air dan camar instancing V (40/24/10/0 per tier ultra/high/medium/low), reduced-motion membekukan gerak. Air memakai bahan bersama `src/world/water.ts` (diekstrak dari Cordoba). Dilihat di browser pada t 0,15–0,92; BELUM ada uji otomatis khusus (T5.10), camar berbentuk V sederhana bukan model — 5 jam
- [x] T5.8 Interlude Istanbul: `tools/blender/astrolabe.py` (astrolab 5.400 segitiga: mater, tepi bertanda derajat tanpa tulisan, lempeng lintang, rete, alidade; GLB meshopt 52 KB di `public/models/istanbul/astrolabe.glb`) dan peta Piri Reis 1513 sebagai bidang bertekstur (`public/textures/istanbul/piri-reis.jpg`, 1024 px, 366 KB; sumber Wikimedia Commons berstatus domain publik, kredit R38). `src/ui/PiriDialog.tsx` + `PiriButton.tsx` (dimuat malas, tombol hanya di dunia Istanbul, tab peta/astrolab, putar/geser/zoom), kunci i18n `piri.*`. Dicek di browser tanpa galat konsol. Batas jujur: peta asli memuat gambar kecil dan tulisan naskah sejarah (reproduksi dokumen, bukan buatan kami; diberi catatan di dialog), astrolab ilustratif dan rete disederhanakan; belum ada uji e2e (T5.10), belum dikaitkan ke perhentian naskah (T5.9) — 6 jam
- [~] T5.9 Naskah dunia Istanbul (`src/data/worlds.json`, id 7): 7 perhentian draf (1453, Hagia Sophia, menara dan perbaikan, Sulaymaniyah, peta dan astrolab [interlude `piri`], kota di tepi selat, penutup), label "rekonstruksi interpretatif", rujukan R20–R22 dan R38, V-63…V-66; `check:content` lulus. Tidak ada kaligrafi atau mosaik figur; ketidakpastian ditulis (diameter kubah, menara, tinggi 49 m). Menunggu reviu sejarawan arsitektur Bizantium/Utsmani dan kartografi (K5, D-04) — 3 jam
- [x] T5.10 Integrasi dan uji Istanbul: `IstanbulWorld` terpasang di Streamer (id 7), tema pagi-ke-senja, jalur kamera sembilan titik, interlude `piri`; `tools/e2e/istanbul.mjs` (12 cek: tombol hanya di dunia 7, rute, perhentian t=0,3 dan 0,6, langit pagi lebih terang dari senja ungu, dialog peta/astrolab, Escape, galat 0) masuk `all.mjs` dan `e2e:istanbul`. Seluruh rangkaian 12/12 lulus; perf.mjs kini mencakup Istanbul di empat tier (p95 < 50 ms, GPU desktop, catatan batas seperti T3.11). Pemeriksaan visual di browser pada beberapa t: kamera perhentian "kota" dinaikkan agar pesisir dan rumah tampak. Batas jujur: kapal tidak terlihat jelas dari jalur kamera (air gelap dan kabut) dan rumah/kapal belum diperiksa dari jarak dekat di browser (kamera mengikuti scroll, tidak bebas); uji tier perangkat seluler nyata belum — 6 jam

## Fase 6 — Dunia 0 dan 7

- [~] T6.1 Riset Makkah dan Madinah abad ke-7 (`docs/CONTENT.md`, bagian "Riset Makkah dan Madinah…"; V-67, V-68): lanskap lembah berbatu, koridor dagang dan perdebatan frekuensi kafilah, Ka'bah dibangun ulang sekitar 605/608, masjid awal Madinah 622 (~30×35 m, bata lumpur, batang dan daun kurma). Dari ringkasan web, belum dari karya akademik; BELUM terkonfirmasi: tinggi Ka'bah masa itu, nama bukit, jarak Makkah–Madinah, "70 hasta". Aturan tanpa sosok dan tanpa kaligrafi. Menunggu reviu sejarawan Islam awal/arkeolog Hijaz (K1, D-04) — 5 jam
- [x] T6.2 `tools/blender/makkah.py`: lembah 900×700 m prosedural (bukan data tinggi; punggung bukit sampai ±130 m, dasar rata), Ka'bah ilustratif 12×10×11 m (batu berselang lima pita kayu, pintu ditinggikan, batu hitam kecil, dasar rendah) di area tawaf berupa dua cincin batu, 130 rumah bata lumpur, 60 pohon kurma, jalur kafilah berupa alur tanah. 29.156 segitiga, 10 bahan, GLB sumber `blender/export/makkah_src.glb`; dilihat dari atas, miring, dan dekat. Tanpa berhala, kain bertulis, kaligrafi, manusia, atau hewan (kafilah hanya jalurnya). Batas jujur: tinggi dan proporsi Ka'bah ilustratif (T6.1 belum terkonfirmasi), warna bahan polos (tekstur T6.9), gunung tidak bernama, belum LOD dan belum dipasang — 12 jam
- [x] T6.3 `tools/blender/nabawi_early.py`: masjid awal Madinah ilustratif, pagar 30,5×35,6 m (ukuran dari T6.1), pondasi batu dan dinding bata lumpur 3,4 m dengan tiga pintu, serambi beratap daun dan tanah liat di atas tiga baris enam batang kurma, empat bilik gubuk di sisi timur, satu batang kurma penanda di halaman. 1.284 segitiga, 5 bahan, GLB sumber `blender/export/nabawi_src.glb`, dicek dari atas dan miring. Batas jujur: jumlah tiang, tinggi dinding, tiga pintu, dan bilik ILUSTRATIF (bukan data sumber); detail sangat sederhana (ukiran/ikatan tidak dimodelkan); belum bertekstur, LOD, atau dipasang — 6 jam
- [x] T6.4 Langit berbintang dan fajar dunia 0: `src/world/makkah/Starfield.tsx` menggambar 8.870 bintang katalog Hipparcos epos 600 M (`public/data/sky-600.bin`, V ≤ 6,5, gerak diri dan presesi dari T0.x) sebagai Points shader (ukuran menurut magnitudo, warna dari B−V), diputar ke cakrawala Makkah (lintang 21,4° N, waktu bintang ILUSTRATIF yang maju pelan seiring gulir), memudar saat fajar (`nightAt`, t 0,72–1,12), jumlah menurut tier (semua/6000/3000/1200). Tema langit malam ke fajar (`THEME_END[0]`, `THEME_RANGE`) di `Experience.tsx`. `MakkahWorld` (lembah, Ka'bah, masjid awal Madinah di landasan datar yang diperbesar 1,7× agar terbaca, bukan skala sebenarnya) terpasang di Streamer id 0 dengan jalur kamera sembilan titik; dilihat di browser t 0,15–0,95 tanpa galat. Batas jujur: katalog Hipparcos berlisensi CC BY-NC 3.0 IGO (V-54, syarat non-komersial dan atribusi ESA tetap berlaku); presesi/gerak diri linear (galat bisa menit busur); jam malam tidak historis; model masih polos tanpa LOD/tekstur (T6.9), uji khusus dunia 0 dan perhentian di T6.11 — 4 jam
- [~] T6.5 Naskah dunia 0 (`worlds.json` id 0): era 570–622 M, enam perhentian draf (lembah di jalur dagang, Tahun Gajah, al-Amin, Iqra, Hijrah, masjid pertama), hanya narasi dan lingkungan; tidak ada gambar sosok, tidak ada kaligrafi atau teks Arab (kata Iqra hanya transliterasi), label "rekonstruksi interpretatif"; ketidakpastian ditulis (tahun 568–571, ~610, 622/623, jarak Makkah–Madinah, "70 hasta"). `check:content` dan e2e stops dijalankan. Menunggu reviu sejarawan Islam awal (K1, D-04); penyebutan Nabi memakai ﷺ seperti stop sebelumnya — 3 jam
- [~] T6.6 Riset Nusantara (`docs/CONTENT.md` "Riset Nusantara"; V-69…V-71): Pasai (nisan 696 H/1297 M, caveat nisan pengganti), Demak (tarikh 1466 vs 1478/1479, soko guru jati, atap tiga tingkat, tiang diganti 1983), jong (prasasti Sembiran abad ke-11, UU Laut Melaka). Dari ringkasan web; BELUM terkonfirmasi: pinisi, naskah Jawi dan pegon, Kesultanan Aceh/Iskandar Muda; aturan hindari tulisan Jawi buatan dan motif batik sakral keliru. Menunggu reviu sejarawan Asia Tenggara dan arsitektur Jawa (K6, D-04) — 5 jam
- [x] T6.7 `tools/blender/demak.py`: Masjid Agung Demak ilustratif, atap tumpang tiga tanpa kubah (lapis sirap berpita), empat soko guru jati dan balok pengikat, 12 tiang pendamping, serambi terbuka timur beratap sendiri berenam tiang dua baris, panggung batu dua tingkat dan tangga, dinding utara/selatan dengan kisi belah ketupat (rincian ukiran jati hanya pola geometris), relung barat, puncak sederhana. 4.056 segitiga, 6 bahan, tinggi 22 m, lebar 42 m, GLB sumber `blender/export/demak_src.glb`; dilihat dari dua arah. Batas jujur: ukuran, kemiringan, jumlah tiang, dan kisi ILUSTRATIF (denah terukur tidak ada); tanpa naga/figur dan tanpa kaligrafi, ukiran halus tidak dimodelkan; interior (soko guru) belum diperiksa dari dalam; belum bertekstur/LOD/dipasang — 14 jam
- [x] T6.8 `tools/blender/nusantara_land.py`: pelabuhan ilustratif 1200×1200 m: pantai dengan muara sungai berkelok, bidang air, tiga dermaga kayu bertiang, lima gudang beratap, 150 rumah panggung beratap curam di tepi sungai/pantai, 8 jong bertiang tiga berlayar tanja berbilah dan 24 perahu kecil, 420 pohon (tajuk bulat dan kelapa) di perbukitan. 100.826 segitiga, 10 bahan, GLB sumber `blender/export/nusantara_src.glb`; dicek dari atas, miring, dan dekat (pelabuhan dan jong). Pinisi tidak dipakai (asal-usul belum terkonfirmasi, V-71). Batas jujur: garis pantai, letak, jumlah, dan bentuk lambung/layar ILUSTRATIF; tanpa manusia/hewan/tulisan; pohon sangat sederhana (bukan scatter instancing, satu mesh besar), belum bertekstur/LOD/dipasang — 10 jam
- [x] T6.9 LOD, AO, KTX2, tekstur dunia 0 dan Nusantara: `lods_istanbul.py` diparameterkan (`MODELS_P6`) dan menghasilkan LOD0–LOD2 dengan AO per titik: Makkah 29.156 / 9.663 / 2.165, masjid Madinah 3.656 / 1.278 / 333 (dipadatkan tepi 3 m), Demak 9.554 / 3.286 / 735, Nusantara 100.826 / 33.763 / 8.221 segitiga; meshopt di `public/models/makkah/` (Makkah, Nabawi) dan `public/models/nusantara/` (Demak, Nusantara; LOD0 0,1–1,5 MB). ComfyUI `comfy/t69.mjs` + `post69.mjs`: jati, sirap, kain indigo POLOS (tanpa motif, sengaja menghindari motif sakral batik) ke `public/textures/nusantara/`, tanah bata lumpur ke `public/textures/makkah/`; JPG dan KTX2 ETC1S 158–195 KB; kain dicek polos. Batas jujur: seperti T4.6/T5.5 tanpa bake albedo/normal (model tanpa UV, tekstur dipasang tripalanar saat integrasi T6.11); LOD1/2 Nusantara masih berat di tier rendah (pohon dan rumah ikut didesimasi); belum dipasang selain Makkah/Nabawi LOD tunggal — 10 jam
- [~] T6.10 Naskah dunia Nusantara (`worlds.json` id 9, era 1297–1500 M): lima perhentian draf (Islam lewat jalur laut, Samudra Pasai, Masjid Agung Demak, aksara dan naskah, Warisan untuk hari ini), label "rekonstruksi interpretatif", rujukan R23–R25 dan R30, V-69…V-71; tanpa tulisan Jawi/pegon buatan; ketidakpastian ditulis (tarikh Demak dan Pasai, nisan pengganti, asal Jawi/pegon BELUM terkonfirmasi). Penutup global "Warisan untuk hari ini" sudah ada di `IntroOutro` (`outro.*`), teks tidak diubah. Interlude naskah (tekstur) belum dibuat karena belum ada gambar naskah domain publik yang diperiksa. Menunggu reviu sejarawan Asia Tenggara dan filolog (K6, D-04) — 4 jam
- [ ] T6.11 Integrasi dan uji — 8 jam

**Selesai bila (MVP, M3):** dunia 0, 2, 3, 6, 7 dapat dilalui sebagai satu perjalanan terkurasi lima dunia; rilis beta.

## Fase 7 — Dunia 1, 4, 5

- [ ] T7.1 Dunia 1: Dome of the Rock dan Masjid Umayyah Damaskus (mosaik emas, kubah) — 30 jam
- [ ] T7.2 Dunia 4: Al-Azhar, al-Qarawiyyin (halaman dan perpustakaan), menara Mamluk, zellij — 34 jam
- [ ] T7.3 Dunia 5: Registan, observatorium Ulugh Beg (sextant raksasa), Gur-e-Amir — 34 jam
- [ ] T7.4 Interlude: kamera obscura Ibnu al-Haitham, jam gajah al-Jazari, kompas laut, naskah — 20 jam
- [ ] T7.5 Naskah dunia 1, 4, 5 — 8 jam **(reviu)**
- [ ] T7.6 Integrasi dan uji ketiga dunia — 12 jam

## Fase 8 — Suara, interaksi, mode Jelajah

- [ ] T8.1 Mixer audio: ambient per dunia, crossfade, kontrol bisu — 4 jam
- [ ] T8.2 Sumber audio CC0 atau buatan sendiri; log di `credits.md` — 6 jam
- [ ] T8.3 Mode Jelajah: orbit terbatas, hotspot, kartu detail — 8 jam
- [ ] T8.4 Kartu tokoh dan karya (tanpa potret) — 4 jam
- [ ] T8.5 Kartu bagikan dan tangkapan layar beratribusi — 3 jam
- [ ] T8.6 Penyesuaian portal dan kamera (polesan) — 8 jam

## Fase 9 — Aksesibilitas, performa, fallback

- [ ] T9.1 Mode gerak berkurang, peringatan sensitivitas gerak — 3 jam
- [ ] T9.2 Fallback statis (render Cycles per dunia sebagai gambar) dan error boundary — 5 jam
- [ ] T9.3 Konten semantik tersembunyi, wilayah live, fokus papan ketik, lewati ke konten — 4 jam
- [ ] T9.4 Audit kontras dan ukuran target — 2 jam
- [ ] T9.5 Optimasi: audit bundel, lazy chunk per dunia, preload cerdas, kompresi Brotli — 6 jam
- [ ] T9.6 Uji memori Safari iOS dan Android kelas menengah, sesuaikan tier Low — 6 jam
- [ ] T9.7 Lighthouse desktop dan seluler, perbaikan — 4 jam

## Fase 10 — Tinjauan konten dan rilis

- [ ] T10.1 Lengkapi tabel pemeriksaan fakta di `credits.md` (tiap tahun, nama, klaim) — 6 jam
- [ ] T10.2 Tinjauan oleh sejarawan atau ahli (K5); catat temuan dan perbaikan — 8 jam **(reviu)**
- [ ] T10.3 Audit adab visual: tidak ada sosok terlarang, tidak ada Arab hasil AI, audio sesuai aturan — 2 jam **(reviu)**
- [ ] T10.4 Uji e2e lengkap: delapan dunia, mode, deep link, fallback, dua peramban tambahan — 6 jam
- [ ] T10.5 Uji situs hidup (live smoke test) di GitHub Pages — 2 jam
- [ ] T10.6 README, kredit akhir, SEO, Open Graph, favicon — 3 jam
- [ ] T10.7 Rilis 1.0 dan tag versi — 1 jam

## Pelacakan

| Fase | Estimasi jam | Milestone |
|------|--------------|-----------|
| 0 | 12,5 | — |
| 1 | 28 | M0 |
| 2 | 30 | M1 |
| 3 | 81 | M2 (bagian) |
| 4 | 88 | M2 |
| 5 | 77 | M3 (bagian) |
| 6 | 81 | M3 |
| 7 | 138 | M4 |
| 8 | 33 | M4 |
| 9 | 30 | M5 |
| 10 | 28 | M5 |
| **Total** | **≈ 627** | |

Catatan: estimasi pemodelan realistik berpoligon tinggi sengaja besar. Mengurangi risiko: gunakan modul Geometry Nodes yang dipakai ulang, aset CC0 untuk vegetasi dan prop, dan rilis MVP lima dunia dahulu.

## Fase 11 — Penyesuaian scope v2 (lihat `SCOPE-V2.md`)

- [ ] T11.1 Selaraskan PRD, DESIGN, CONTENT, ARCHITECTURE, ASSET-PIPELINE, `worlds.json` dengan 12 dunia dan penomoran v2 — 4 jam
- [ ] T11.2 Perbarui rel garis waktu: 12 titik, tiga era (Awal, Klasik, Modern), tombol navigasi, mode ringkas — 4 jam
- [ ] T11.3 Perbarui anggaran aset (Ultra ≤ 500 MB), putuskan CDN (K6) — 2 jam **(blokir)**
- [ ] T11.4 Tambah rujukan R26–R34 dan baris pemeriksaan fakta baru di `credits.md` — 3 jam

## Fase 12 — Dunia 0 dan perluasan dunia 1–2

- [ ] T12.1 Riset Makkah abad ke-6: lanskap, pasar, jalur kafilah, Tahun Gajah (QS. Al-Fil) — 5 jam **(reviu)**
- [ ] T12.2 Blender: lembah Makkah, Ka'bah era sebelum wahyu (interpretatif), pasar, kafilah (unta, kain, timbangan) tanpa sosok — 16 jam
- [ ] T12.3 Blender: adegan siluet gajah jauh (Tahun Gajah) sebagai elemen lingkungan, bukan adegan perang — 6 jam
- [ ] T12.4 Naskah dunia 0: pembuka, Tahun Gajah, yatim dan perniagaan, al-Amin dan Hajar Aswad — 3 jam **(reviu)**
- [ ] T12.5 Perluas dunia 1: Piagam Madinah, Hudaibiyah, Fathu Makkah, Haji Wada, wafat; narasi tanpa adegan perang grafis — 4 jam **(reviu)**
- [ ] T12.6 Perluas dunia 2: Khulafaur Rasyidin, pembukuan mushaf, jalur peta ekspansi, narasi netral — 5 jam **(reviu)**
- [ ] T12.7 Integrasi dan uji performa dunia 0 — 6 jam

## Fase 13 — Dunia 8, 10, 11

- [ ] T13.1 Riset Isfahan dan Agra (Masjid Imam, Naqsh-e Jahan, Taj Mahal) — 4 jam **(reviu)**
- [ ] T13.2 Blender: Naqsh-e Jahan dan Masjid Imam (ubin haft-rangi, kubah ganda) — 18 jam
- [ ] T13.3 Blender: Taj Mahal, charbagh, kolam, pietra dura — 18 jam
- [ ] T13.4 Interlude: miniatur dan kertas Persia dan Mughal sebagai tekstur bidang — 6 jam
- [ ] T13.5 Naskah dunia 8 — 3 jam **(reviu)**
- [ ] T13.6 Riset era modern: percetakan, sekolah, haji, kemerdekaan, Istiqlal — 6 jam **(reviu)**
- [ ] T13.7 Blender dan arsip: mesin cetak, kapal uap, kereta, radio sebagai prop; Istiqlal dalam pembangunan (interpretatif dari arsip) — 16 jam
- [ ] T13.8 Naskah dunia 10 netral — 4 jam **(reviu)**
- [ ] T13.9 Riset dunia hari ini: dua Tanah Suci, masjid kontemporer, ilmuwan, data populasi (tahun jelas) — 5 jam **(reviu)**
- [ ] T13.10 Blender dan foto bidang berlisensi: masjid kontemporer, kota; Masjidil Haram dan Masjid Nabawi hanya tampak luar dan ruang — 20 jam
- [ ] T13.11 Naskah dunia 11 dan loop penutup ke dunia 0 — 4 jam **(reviu)**
- [ ] T13.12 Integrasi, mode ringkas, uji performa — 10 jam
- [ ] T13.13 Tinjauan konten tambahan (era modern dan Nabi ﷺ) oleh ahli — 6 jam **(reviu)**

### Pelacakan tambahan

| Fase | Jam | Milestone |
|------|-----|-----------|
| 11 | 13 | — |
| 12 | 45 | Beta 2 |
| 13 | 120 | 1.0 |
| **Total tambahan** | **≈ 178** | Total keseluruhan ≈ 805 jam |

## Tugas tambahan hasil verifikasi

- [x] T0.9 Putuskan font Al-Qur'an: Amiri Quran (OFL 1.1); KFGQPC tidak dipakai (DECISIONS D-01) — selesai. Sisa: uji render teks Tanzil dengan Amiri Quran (T0.12)
- [x] T0.10 Putuskan katalog bintang: Hipparcos ESA langsung, situs non-komersial (DECISIONS D-02) — selesai
- [x] T0.11 Teks Tanzil Uthmani v1.1 diunduh 2026-12-04 ke `data/tanzil/` (6236 ayat, hash dan aturan di README-nya); tampilan atribusi di UI dikerjakan di T0.14 — 1 jam
- [~] T0.12 Uji render Tanzil (96:1–5, 105:1–5) dengan Amiri Quran dan Scheherazade New: harakat, syiddah, tanwin, alif wasla, iqlab tampil tanpa glyph hilang (hasil di data/tanzil/README.md). Sisa: tanda waqf pada ayat lain dan perbandingan dengan Mushaf Madinah oleh peninjau (reviu) — 2 jam
- [x] T0.13 `tools/stars/build-sky.mjs` (`npm run build:sky`): Hipparcos V ≤ 6,5 (8.870 bintang), gerak diri + presesi ke epos 600 dan 2026, keluaran `public/data/sky-*.bin`; diverifikasi lewat dev/sky-test.html — 4 jam
- [x] T0.14 Footer "Situs non-komersial" dan panel Kredit (ESA Hipparcos CC BY-NC 3.0 IGO, Tanzil CC BY 3.0, font OFL) dengan tautan; dialog dapat ditutup dan dapat diakses keyboard — 0,5 jam
