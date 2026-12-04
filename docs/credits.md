# Credits dan Pemeriksaan Fakta

Dokumen hidup. Diisi seiring aset dan naskah dibuat. Setiap entri harus punya sumber dan lisensi sebelum masuk rilis.

## 1. Perangkat lunak

| Nama | Peran | Lisensi |
|------|-------|---------|
| Blender | Modeling, sculpt, bake, render | GPL |
| ComfyUI | Pembuatan tekstur dan latar | GPL-3.0 |
| Z-Image Turbo, Qwen 3 4B, VAE `ae` | Model generasi gambar | Periksa lisensi model di pemberi sumber sebelum rilis |
| React, React Three Fiber, drei, postprocessing | Aplikasi 3D | MIT |
| Three.js | Render | MIT |
| Lenis | Smooth scroll | MIT |
| zustand | State | MIT |
| gltf-transform | Optimasi GLB | MIT |
| Playwright | Uji e2e | Apache-2.0 |

## 2. Aset pihak ketiga (isi saat dipakai)

| Aset | Sumber (URL) | Lisensi | Dipakai di | Modifikasi |
|------|--------------|---------|-----------|------------|
| HDRI langit (daftar menyusul) | polyhaven.com | CC0 | Dunia 0–7 | Diperkecil ke 2K |
| Tekstur dasar (daftar menyusul) | ambientcg.com | CC0 | Medan, batu | Digabung, dibake |
| Vegetasi (kurma, zaitun, jeruk) | Poly Haven, Quaternius | CC0 | Dunia 0, 3, 7 | Diatur ulang |
| Katalog bintang | https://www.cosmos.esa.int/web/hipparcos/catalogues | CC BY-NC 3.0 IGO (ESA), atribusi wajib, hanya non-komersial | Dunia 0 | Subset V ≤ 6,5, gerak diri dan presesi dihitung ulang; lihat DECISIONS D-02 |
| Data tinggi medan | (SRTM atau sumber setara) | Domain publik | Dunia 0, 5 | Dipotong dan dihaluskan |
| Audio ambient | freesound.org (CC0 saja) atau rekaman sendiri | CC0 | Seluruh dunia | Dilooping |

Aturan: hanya CC0, domain publik, atau karya sendiri. Aset CC-BY dipakai hanya dengan atribusi di halaman kredit. Aset CC-BY-NC, CC-BY-SA, atau tanpa lisensi jelas tidak dipakai.

## 3. Font

| Font | Fungsi | Lisensi |
|------|--------|---------|
| Cormorant Garamond atau Fraunces | Judul | OFL |
| Inter atau Source Sans 3 | Isi | OFL |
| Amiri Quran | Teks Al-Qur'an | SIL OFL 1.1 (Khaled Hosny dan Sebastian Kosch); lihat DECISIONS D-01. KFGQPC Uthmanic Hafs **tidak dipakai** karena lisensi tidak jelas |
| Amiri | Arab dekoratif dan puisi | OFL |
| Noto Naskh Arabic | UI Arab | OFL |

## 4. Rujukan visual (hanya sebagai pelajaran, bukan salinan)

| Kode | Subjek | Tautan | Dipelajari |
|------|--------|--------|------------|
| V1 | Interior Mezquita Cordoba | (tambah) | Ritme lengkung, pencahayaan |
| V2 | Registan Samarkand | (tambah) | Simetri, palet ubin |
| V3 | Hagia Sophia | (tambah) | Skala kubah, cahaya jendela |
| V4 | Masjid Agung Demak | (tambah) | Proporsi atap tumpang, kayu |
| V5 | Dome of the Rock | (tambah) | Proporsi kubah, mosaik |

Foto dari Wikimedia Commons hanya dipakai sebagai rujukan modeling; lisensi dan atribusi dicatat bila sebagian dipakai sebagai tekstur langsung (hindari).

## 5. Daftar rujukan naskah

Kode dipakai oleh `CONTENT.md` dan `data/worlds.json`. Lengkapi dengan judul, penulis, tahun, penerbit atau URL, dan halaman.

