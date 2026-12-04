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

| ID | Klaim | Dunia | Rujukan | Status (log verifikasi) | Catatan |
|----|-------|-------|---------|-------------------------|---------|
| FC-001 | Lembah di jalur dagang (Abad ke-6 M): Sebagian sejarawan menilai perdagangan Makkah lebih kecil daripada anggapan tradisional. | 0 | R1, R2 | diperdebatkan (V-51, V-67) | perhentian `intro`; naskah berstatus draf |
| FC-002 | Tahun Gajah (Sekitar 570 M): Tahun pastinya diperselisihkan: sekitar 568 sampai 570 atau 571 M. | 0 | R2, Q2 | diperdebatkan (V-01, V-32) | perhentian `elephant`; naskah berstatus draf |
| FC-003 | Al-Amin (Sebelum wahyu): Gelar al-Amin berarti yang tepercaya. | 0 | R2 | terverifikasi sebagian (umur dan tahun BELUM) (V-03) | perhentian `trust`; naskah berstatus draf |
| FC-004 | Iqra, bacalah (Sekitar 610 M): Kata pertama wahyu adalah Iqra (QS. Al-Alaq 96:1); tahun dan usia pada saat itu berupa perkiraan. | 1 | R2, Q1 | terverifikasi (tahun dan usia perkiraan) (V-33) | perhentian `iqra`; naskah berstatus draf |
| FC-005 | Hijrah ke Madinah (622 M): Kalender Hijriah ditetapkan pada masa Khalifah Umar, bukan pada 622 itu sendiri (V-27). | 1 | R2 | terverifikasi (tradisi) (V-27) | perhentian `hijrah`; naskah berstatus draf |
| FC-006 | Masjid pertama di Madinah (622 M): Sumber berbeda menyebut 622 atau 623 untuk pembangunan; ukuran "70 hasta" belum terkonfirmasi. | 1 | R2, R3 | terverifikasi dengan catatan (V-43, V-68) | perhentian `masjid`; naskah berstatus draf |
| FC-007 | Khulafaur Rasyidin: Abu Bakar 632–634, Umar 634–644, Utsman 644–656, Ali 656–661 | 2 | R2 | terverifikasi (V-35) | perhentian `khulafa`; naskah berstatus draf |
| FC-008 | Penyatuan mushaf masa Utsman, sekitar 650 (tradisi; waktu diperdebatkan) | 2 | R2 | diperdebatkan (V-28) | perhentian `mushaf`; naskah berstatus draf |
| FC-009 | Kubah Shakhrah di Yerusalem (691/692 M): Awal pembangunan 685/686 atau 688 menurut sumber berbeda; ukuran tidak dijadikan angka pasti. | 2 | R5 | diperdebatkan (awal pembangunan) (V-12, V-72) | perhentian `dome-rock`; naskah berstatus draf |
| FC-010 | Masjid Umayyah Damaskus (Sekitar 706–715 M): Selesai 711 atau 715 menurut sumber; menara yang berdiri kini lebih muda dari masa Umayyah. | 2 | R5 | diperdebatkan (tahun selesai) (V-13, V-37, V-73) | perhentian `umayyah-damaskus`; naskah berstatus draf |
| FC-011 | Kota bundar di tepi Tigris (762 M): Pembangunan dimulai pada 762 dan bagian intinya selesai sekitar 763; sisanya sekitar 766. | 3 | R6 | terverifikasi (V-14) | perhentian `kota-bundar`; naskah berstatus draf |
| FC-012 | Naskah yang berpindah bahasa (Abad ke-8–9 M): Gerakan penerjemahan diakui semua pihak, tetapi peran Baitul Hikmah sebagai lembaga formal masih diperdebatkan sejarawan. | 3 | R7 | diperdebatkan (V-10) | perhentian `penerjemahan`; naskah berstatus draf |
| FC-013 | Al-Khwarizmi (Sekitar 820 M): Tahun penulisan kitabnya umumnya disebut sekitar 820, dengan rentang usulan 813 sampai 833. | 3 | R8 | terverifikasi dengan catatan (V-15) | perhentian `khwarizmi`; naskah berstatus draf |
| FC-014 | Langit dan astrolab (Abad ke-9–10 M): Model di sini menghitung proyeksi untuk lintang sekitar 33,3° LU dan posisi bintang tahun 1000 M dari katalog Hipparcos. | 3 | R9 | belum diperiksa pakar ((model sendiri; data bintang V-54)) | perhentian `astrolab`; naskah berstatus draf |
| FC-015 | Perangkat cerdik Banu Musa (Sekitar 850 M): Kitab itu memuat sekitar seratus perangkat; salinan yang paling andal tersimpan di Istanbul (Topkapı). | 3 | R35 | terverifikasi (V-41) | perhentian `banu-musa`; naskah berstatus draf |
| FC-016 | Akhir sebagai ibu kota (1258 M): Jumlah korban sangat diperdebatkan sumber, sehingga tidak disebut di sini. | 3 | R6 | terverifikasi (korban tidak disebut) (V-39) | perhentian `penutup`; naskah berstatus draf |
| FC-017 | Hutan pilar Mezquita (785/786 M): Tahun mulai berkisar 784–786 menurut sumber; 785/786 paling umum. | 4 | R11 | terverifikasi dengan catatan (V-16) | perhentian `mezquita`; naskah berstatus draf |
| FC-018 | Mihrab al-Hakam II (Sekitar 961–976 M): Pekerjaan utama berlangsung sekitar 961–966, mihrabnya sekitar 971; sumber berbeda. | 4 | R11 | terverifikasi dengan catatan (tahun berbeda antar sumber) (V-16) | perhentian `mihrab`; naskah berstatus draf |
| FC-019 | At-Tasrif dan alat bedah (Sekitar 1000 M): Tahun lahirnya tidak diketahui pasti; ia lahir setelah 936. | 4 | R12 | terverifikasi dengan catatan (V-17) | perhentian `zahrawi`; naskah berstatus draf |
| FC-020 | Ibnu Rusyd dan kota yang beragam (1126–1198 M): Istilah "convivencia" sendiri diperdebatkan: sebagian sejarawan menilainya idealisasi. | 4 | R10, R36 | diperdebatkan (convivencia) (V-48, V-61) | perhentian `rusyd`; naskah berstatus draf |
| FC-021 | Taman dan air (Abad ke-10–15 M): Kritik menyebut banyak tanaman sudah dikenal sebelum Islam dan dampaknya dibesar-besarkan. | 4 | R13, R37 | diperdebatkan (V-62) | perhentian `taman`; naskah berstatus draf |
| FC-022 | Alhambra dan Pelataran Singa (1238–1391 M): Pelataran Singa bukan dari masa Muhammad I. | 4 | R14 | terverifikasi dengan catatan (V-40) | perhentian `alhambra`; naskah berstatus draf |
| FC-023 | Granada jatuh, 1492 (1492 M): Tahun 1492 didukung sumber; tanggal 2 Januari tidak terkonfirmasi, jadi tidak disebut. | 4 | R14 | terverifikasi (korban tidak disebut) (V-39) | perhentian `penutup`; naskah berstatus draf |
| FC-024 | Al-Azhar di Kairo (970–972 M): Tahun pengajaran berbeda antar sumber (sekitar 988/989). | 5 | R15 | terverifikasi dengan catatan (V-18, V-74) | perhentian `azhar`; naskah berstatus draf |
| FC-025 | Al-Qarawiyyin di Fez (859 M): Klaim "universitas tertua yang terus beroperasi" diperdebatkan antara al-Qarawiyyin dan al-Azhar. | 5 | R15 | diperdebatkan (V-11, V-75) | perhentian `qarawiyyin`; naskah berstatus draf |
| FC-026 | Ibnu al-Haitham dan ruang gelap (Abad ke-11 M): Tahun hidup (sekitar 965–1040) dan tempat ia bekerja belum diverifikasi di riset ini. | 5 | R16 | terverifikasi (tahun hidup BELUM) (V-19) | perhentian `haitham`; naskah berstatus draf |
| FC-027 | Madrasah Ulugh Beg di Registan (1417–1420 M): Sher-Dor 1619–1636 dan Tilya-Kori 1646–1660; sumber berbeda hingga satu tahun. | 6 | R18 | terverifikasi dengan catatan (V-21, V-77) | perhentian `registan`; naskah berstatus draf |
| FC-028 | Observatorium Ulugh Beg (1420-an M): Jari-jari sextant sekitar 40 m berasal dari satu sumber informal; bentuk bangunan tidak terawetkan. | 6 | R19 | diperdebatkan (ukuran LEMAH) (V-21, V-78) | perhentian `observatorium`; naskah berstatus draf |
| FC-029 | Gur-e-Amir (Awal abad ke-15 M): Tahun pembangunan (sekitar 1403–1404) dan bentuk kubah belum terkonfirmasi di riset ini. | 6 | R18 | BELUM terkonfirmasi (V-79) | perhentian `gur-emir`; naskah berstatus draf |
| FC-030 | 1453: ibu kota berganti (29 Mei 1453 M): Jumlah pembela kota berbeda antar sumber (sekitar 7.000–8.000), jadi tidak dijadikan angka pasti. | 7 | R20 | terverifikasi (V-45) | perhentian `1453`; naskah berstatus draf |
| FC-031 | Hagia Sophia (532–537 M; masjid sejak 1453): Diameter kubah sekitar 31 m sering dikutip tetapi belum terkonfirmasi di sumber kami; model memakainya sebagai angka ilustratif. | 7 | R20, R21 | terverifikasi dengan catatan (V-22, V-63) | perhentian `hagia`; naskah berstatus draf |
| FC-032 | Menara dan perbaikan (abad ke-16 M): Urutan dan pelaku penambahan menara berbeda antar sumber; ini bagian yang masih lemah (V-64). | 7 | R21 | LEMAH (V-64) | perhentian `menara`; naskah berstatus draf |
| FC-033 | Sulaymaniyah (1550–1557 M): Satu sumber menyebut tinggi kubah 49 m; dianggap menyimpang dari yang lain. | 7 | R21 | terverifikasi dengan catatan (V-23, V-65) | perhentian `sulaymaniyah`; naskah berstatus draf |
| FC-034 | Peta dan astrolab (1513 M): Peta yang ditampilkan adalah foto dokumen asli; astrolabnya model ilustratif tanpa tulisan. | 7 | R22, R38 | terverifikasi (V-24, V-66) | perhentian `peta`; naskah berstatus draf |
| FC-035 | Kota di tepi selat (abad ke-16–17 M): Skala lanskap dan jarak antar bangunan disederhanakan; Hagia Sophia dan Sulaymaniyah sebenarnya berjarak sekitar satu kilometer. | 7 | R20 | tafsir visual ((skala disederhanakan)) | perhentian `kota`; naskah berstatus draf |
| FC-036 | Dua kubah, satu kota (senja): Tafsir penutup ini bersifat naratif, bukan klaim sejarah tersendiri; ditinjau ahli sebelum rilis. | 7 | R20, R21 | terverifikasi (korban tidak disebut) (V-39) | perhentian `penutup`; naskah berstatus draf |
| FC-037 | Islam tiba lewat jalur laut (Abad ke-13–15 M): Kapal layar Jawa (jong) sudah dikenal sejak abad ke-11 (prasasti Sembiran) dan dipakai luas pada abad ke-15; rujukan abad ke-15 sebagian dari sumber sekunder (V-71). | 9 | R23, R30 | BELUM/LEMAH (V-71) | perhentian `jalur`; naskah berstatus draf |
| FC-038 | Samudra Pasai (1297 M): Satu kajian menyebut nisan itu mungkin pengganti makam yang lebih tua; tahun berdirinya 1267 belum dicek ke karya akademik (V-69). | 9 | R23 | diperdebatkan (V-06, V-69) | perhentian `pasai`; naskah berstatus draf |
| FC-039 | Masjid Agung Demak (Sekitar 1466–1479 M): Tahun pembangunan berbeda antar sumber (1466 atau sekitar 1478–1479); tiang aslinya diganti pada 1983 (V-70). | 9 | R24 | diperdebatkan (V-05, V-70) | perhentian `demak`; naskah berstatus draf |
| FC-040 | Aksara dan naskah (Abad ke-13–17 M): Asal-usul dan sebaran Jawi dan pegon belum terkonfirmasi di sumber yang kami baca (V-71); perlu reviu ahli filologi. | 9 | R25 | BELUM (V-71) | perhentian `naskah`; naskah berstatus draf |
| FC-041 | Warisan untuk hari ini (Hari ini): Tafsir penutup ini bersifat naratif, bukan klaim sejarah tunggal; perlu ditinjau ahli sebelum rilis. | 9 | R23, R30 | perlu reviu ahli ((tafsir penutup)) | perhentian `warisan`; naskah berstatus draf |
| FC-042 | Piagam Madinah: naskah kesepakatan antar kelompok di Madinah; waktu dan bentuk diperdebatkan | 1 | R2 | diperdebatkan (V-34) | perhentian `piagam`; naskah berstatus draf |
| FC-043 | Perjanjian Hudaibiyah, Maret 628; Badr 624 disebut sekilas | 1 | R2 | terverifikasi sebagian (V-04), isi rinci BELUM | perhentian `hudaibiyah`; naskah berstatus draf |
| FC-044 | Fathu Makkah 630 | 1 | R2 | terverifikasi (V-04) | perhentian `fathu`; naskah berstatus draf |
| FC-045 | Haji Wada dan wafat 632 M (11 H); isi khutbah tidak dimuat | 1 | R2 | terverifikasi sebagian (V-04), khutbah BELUM | perhentian `wada`; naskah berstatus draf |
| FC-046 | Kartu tokoh Al-Khwarizmi (aktif awal abad ke-9): Tahun penulisan kitabnya umumnya sekitar 820, dengan rentang usulan 813–833. | 3 | R8 | lihat V-15 | kartu `khwarizmi`; draf |
| FC-047 | Kartu tokoh Banu Musa (abad ke-9): Salinan yang paling andal tersimpan di Istanbul (Topkapı). | 3 | R35 | lihat V-41 | kartu `banu-musa`; draf |
| FC-048 | Kartu tokoh Al-Jazari (menulis 1206): Jam air di dunia ini hanya mekanisme abstrak; jam aslinya berbentuk gajah dengan sosok manusia dan tidak ditiru. | 3 | R17 | lihat V-20 | kartu `jazari`; draf |
| FC-049 | Kartu tokoh Az-Zahrawi (wafat sekitar 1013): Tahun lahirnya tidak diketahui pasti; ia lahir setelah 936. | 4 | R12 | lihat V-17 | kartu `zahrawi`; draf |
| FC-050 | Kartu karya At-Tasrif (sekitar 1000): Jumlah alat sekitar 200 menurut ringkasan sumber; belum dihitung dari naskah. | 4 | R12 | lihat V-17 | kartu `tasrif`; draf |
| FC-051 | Kartu tokoh Ibnu Rusyd (1126–1198): Istilah "convivencia" diperdebatkan: sebagian sejarawan menilainya idealisasi. | 4 | R10, R36 | lihat V-48 | kartu `rusyd`; draf |
| FC-052 | Kartu tokoh Fatima al-Fihri (abad ke-9 (menurut tradisi)): Peran pendirian bersifat tradisi; bukti pengajaran yang jelas tercatat jauh kemudian. | 5 | R15 | lihat V-11, V-75 | kartu `fihri`; draf |
| FC-053 | Kartu tokoh Ibnu al-Haitham (sekitar 965–1040 (belum diverifikasi)): Tahun hidup dan tempat ia bekerja belum diverifikasi di riset ini. | 5 | R16 | lihat V-19 | kartu `haitham`; draf |
| FC-054 | Kartu karya Kitab al-Manazir (awal abad ke-11): Tarikh tepat belum diverifikasi di riset ini. | 5 | R16 | lihat V-19 | kartu `manazir`; draf |
| FC-055 | Kartu tokoh Ulugh Beg (abad ke-15): Instrumen besarnya, sextant Fakhri, hanya menyisakan parit dan dua rel marmer. | 6 | R18, R19 | lihat V-21 | kartu `ulugh`; draf |
| FC-056 | Kartu karya Zij-i Sultani (abad ke-15): Rincian isi dan tahun penyelesaian belum diverifikasi di riset ini. | 6 | R19 | lihat V-21 | kartu `zij`; draf |
| FC-057 | Kartu tokoh Piri Reis (peta 1513): Peta yang ditampilkan adalah foto dokumen asli (domain publik). | 7 | R22, R38 | lihat V-24, V-66 | kartu `piri`; draf |
| FC-058 | Nabi lahir sekitar 570 M (Tahun Gajah), menikah dengan Khadijah sekitar 595 | 0 | R1, R2 | diperdebatkan (V-01, V-02) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-059 | Peristiwa Hajar Aswad dan gelar al-Amin; Ka'bah dibangun ulang Quraisy sekitar 605/608 | 0 | R2 | terverifikasi sebagian (V-03, V-68) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-060 | Perdagangan Quraisy: koridor Yaman–Syam, ilaf, kafilah | 0 | R1 | diperdebatkan (V-51, V-67) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-061 | Safawi 1501–1736; Mughal 1526–1857 | 8 | R26, R27 | terverifikasi dengan catatan (V-38) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-062 | Masjid Imam Isfahan dan Naqsh-e Jahan | 8 | R26 | diperdebatkan (V-26, V-36) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-063 | Taj Mahal (Shah Jahan) | 8 | R27 | terverifikasi dengan catatan (V-25) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-064 | Fatehpur Sikri (Akbar) | 8 | R27 | terverifikasi (V-46) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-065 | Jama Masjid Delhi (Shah Jahan) | 8 | R27 | BELUM (V-47) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-066 | Percetakan Bulaq | 10 | R29 | terverifikasi (V-29) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-067 | NU 1926, Muhammadiyah 1912, Resolusi Jihad 22 Oktober 1945 | 10 | R30 | terverifikasi (V-44) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-068 | Masjid Istiqlal: sayembara 1955, batu pertama 1961, peresmian 1978 | 10 | R31 | terverifikasi (V-08) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-069 | Perluasan Masjidil Haram; perluasan modern Masjid Nabawi | 11 | R32 | terverifikasi dengan catatan (V-49), BELUM (V-50) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-070 | Nobel Salam 1979, Zewail 1999; Fields Medal Mirzakhani 2014 | 11 | R34 | terverifikasi (V-30) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-071 | Populasi Muslim dunia | 11 | R34 | KOREKSI, tahun sumber wajib (V-09) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |
| FC-072 | Aga Khan Award for Architecture | 11 | R33 | terverifikasi (V-55) | rencana: dunia belum punya perhentian; naskah di SCOPE-V2.md |