| Kode | Sumber (rencana, lengkapi sebelum rilis) |
|------|-------------------------------------------|
| R1 | Karya sejarah Arab pra-Islam dan Makkah (misal tinjauan akademik; dipilih saat riset) |
| R2 | Karya sirah dan sejarah awal Islam bersumber akademik |
| R3 | Sumber tentang masjid Nabi di Madinah (rekonstruksi arkeologis dan literer) |
| R4 | Hugh Kennedy, *The Prophet and the Age of the Caliphates* |
| R5 | Jonathan Bloom dan Sheila Blair, *Islamic Arts* / *The Grove Encyclopedia of Islamic Art and Architecture* |
| R6 | Hugh Kennedy, *When Baghdad Ruled the Muslim World* |
| R7 | Dimitri Gutas, *Greek Thought, Arabic Culture* |
| R8 | Rujukan akademik tentang al-Khwarizmi (misal terjemahan dan studi Rosen atau Rashed) |
| R9 | Rujukan tentang astrolab (misal studi David King) |
| R10 | María Rosa Menocal, *The Ornament of the World* (baca kritis) dan sumber akademik pembanding |
| R11 | Studi arsitektur Mezquita Cordoba |
| R12 | Studi tentang az-Zahrawi dan *at-Tasrif* |
| R13 | Andrew Watson, *Agricultural Innovation in the Early Islamic World* |
| R14 | Studi Alhambra (Oleg Grabar, *The Alhambra*) |
| R15 | Sumber tentang al-Qarawiyyin dan Al-Azhar (UNESCO, studi akademik) |
| R16 | Studi Ibnu al-Haitham (Sabra, *The Optics of Ibn al-Haytham*) |
| R17 | Al-Jazari, studi dan terjemahan Donald Hill |
| R18 | Studi arsitektur Timurid dan Samarkand (Golombek dan Wilber, *The Timurid Architecture of Iran and Turan*) |
| R19 | Studi Ulugh Beg dan *Zij-i Sultani* |
| R20 | Sumber tentang Hagia Sophia dan penaklukan 1453 |
| R21 | Gülru Necipoğlu, *The Age of Sinan* |
| R22 | Studi peta Piri Reis dan kaligrafi Utsmani |
| R23 | M.C. Ricklefs, *A History of Modern Indonesia*; Azyumardi Azra, *Jaringan Ulama* |
| R24 | Studi arsitektur Masjid Agung Demak (Pijper, Graaf dan Pigeaud, atau studi lokal) |
| R25 | Studi naskah Jawi dan pegon (misal koleksi Perpustakaan Nasional RI) |
| Q1 | Tanzil.net (teks Uthmani) atau Quran.com API; rujukan: QS. Al-Alaq (96) ayat 1 |
| Q2 | Tanzil.net atau Quran.com: QS. Al-Fil (105) |
| R26 | Sheila Blair dan Jonathan Bloom, tentang arsitektur Safawi; studi Naqsh-e Jahan |
| R27 | Ebba Koch, *The Complete Taj Mahal* |
| R28 | Studi miniatur Mughal dan Persia |
| R29 | Studi sejarah percetakan Arab (Bulaq dan lainnya) |
| R30 | Studi sejarah haji dan jalur laut dari Nusantara (Eric Tagliacozzo, *The Longest Journey*) |
| R31 | Studi Masjid Istiqlal (arsip Kemenag RI, buku sejarah Istiqlal) |
| R32 | Sumber resmi pengelola dua masjid dan kajian arsitektur |
| R33 | Studi masjid kontemporer (Aga Khan Award for Architecture) |
| R34 | Sumber resmi Nobel Prize dan Fields Medal; Pew Research (populasi) |
| R35 | Banu Musa, *Kitab al-Hiyal* (Book of Ingenious Devices), terjemahan dan studi Donald R. Hill |
| R36 | "Convivencia and its Discontents: Interfaith Life in al-Andalus", *International Journal of Middle East Studies* (Cambridge University Press), dan karya pembanding (Fernández-Morera) |
| R37 | Michael Decker, "Plants and Progress: Rethinking the Islamic Agricultural Revolution" (2009), dan Paolo Squatriti (2014), kritik atas tesis Watson |
| R38 | Piri Reis, peta dunia 1513 (Perpustakaan Museum Istana Topkapi, H 1824), reproduksi domain publik: Wikimedia Commons, berkas "Piri reis world map 01.jpg" (diperiksa lewat API Commons: lisensi Public domain, tanpa batasan); diperkecil ke 1024 px |

Hasil pemeriksaan awal lewat web: lihat `VERIFICATION.md`. Tahun terbit dan ISBN dilengkapi saat riset (T0.8). Tidak ada nomor halaman yang dicatat bila belum diperiksa.

## 6. Tabel pemeriksaan fakta

Status: `belum` | `terverifikasi` | `diperdebatkan` (ditulis dengan kata hati-hati) | `dibuang`.

| ID | Klaim | Dunia | Rujukan | Status | Catatan |
|----|-------|-------|---------|--------|---------|
| FC-001 | Hijrah tahun 622 M menandai awal kalender Hijriah | 0 | R2 | terverifikasi (V-27) | Kalender ditetapkan masa Umar |
| FC-002 | Dome of the Rock 691/692 (prasasti AH 72) | 1 | R5 | terverifikasi dengan catatan (V-12) | |
| FC-003 | Masjid Umayyah Damaskus 705–715 | 1 | R5 | terverifikasi (V-37) | |
| FC-004 | Baghdad didirikan 762 oleh al-Mansur | 2 | R6 | terverifikasi (V-14) | |
| FC-005 | Baitul Hikmah sebagai lembaga formal | 2 | R7 | diperdebatkan | Tulis hati-hati |
| FC-006 | Al-Khwarizmi: *aljabar* dan *algoritma* | 2 | R8 | belum | |
| FC-007 | Mezquita dimulai 785/786 | 3 | R11 | belum | |
| FC-008 | Az-Zahrawi dan at-Tasrif | 3 | R12 | belum | Tahun hidup perkiraan |
| FC-009 | Al-Qarawiyyin didirikan 859 oleh Fatima al-Fihri | 4 | R15 | belum | "Tertua" diperdebatkan |
| FC-010 | Al-Azhar didirikan 970–972 | 4 | R15 | belum | |
| FC-011 | Ibnu al-Haitham, kamera obscura dan teori penglihatan | 4 | R16 | belum | |
| FC-012 | Madrasah Ulugh Beg selesai sekitar 1420 | 5 | R18 | belum | |
| FC-013 | Katalog bintang Ulugh Beg sekitar 1437 | 5 | R19 | belum | |
| FC-014 | Hagia Sophia menjadi masjid 1453 | 6 | R20 | belum | |
| FC-015 | Sulaymaniyah 1550–1557, Sinan | 6 | R21 | belum | |
| FC-016 | Samudra Pasai abad ke-13 | 7 | R23 | diperdebatkan | |
| FC-017 | Masjid Agung Demak: mulai sekitar 1466 (kronogram ukiran pintu), selesai sekitar 1479 (tradisi, tanda tanya) | 7 | R24 | diperdebatkan | Lihat VERIFICATION.md V-05 |
| FC-018 | Piri Reis, peta 1513 | 6 | R22 | belum | |

## 7. Pencatatan aset buatan sendiri

| Aset | Pembuat | Alat | Tanggal | Berkas sumber | Catatan |
|------|---------|------|---------|---------------|---------|
| Blok massa Kota Bundar Baghdad (`public/models/baghdad/mass_LOD0.glb`) | Claude (atas arahan pemilik proyek) | Blender 5.3 lewat skrip, glTF Transform | 2026-12-04 | `tools/blender/baghdad_mass.py` | Rekonstruksi interpretatif; hanya blok massa. Tinggi dinding, tebal, jarak antardinding, ukuran gerbang, masjid dan istana bersifat ilustratif; diameter 2000 m diperdebatkan |
| Modul rumah dan sebaran (`public/models/baghdad/houses_LOD0.glb`) | Claude (atas arahan pemilik proyek) | Blender 5.3 Geometry Nodes lewat skrip, glTF Transform | 2026-12-04 | `tools/blender/baghdad_houses.py` | Ilustratif sepenuhnya: tiga modul rumah bata beratap datar dengan mashrabiya, disebar acak tanpa jalan; sumber tidak memuat denah permukiman |
| Istana Kubah Hijau, bangunan hero (`public/models/baghdad/palace_LOD0..3.glb`, hasil bake T3.6) | Claude (atas arahan pemilik proyek) | Blender 5.3 lewat skrip, glTF Transform | 2026-12-04 | `tools/blender/baghdad_palace.py`; `tools/blender/bake_palace.py`; SRC 1,13 juta segitiga di `blender/src/baghdad_v002.blend` (lokal, tidak di git) | Rekonstruksi interpretatif; dasar sumber hanya istana di pusat dengan Kubah Hijau sekitar 48 m; iwan, pita lengkung, tambur, iga kubah ilustratif; tanpa kaligrafi dan tanpa patung makhluk |
| Sungai Tigris, perahu, jembatan perahu, dermaga (`public/models/baghdad/river_LOD0.glb`) | Claude (atas arahan pemilik proyek) | Blender 5.3 lewat skrip, glTF Transform | 2026-12-04 | `tools/blender/baghdad_river.py` | Ilustratif: sumber hanya menyebut kota di tepi Tigris; letak sungai di timur, lebar, lengkung alur, bentuk perahu, jembatan, dermaga tidak berdasar sumber |
| Tekstur bahan Baghdad: brick, plaster, wood, linen, parchment (`public/textures/baghdad/*.jpg`) | Dihasilkan model Z-Image Turbo lewat ComfyUI atas arahan pemilik proyek, dipasca-olah dengan skrip | ComfyUI, sharp | 2026-12-04 | `comfy/t37.mjs`, `comfy/post37.mjs`, prompt dan seed di `docs/prompts.md` §5 | Hanya bahan polos; diperiksa tanpa tulisan, wajah, atau sosok; lisensi model Z-Image Turbo perlu dicek sebelum rilis komersial (situs ini non-komersial) |
| Blok massa dan rumah Baghdad diperbarui (`mass_LOD0.glb` tanpa istana sementara; `src/data/baghdad-points.json`, titik rumah) | Claude | Blender 5.3 lewat skrip | 2026-12-04 | `tools/blender/baghdad_mass.py`, `baghdad_houses.py` | Titik rumah ilustratif dipakai web untuk lampu dan asap |
| Astrolab planisferis, model kerja (`public/models/baghdad/astrolabe.glb`) | Claude (atas arahan pemilik proyek) | Blender 5.3 lewat skrip, glTF Transform | 2026-12-04 | `tools/blender/astrolabe.py`, `tools/stars/astrolabe-stars.mjs`, `tools/blender/data/astrolabe-stars.json` | Interpretatif; proyeksi stereografis dihitung untuk lintang 33,3 derajat LU (perkiraan Baghdad); posisi 12 bintang dari Hipparcos (ESA 1997, CC BY-NC 3.0 IGO) diberi presesi ke epos 1000 M; tanpa tulisan apa pun; sisi belakang (alidade, skala) tidak dimodelkan |
| Modul pilar dan lengkung ganda Mezquita, tiga varian (`public/models/cordoba/bay_*.glb`) | Claude (atas arahan pemilik proyek) | Blender 5.3 lewat skrip, glTF Transform | 2026-12-04 | `tools/blender/mezquita_bay.py` | Interpretatif; dimensi ilustratif (jarak pilar 2,4 m, tinggi sekitar 5,8 m); tanpa tulisan |
| Audio ambient prosedural (tanpa berkas audio; disintesis di peramban oleh `src/audio/mixer.ts`) | Claude (atas arahan pemilik proyek) | Web Audio API (derau merah muda yang disaring, osilator sinus) | 2026-12-04 | `src/audio/mixer.ts` | Enam lapisan (angin, air, ombak, dengung ruang, kicau sintetis, kerlip bintang) berlevel per dunia dengan crossfade ±3 dtk. Karya sendiri, tanpa sampel pihak ketiga, tanpa musik, suara manusia, lantunan, atau azan (DECISIONS K3). Baris "Audio ambient" di §2 (freesound) TIDAK dipakai. Belum ada musik instrumental. Belum didengar dan dinilai manusia; keseimbangan bunyi hanya dicek lewat level numerik di uji e2e. |