Tabel dihasilkan dari `src/data/worlds.json` dan `src/data/figures.json` (satu baris per perhentian dan kartu) dan dipetakan ke `docs/VERIFICATION.md`. Status "terverifikasi" berarti beberapa sumber umum sepakat (bukan verifikasi akademik, lihat VERIFICATION.md). Baris FC-001…FC-018 lama digantikan. FC-052 dan seterusnya adalah klaim rencana untuk dunia 0, 1, 2, 8, 10, 11 yang belum punya perhentian lengkap; dicatat agar verifikasi tidak tertinggal saat naskah ditulis (rujukan R26–R34 sudah terdaftar di §5).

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
| Backsound instrumental per dunia (`public/audio/*.mp3`, dimainkan `src/audio/music.ts`) | Dihasilkan dengan ACE-Step 1.5 turbo (`comfy/music.mjs` di ComfyUI) atas arahan pemilik proyek | Model ACE-Step 1.5 (lisensi MIT pada repositori asal, Apache-2.0 pada paket berkas Comfy-Org); prompt instrumental tanpa vokal; hasil dengar manual wajib sebelum rilis (tidak ada vokal, tidak menyerupai bacaan Al-Qur'an atau azan) | Dibuat 2026-12-04; trek tidak diklaim sebagai musik historis |

## 8. Pengukuran kontras antarmuka (diisi saat implementasi)

| Pasangan warna | Rasio | Lulus AA | Lulus AAA |
|----------------|-------|----------|-----------|
| `--parchment` di atas `--ink` | 15.81:1 | ya | ya |
| `--parchment` di atas kaca `--glass` pada langit terang (#ffe9c0) | 9.46:1 | ya | ya |
| `--parchment` di atas kaca `--glass` pada putih (terburuk) | 8.86:1 | ya | ya |
| `--gold` di atas `--ink` | 8.36:1 | ya | ya |
| `--gold` di atas kaca pada langit terang | 5.00:1 | ya | tidak |
| `--gold-dim` di atas `--ink` (teks kecil) | 8.19:1 | ya | ya |
| `--gold-dim` di atas kaca pada langit terang (teks kecil) | 4.90:1 | ya | tidak |
| `--ink` di atas `--gold` (tombol disorot) | 8.36:1 | ya | ya |
| `--lapis` di atas `--parchment` | 9.27:1 | ya | ya |
| `--gold` di atas `--ink` (garis kontrol, 3:1) | 8.36:1 | ya | ya |
| `--gold-dim` di atas `--ink` (garis tepi, 3:1) | 8.19:1 | ya | ya |

Diukur dengan `tools/contrast.mjs` (WCAG 2.x; `npm run audit:contrast`, dijalankan di uji a11y). `--gold-dim` dinaikkan dari #8a7140 ke #bda56c karena rasio lama 4,22:1 di atas `--ink` dan 2,52:1 di atas kaca pada langit terang (gagal AA); kaca (alpha 0,8) dihitung di atas langit terang terburuk yang dipakai (#ffe9c0) dan putih. Teks di atas adegan 3D berubah-ubah; nilai ini hanya untuk panel kaca.

## 9. Pernyataan

Rekonstruksi bangunan dalam proyek ini bersifat interpretatif dan dibuat dari rujukan yang disebutkan; bukan klaim kebenaran denah sampai detail terakhir. Kesalahan yang ditemukan mohon dilaporkan agar dapat diperbaiki.

## 10. Tambahan rujukan scope v2

Lihat `SCOPE-V2.md` §6 untuk R26–R34 dan Q2. Baris pemeriksaan fakta baru:

| ID | Klaim | Dunia v2 | Rujukan | Status |
|----|-------|----------|---------|--------|
| FC-073 | Kelahiran Nabi ﷺ sekitar 570 M, Tahun Gajah | 0 | R2, Q2 | diperdebatkan (tahun perkiraan) |
| FC-074 | Masjid Imam Isfahan: mulai 1611, kubah 1629, selesai sekitar 1630 | 8 | R26 | diperdebatkan (V-36) |
| FC-075 | Taj Mahal sekitar 1632–1653 (mausoleum 1648) | 8 | R27 | terverifikasi (V-25) |
| FC-076 | Percetakan Bulaq Kairo, 1820-an | 10 | R29 | belum |
| FC-077 | Istiqlal: peletakan batu pertama 1961, peresmian 1978, arsitek Friedrich Silaban | 10 | R31 | terverifikasi (tanggal) |
| FC-078 | Nobel Abdus Salam 1979, Ahmed Zewail 1999 | 11 | R34 | belum |
| FC-079 | Fields Medal Maryam Mirzakhani 2014 | 11 | R34 | belum |
| FC-080 | Populasi Muslim dunia sekitar 2,0 miliar, 25,6% (2020) | 11 | R34 | terverifikasi (Pew 2025) |