## 8. Pengukuran kontras antarmuka (diisi saat implementasi)

| Pasangan warna | Rasio | Lulus AA | Lulus AAA |
|----------------|-------|----------|-----------|
| `--parchment` di atas `--glass` pada latar `--ink` | (ukur) | | |
| `--gold` di atas `--ink` | (ukur) | | |
| `--lapis` di atas `--parchment` | (ukur) | | |

## 9. Pernyataan

Rekonstruksi bangunan dalam proyek ini bersifat interpretatif dan dibuat dari rujukan yang disebutkan; bukan klaim kebenaran denah sampai detail terakhir. Kesalahan yang ditemukan mohon dilaporkan agar dapat diperbaiki.

## 10. Tambahan rujukan scope v2

Lihat `SCOPE-V2.md` §6 untuk R26–R34 dan Q2. Baris pemeriksaan fakta baru:

| ID | Klaim | Dunia v2 | Rujukan | Status |
|----|-------|----------|---------|--------|
| FC-019 | Kelahiran Nabi ﷺ sekitar 570 M, Tahun Gajah | 0 | R2, Q2 | diperdebatkan (tahun perkiraan) |
| FC-020 | Masjid Imam Isfahan: mulai 1611, kubah 1629, selesai sekitar 1630 | 8 | R26 | diperdebatkan (V-36) |
| FC-021 | Taj Mahal sekitar 1632–1653 (mausoleum 1648) | 8 | R27 | terverifikasi (V-25) |
| FC-022 | Percetakan Bulaq Kairo, 1820-an | 10 | R29 | belum |
| FC-023 | Istiqlal: peletakan batu pertama 1961, peresmian 1978, arsitek Friedrich Silaban | 10 | R31 | terverifikasi (tanggal) |
| FC-024 | Nobel Abdus Salam 1979, Ahmed Zewail 1999 | 11 | R34 | belum |
| FC-025 | Fields Medal Maryam Mirzakhani 2014 | 11 | R34 | belum |
| FC-026 | Populasi Muslim dunia sekitar 2,0 miliar, 25,6% (2020) | 11 | R34 | terverifikasi (Pew 2025) |
