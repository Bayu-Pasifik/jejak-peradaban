# Jejak Peradaban — Content

> **Penomoran dunia (v2, berlaku).** Judul bagian di bawah sudah disesuaikan ke penomoran v2; dokumen ini awalnya ditulis saat cakupan masih delapan dunia (v1). Sekarang ada dua belas dunia bernomor 0–11 (`SCOPE-V2.md` §2, id yang sama di `src/data/worlds.json`; rute `#/dunia/N` berbasis 1, jadi dunia v2 nomor 3 = `#/dunia/4`). Pemetaan: v1 0 → v2 0 dan 1; v1 1 → 2; v1 2 → 3; v1 3 → 4; v1 4 → 5; v1 5 → 6; v1 6 → 7; v1 7 → 9; baru: 8 Isfahan dan Agra, 10 Pembaharuan dan Kemerdekaan, 11 Dunia Hari Ini. Bila teks di bawah menyebut "dunia 0–7" atau nomor lama, baca lewat pemetaan ini.

Naskah, garis waktu, aturan adab, dan standar akurasi. Semua isi di sini berstatus **draf yang harus diverifikasi** terhadap rujukan sebelum rilis (lihat §8 dan `credits.md`). Tanggal dan angka bertanda "±" atau "sekitar" memang diperselisihkan atau tidak pasti dan harus ditulis demikian di antarmuka.

## 1. Nada dan sudut pandang

- Narasi sejarah-budaya dan sains, bukan dakwah dan bukan polemik mazhab.
- Hangat, jernih, tenang. Kalimat pendek. Hindari superlatif kosong ("terbesar sepanjang masa") tanpa sumber.
- Seimbang: akui capaian dan juga konflik, kejatuhan, dan keterbatasan. Hindari romantisasi "zaman keemasan" tanpa konteks, dan hindari reduksi sebagai "hanya penerus Yunani". Ilmuwan Muslim menerjemahkan, mengkritik, dan menciptakan.
- Inklusif: peradaban Islam melibatkan Muslim dan non-Muslim (Kristen, Yahudi, Sabian) sebagai penerjemah, dokter, dan pegawai; sebutkan secara akurat ketika relevan.
- Gunakan "diperkirakan" dan "menurut" untuk hal yang diperdebatkan.
- Tiap panel maksimal 60 kata isi, satu fakta kunci, satu rujukan.

## 2. Aturan adab dan sensitivitas (wajib)

1. **Tidak ada gambar sosok Nabi Muhammad ﷺ**, para nabi, malaikat, para sahabat, dan keluarga Nabi. Termasuk sebagai siluet, bayangan, wajah tertutup, atau cahaya berbentuk manusia. Dunia 0 menampilkan lingkungan dan benda saja.
2. Disebut-sebut nama mulia dengan ucapan penghormatan yang sesuai pada teks (misal ﷺ setelah nama Nabi Muhammad), konsisten.
3. **Teks Al-Qur'an**: hanya dari Tanzil.net atau Quran.com (teks Uthmani), dengan rujukan surah dan ayat; tidak dipotong sehingga mengubah makna; tidak dijadikan hiasan acak. Dirender dengan font Amiri Quran. Tidak boleh dihasilkan atau diubah oleh AI. Tidak dipasang di lantai atau tempat yang tidak pantas dalam adegan.
4. **Tidak memutar lantunan Al-Qur'an atau azan sebagai musik latar atau efek**. Bila ditampilkan untuk konten edukasi, harus lewat kontrol pengguna, rekaman bersumber jelas, dan tinjauan.
5. **Tidak ada alkohol, musik pop, atau gambar yang menyinggung** dalam adegan; kehidupan istana dan pasar digambarkan wajar tanpa sensasi.
6. **Rekonstruksi diberi label**: setiap bangunan yang tidak lagi ada atau diubah (Kota Bundar Baghdad, Baitul Hikmah, Madinat al-Zahra, Masjid Nabawi awal, Ka'bah era awal) wajib berlabel "rekonstruksi interpretatif" dengan penjelasan dasar rekonstruksi.
7. Ka'bah dan Masjidil Haram: digambarkan hormat, tanpa kerumunan ritual yang dibuat-buat, tanpa orang tawaf berwajah. Bila kerumunan ditampilkan sama sekali, sebagai titik jauh tak berwajah; dipertimbangkan ditiadakan.
8. Tokoh sejarah (Al-Khwarizmi, Ibnu al-Haitham, Fatima al-Fihri, Ulugh Beg, Sinan, dan lain-lain) ditampilkan melalui karya, benda, dan tulisan, bukan potret rekaan. Bila potret historis ada dan berlisensi, dipakai sebagai gambar dokumen dengan atribusi.
9. Tidak menyentuh isu politik kontemporer, sektarian, atau penafsiran teologis kontroversial.
10. Peninjauan oleh orang yang berkompeten (sejarawan Islam dan ahli agama) sebelum rilis (T10.2 dan T10.3).

## 3. Garis waktu inti (verifikasi sebelum rilis)

| Tahun (M) | Peristiwa | Dunia | Catatan |
|-----------|-----------|-------|---------|
| 610 | Wahyu pertama di Gua Hira | 0 | Pendekatan; dinarasikan tanpa sosok |
| 622 | Hijrah ke Madinah (awal kalender Hijriah, 1 H) | 0 | Kalender ditetapkan belakangan, masa Umar |
| 632 | Wafat Nabi ﷺ | 0 | Narasi singkat dan hormat |
| 661–750 | Kekhalifahan Umayyah, Damaskus | 1 | |
| 691–692 | Dome of the Rock, Yerusalem | 1 | Dibangun masa Abdul Malik bin Marwan |
| sekitar 706–715 | Masjid Umayyah Damaskus | 1 | Masa al-Walid I |
| 750 | Abbasiyah berkuasa | 2 | |
| 762 | Pendirian Baghdad oleh al-Mansur | 2 | Kota Bundar |
| sekitar 813–833 | Masa al-Ma'mun, pusat penerjemahan dan Baitul Hikmah | 2 | Peran dan bentuk Baitul Hikmah diperdebatkan; tulis hati-hati |
| sekitar 820–an | Al-Khwarizmi, al-Kitab al-Mukhtasar fi Hisab al-Jabr wa'l-Muqabala | 2 | Dasar kata "aljabar"; algoritma dari namanya |
| 756 | Abdurrahman I mendirikan emirat di Cordoba | 3 | |
| 785/786 | Mulai pembangunan Mezquita Cordoba | 3 | |
| 857–859 | Masjid al-Qarawiyyin, Fez; tradisi (Rawd al-Qirtas) menyebut Fatima al-Fihri sebagai pendiri | 4 | Peran Fatima dan "universitas" pada masa itu diperdebatkan; UNESCO dan Guinness menyebutnya institusi pendidikan tertinggi tertua yang beroperasi terus |
| 936 | Mulai Madinat al-Zahra | 3 | |
| sekitar 936–1013 | Az-Zahrawi, at-Tasrif, ensiklopedi bedah | 3 | Tahun lahir dan wafat perkiraan |
| 970–972 | Masjid Al-Azhar, Kairo (Fatimiyah) | 4 | Menjadi lembaga pendidikan kemudian |
| sekitar 1011–1021 | Ibnu al-Haitham, Kitab al-Manazir (Optik) | 4 | Disusun di Kairo; tahun perkiraan |
| 1025 | Ibnu Sina, al-Qanun fi at-Tibb | 4 atau 2 | Penyebutan perkiraan |
| 1206 | Al-Jazari, Kitab fi Ma'rifat al-Hiyal al-Handasiyya (mesin cerdik) | 4 | |
| 1258 | Mongol menjarah Baghdad | 2 | Tidak disensor, ditulis berimbang |
| abad ke-13–14 | Pembangunan utama Alhambra, Granada (Nasriyah) | 3 | |
| 1492 | Jatuhnya Granada | 3 | Penutup dunia 3, ditulis hormat |
| 1417–1420 | Madrasah Ulugh Beg, Registan, Samarkand | 5 | |
| 1420–1429 | Observatorium Ulugh Beg (awal 1420 atau 1424–1429, selesai sekitar 1428; diperdebatkan); Zij-i Sultani terbit 1437 (994 bintang) | 5 | Tahun pembangunan berbeda antar sumber |
| 1453 | Konstantinopel jatuh, Hagia Sophia menjadi masjid | 6 | Tulis konteks netral |
| 1550–1557 | Masjid Sulaymaniyah, arsitek Mimar Sinan | 6 | |
| abad ke-13 | Kerajaan Samudra Pasai | 7 | Bukti awal Islam di Nusantara; tahun diperdebatkan |
| akhir abad 15 | Kesultanan Demak (pendirian sekitar 1481 menurut kronogram), Masjid Agung Demak (mulai sekitar 1466, selesai sekitar 1479; keduanya tradisi) | 7 | Pembangun: Wali Songo dan Raden Patah; Sunan Kalijaga paling sering disebut |
| 1607–1636 | Iskandar Muda, Aceh; Masjid Raya Baiturrahman awal (1612) | 7 | Bangunan sekarang dibangun Belanda mulai 1879; bangunan abad ke-17 hanya bisa direkonstruksi dan harus berlabel |

## 4. Naskah per dunia (draf)

Format: label era, judul, isi (≤ 60 kata), fakta kunci, rujukan (kode di `credits.md` §5).

### Dunia 0 dan 1 — Makkah dan Madinah, abad ke-7
- **Pembuka.** "Di lembah berbatu ini, jalur kafilah menghubungkan Yaman dan Syam. Kota kecil menjadi titik pertemuan pedagang, penyair, dan gagasan." Fakta: Makkah berada di jalur dagang antara Yaman dan Syam. Rujukan: [R1], [R2].
- **Perhentian 1: Wahyu.** "Pada awal abad ke-7, wahyu pertama turun: Iqra, bacalah." Teks Arab Al-Alaq (96):1 dari Tanzil, berlabel surah dan ayat. Fakta: kata pertama wahyu adalah perintah membaca. Rujukan: [Q1].
- **Perhentian 2: Hijrah, 622.** "Perjalanan ke Yatsrib mengubah kota itu menjadi Madinah. Tahun hijrah menjadi awal kalender Hijriah." Fakta: kalender Hijriah ditetapkan pada masa Khalifah Umar. Rujukan: [R2].
- **Perhentian 3: Masjid pertama.** "Masjid awal di Madinah berdinding tanah liat dan beratap pelepah, tempat ibadah, musyawarah, dan belajar." Label interpretatif. Rujukan: [R2], [R3].
- **Momen emas.** Kamera naik ke langit berbintang; fajar menyala. Teks kecil: "Ilmu falak berkembang dari kebutuhan menentukan waktu dan arah."

#### Riset Makkah dan Madinah abad ke-7 (T6.1, belum ditinjau ahli)

Ringkasan dari pencarian web (Wikipedia Timeline of Mecca, Smarthistory, Britannica, Archnet, Madain Project, artikel P. Crone tentang perdagangan kulit Quraisy, bahan ajar Lumen); belum dibaca dari karya akademik aslinya. Angka dipakai sebagai "sekitar".

Lanskap dan perdagangan:
- Makkah berada di lembah berbatu yang dikelilingi bukit terjal; tanah miskin, pertanian terbatas pada kebun kecil dan kurma. Letaknya di koridor perdagangan Yaman–Syam; Quraisy mengatur pakta pengamanan (ilaf) dengan suku di jalur kafilah. Status tanah suci (larangan berperang) membantu Makkah menjadi pusat dagang dan ziarah.
- Gambaran "kafilah besar sepanjang tahun" diperdebatkan: satu sumber menyebut hanya satu kafilah besar ke Syam dan satu ke Yaman per tahun, ditambah banyak kafilah kecil. Patricia Crone menolak pandangan lama bahwa rempah menjadi inti dagang Quraisy (kulit dan barang lain lebih mungkin). Waktu perjalanan musim dingin dan panas (Quraisy 106) dan rutenya tidak pasti.
- TIDAK terkonfirmasi di pencarian ini: nama dan bentuk bukit tertentu (Abu Qubays, Jabal Nur) dan jarak Makkah–Madinah (sekitar 450 km sering dikutip). Model memakai bentuk lembah ILUSTRATIF tanpa menamai bukit.

Ka'bah:
- Dibangun ulang Quraisy sekitar 605 (sumber lain 608) setelah banjir merusaknya; susunan batu berselang kayu; pintu ditinggikan dari tanah; ruang dalam dibagi dua. Tinggi bangunan pada masa itu TIDAK terkonfirmasi. Dibakar 683 dan dibangun ulang 692 oleh Abdul Malik (bentuk Quraisy). Ka'bah di model berlabel interpretatif, tanpa berhala, tanpa kain bertulis dan tanpa kaligrafi.

Masjid awal di Madinah:
- Dibangun 622 (satu sumber 623) setelah hijrah; sekitar 30 × 35 m (30,5 × 35,62 m menurut satu sumber); dinding bata lumpur di atas pondasi batu; atap daun kurma dan tanah liat di atas batang kurma. Ukuran "70 hasta" tidak terkonfirmasi. Perluasan Umar (17 H) dan pembangunan ulang al-Walid I (706) menghapus bangunan asal.

Hal yang harus dicegah:
- Tanpa sosok manusia (Nabi, sahabat, atau siapa pun), tanpa tulisan atau kaligrafi buatan; ayat hanya sebagai teks yang disalin dari Tanzil.
- Jangan menyatakan jumlah atau frekuensi kafilah sebagai fakta pasti; jangan menyebut berhala secara visual.
- Jangan menjadikan tahun lahir (570) satu-satunya fakta (lihat V-01, DEBAT).

Kebutuhan reviu (K1): sejarawan Islam awal dan arkeolog Hijaz: lanskap, rute dagang, bentuk Ka'bah dan masjid awal.

### Dunia 2 — Damaskus dan Yerusalem, abad ke-7–8
- **Pembuka.** "Ibu kota berpindah ke Damaskus. Bahasa Arab menjadi bahasa administrasi, koin disatukan, arsitektur menemukan bahasa sendiri." Rujukan: [R4].
- **Perhentian 1: Dome of the Rock (691–692).** "Salah satu bangunan monumental Islam paling awal yang masih berdiri." Fakta: kubah emas dan mosaik; prasasti di bagian dalam. Teks prasasti hanya dirender bila diverifikasi dari sumber. Rujukan: [R5].
- **Perhentian 2: Masjid Umayyah (sekitar 706–715).** "Mosaik kaca emas yang menggambarkan taman dan kota tanpa sosok manusia." Rujukan: [R5].
- **Perhentian 3: Koin dan bahasa.** "Dinar emas bertuliskan Arab menggantikan koin bergambar." Rujukan: [R4].
- **Momen emas.** Dekat ke mosaik kaca; cahaya bergeser sepanjang dinding.

#### Riset Dome of the Rock dan Masjid Umayyah (T7.1, belum ditinjau ahli)

Ringkasan dari pencarian web (Britannica, Wikipedia, Smarthistory, Madain Project, Brown University, MIT Dome, Kementerian Kebudayaan Prancis, Archnet); belum dibaca dari karya akademik aslinya.

Kubah Shakhrah (Yerusalem):
- Selesai AH 72 (691/2 M) menurut prasasti pendiri; mulai dibangun 685/6 (Sibt ibn al-Jawzi) atau 688 (al-Suyuti). Bentuk dasar segi delapan dan kubah kayu bundar dinilai mirip bentuk sekarang. Prasasti dalam kubah diubah pada masa al-Ma'mun (nama al-Malik diganti).
- TIDAK terkonfirmasi: sisi segi delapan, diameter dan tinggi kubah. Model memakai sisi sekitar 20 m, tinggi sekitar 35 m, diameter kubah sekitar 20 m sebagai nilai ILUSTRATIF.

Masjid Umayyah (Damaskus):
- Al-Walid I memutuskan membangunnya di bekas katedral Yohanes Pembaptis pada 706; selesai 711 atau 715 (oleh Sulayman) menurut sumber berbeda; periode 705–715 juga disebut. Tapak lebih tua: kuil Hadad, kuil Jupiter Dolichenus, gereja. Peninggalan Yohanes Pembaptis ada di ruang salat timur.
- Kubah utama (Nisr, Kubah Elang) disebut setinggi 36 m oleh satu sumber; penamaan antar sumber tidak konsisten. TIDAK terkonfirmasi di pencarian ini: ukuran halaman (122 x 50 m sering dikutip), panel mosaik sungai Barada, mosaik berlatar emas. Model memakai ukuran ILUSTRATIF.

Hal yang harus dicegah:
- Tanpa kaligrafi atau prasasti buatan (prasasti Kufi asli tidak ditiru); mosaik hanya pita emas polos, tanpa figur dan tanpa pemandangan.
- Jangan menyatakan satu tahun pasti untuk awal pembangunan atau selesai; jangan menyebut menara Umayyah masa kini sebagai asli (menara sekarang dari periode lebih lambat).
- Penyajian netral untuk Yerusalem dan situs berlapis sejarah.

Kebutuhan reviu (K2): sejarawan arsitektur Umayyah dan arkeolog Levant.

### Dunia 3 — Baghdad, abad ke-8–13
- **Pembuka.** "Dibangun 762 sebagai ibu kota baru, kota bundar di tepi Tigris menjadi pusat perdagangan dan pengetahuan." Rujukan: [R6].
- **Perhentian 1: Penerjemahan.** "Naskah Yunani, Persia, dan India diterjemahkan, dikritik, dan dikembangkan. Penerjemah termasuk Muslim, Kristen, dan lainnya." Fakta: peran Baitul Hikmah diperdebatkan sejarawan; kegiatan penerjemahan besar nyata. Rujukan: [R6], [R7].
- **Perhentian 2: Al-Khwarizmi.** "Dari kitabnya lahir istilah *aljabar*; dari namanya, *algoritma*." Fakta: karya dasar tentang penyelesaian persamaan. Rujukan: [R8].
- **Perhentian 3: Langit dan astrolab.** "Astrolab menentukan waktu, arah kiblat, dan posisi bintang." Interlude: astrolab 3D. Rujukan: [R9].
- **Momen emas.** Lampu minyak menyala satu per satu menyusuri sungai.
- **Catatan keseimbangan.** Kejatuhan 1258 disebut singkat dan netral di penutup dunia.

#### Riset denah Baghdad (T3.1, belum ditinjau ahli)

Sumber di bawah adalah ringkasan ensiklopedis dan artikel hasil pencarian web; belum dibaca langsung dari karya aslinya. Angka dan denah harus dicek ke sumber akademik (misalnya Le Strange dan telaah rekonstruksi arsitektur di jurnal *Iraq*) sebelum dipakai sebagai fakta.

Yang disepakati sumber:
- Pembangunan dimulai 762 M oleh al-Mansur dan selesai sekitar 766 M.
- Kota berbentuk lingkaran dengan dinding ganda dan empat gerbang ganda, diberi nama menurut arah tujuan: Kufah, Syam, Khurasan, dan Basrah. Gerbang terletak di antara arah mata angin utama, bukan tepat di utara-selatan-timur-barat.
- Masjid dan istana berada di tengah kota. Kubah Hijau berdiri di atas istana. Ketinggiannya disebut sekitar 48 m pada satu sumber, dengan patung penunggang kuda bertombak di puncak.

Yang tidak disepakati (tampilkan sebagai ketidakpastian, jangan dipilih diam-diam):
- Diameter: sekitar 2 km (Archnet), sekitar 2,3 km atau 1000 hasta (artikel UMN, dengan catatan rekaman tidak konsisten), hingga 4 km (satu sumber pendidikan, tampaknya pencilan). Rencana model: gunakan 2 km sebagai nilai tengah dan beri label bahwa angka diperdebatkan.
- Tata ruang di antara dinding dan di dalam kota: belum ditemukan rincian yang bisa dipercaya dari pencarian ini. Jangan menambah detail (pasar, rumah, lorong) tanpa sumber; blok massa cukup menampilkan lingkaran, dinding ganda, empat gerbang, dan inti tengah.
- Baitul Hikmah: Gutas (*Greek Thought, Arabic Culture*, 1998) berargumen gerakan penerjemahan tidak berpusat di Baitul Hikmah dan tidak ada satu pun laporan penerjemahan yang menyebutnya; Britannica menyebutnya perpustakaan kerajaan dan peran ilmiahnya dibesar-besarkan; narasi tradisional (Ibn al-Nadim, wafat 995, dan sumber abad ke-10 sampai 13) menganggapnya pusat ilmu. Konsekuensi untuk dunia: **jangan** menampilkan Baitul Hikmah sebagai gedung akademi tunggal yang pasti. Tampilkan "perpustakaan istana dan kegiatan penerjemahan di Baghdad" dengan catatan perdebatan, sesuai perhentian 1 di atas.
- Banu Musa: pencarian ini tidak menemukan sumber; riset terpisah diperlukan sebelum naskah T3.10.

Kebutuhan reviu (K5): sejarawan Abbasiyah atau arsitektur Islam untuk memeriksa diameter, tata gerbang, dan label "rekonstruksi interpretatif".

Rujukan sementara (belum masuk credits.md sebagai kode R):
- Archnet, "Madina al-Mansur al-Mudawwara": https://archnet.org/sites/3826
- Wikipedia, "Round City of Baghdad" (hanya penunjuk awal): https://en.wikipedia.org/wiki/Round_City_of_Baghdad
- Cambridge, *Iraq*, "Images of Round Baghdad: an analysis of reconstructions by architectural historians": https://resolve.cambridge.org/core/journals/iraq/article/images-of-round-baghdad-an-analysis-of-reconstructions-by-architectural-historians/8BD21CCA3B37DB2906D47749F0C0A99F
- Britannica, "Bayt al-Hikmah": https://www.britannica.com/place/Bayt-al-Hikmah
- Gutas, *Greek Thought, Arabic Culture* (Routledge, 1998): rujukan R7 di credits.md.

### Dunia 4 — Cordoba dan Granada, abad ke-8–15
- **Pembuka.** "Di ujung barat dunia Islam, Cordoba menjadi salah satu kota terbesar Eropa dengan perpustakaan, taman, dan jalan berpenerangan." Hati-hati: angka "perpustakaan 400 ribu jilid" tidak dapat dibuktikan dan sebagian sejarawan meragukannya; jangan dipakai sebagai fakta. Klaim "jalan berpenerangan" belum diverifikasi. Rujukan: [R10].
- **Perhentian 1: Mezquita.** "Pilar dan lengkung ganda merah-putih; dibangun dan diperluas selama lebih dari dua abad." Rujukan: [R11].
- **Perhentian 2: Az-Zahrawi.** "Ensiklopedi at-Tasrif memuat ratusan alat bedah dengan gambar." Interlude: set alat. Rujukan: [R12].
- **Perhentian 3: Taman dan air.** "Irigasi dan taman membawa tanaman baru ke Eropa." Fakta spesifik hanya bila diverifikasi (jeruk, padi, dll). Rujukan: [R13].
- **Perhentian 4: Alhambra.** "Pelataran Singa, muqarnas, dan air yang mengalir." Rujukan: [R14].
- **Momen emas.** Bayangan lengkung bergerak sepanjang lantai.
- **Penutup.** "1492: Granada jatuh." Ditulis netral.

#### Riset Mezquita, Madinat al-Zahra, Alhambra (T4.1, belum ditinjau ahli)

Ringkasan dari hasil pencarian web (panduan resmi Mezquita-Catedral, MIT, Smarthistory, Met Museum, artikel ensiklopedis); belum dibaca dari karya akademik aslinya. Sumber bertahun-tahun berbeda, jadi tahun di bawah dipakai sebagai "sekitar" kecuali ditandai.

Mezquita (urutan tahap, yang disepakati secara garis besar):
- Abdurrahman I, 785/786: aula salat awal dengan sebelas lorong; pilar dan lengkung ganda (pilar pakai ulang dari bangunan Romawi dan Visigoth, lengkung bertumpuk merah-putih).
- Abdurrahman II, sekitar 832–848: perluasan aula ke selatan, sekitar delapan petak; kosakata pilar dan lengkung dipertahankan.
- Abdurrahman III: menara baru, selesai sekitar 951–958 (sumber berbeda).
- Al-Hakam II, 961–976: tahap paling mewah; mihrab baru dan maqsura, kubah berusuk; pekerjaan utama sekitar 961–966, mihrab sekitar 971.
- Al-Mansur, 987–990 (987–988 pada sebagian sumber): perluasan delapan lorong ke timur, hampir menggandakan luas dan membuat denah mendekati bujur sangkar.
- Gereja dan katedral di dalamnya berasal dari masa setelah penaklukan Kristen (abad ke-13 dan ke-16); naskah dunia harus menyebut ini netral.

Madinat al-Zahra: dibangun mulai 936 atas perintah Abdurrahman III (pembangunan inti 936–940), dihancurkan dalam pemberontakan Berber sekitar 1010.

Alhambra: dimulai 1238 oleh Muhammad I (Ibnu al-Ahmar), pendiri Nasrid. Pelataran Singa bukan dari masa Muhammad I tetapi dari masa Muhammad V (periode kedua, 1362–1391); fontenya bertumpu pada dua belas singa pualam. Kronologi rinci tidak pasti.

Hal yang harus dicegah:
- Jangan menyebut jumlah pilar Mezquita dengan angka tunggal tanpa sumber (angka dalam sumber bervariasi).
- Jangan menyebut 2 Januari 1492 (tidak terkonfirmasi, lihat VERIFICATION V-40).
- Mihrab dan kubah berusuk al-Hakam II tidak boleh diberi tulisan buatan; kaligrafi hanya dari rujukan nyata atau dibiarkan polos.
- Pelataran Singa: singa adalah figur hewan, bukan figur manusia atau nabi, jadi tidak melanggar aturan adab, tetapi tetap beri label rekonstruksi interpretatif.

Kebutuhan reviu (K5): sejarawan Andalusia atau arsitektur Islam: urutan tahap, tahun, dan status Pelataran Singa.

Rujukan sementara: Panduan resmi Mezquita-Catedral de Córdoba (mezquita-catedraldecordoba.es, halaman "Ampliación de Abderramán II" dan "Ampliación de Alhaken II"); Smarthistory, "The Great Mosque of Córdoba"; Met Museum, "The Spanish Umayyads" dan "Nasrid Rule in Spain"; Wikipedia "Court of the Lions" (hanya penunjuk awal). Kode R11 dan R14 di credits.md.

### Dunia 5 — Kairo dan Fez, abad ke-9–13
- **Pembuka.** "Dua kota, dua lembaga ilmu: al-Qarawiyyin (859) dan al-Azhar (970–972)." Rujukan: [R15].
- **Perhentian 1: Fatima al-Fihri.** "Seorang perempuan mendirikan masjid dan madrasah yang menjadi universitas." Rujukan: [R15]. (Catatan terverifikasi: Wikipedia, UNESCO, dan Guinness menyebutnya institusi pendidikan tinggi tertua yang beroperasi terus, tetapi kisah bahwa Fatima al-Fihri mendirikan universitasnya bersifat tradisi dan diragukan sejarawan. Tulis: "Menurut tradisi, didirikan sebagai masjid oleh Fatima al-Fihri".)
- **Perhentian 2: Ibnu al-Haitham.** "Melalui eksperimen dengan ruang gelap, ia menunjukkan bahwa kita melihat karena cahaya memantul ke mata." Interlude: kamera obscura. Rujukan: [R16].
- **Perhentian 3: Al-Jazari.** "Insinyur mesin air dan jam; automata." Interlude: jam gajah (model interpretatif dari gambar naskah). Rujukan: [R17].
- **Momen emas.** Partikel debu dalam berkas cahaya di halaman madrasah.

#### Riset Al-Azhar, al-Qarawiyyin, menara Mamluk, zellij (T7.2, belum ditinjau ahli)

Ringkasan dari pencarian web (Wikipedia, MIT 4.615, Smarthistory, World History Encyclopedia, tilingsearch MIT, Met Museum); belum dibaca dari karya akademik aslinya.

Al-Azhar (Kairo):
- Dibangun atas perintah Jawhar al-Siqilli untuk khalifah Fatimiyah al-Mu'izz; dimulai 4 April 970, salat Jumat pertama 22 Juni 972. Pengajaran terorganisasi sejak sekitar 988/989 (sumber berbeda). Pada masa Ayyubiyah merosot sementara. Klaim "universitas tertua yang terus beroperasi" diperdebatkan antara al-Azhar dan al-Qarawiyyin.

Al-Qarawiyyin (Fez):
- Masjid biasanya ditarikhkan 859 M (245 H; sumber lain 857–859). Pendirian oleh Fatima al-Fihri sebagai universitas diragukan sebagai fakta: tidak ada bagian masjid sekarang yang lebih tua dari abad ke-10, bukti jelas pengajaran paling awal sekitar 1121 atau masa Murabithun (1040–1147). Perpustakaan dipugar 2012 dan dibuka kembali 2016 (satu sumber; temuan naskah Fatima diragukan).

Zellij dan Marinid:
- Marinid (akhir abad ke-13, terutama abad ke-14) membangun madrasah di sekitar al-Qarawiyyin dan memakai zellij (mosaik ubin geometris) secara luas; madrasah al-Attarin selesai 1325 (satu sumber berkualitas rendah; periksa ke rujukan standar).

Menara Mamluk:
- TIDAK dicari di pencarian ini: tarikh dan ciri menara Mamluk tertentu. Model memakai menara bertiga tingkat (persegi, segi delapan, bundar berkubah kecil) sebagai bentuk ILUSTRATIF yang lazim, tanpa mengaitkannya dengan satu bangunan.

Hal yang harus dicegah:
- Jangan menyebut Fatima al-Fihri sebagai pendiri universitas tanpa catatan perdebatan; jangan menyatakan "universitas tertua di dunia" sebagai fakta tunggal.
- Pola zellij hanya geometris (bintang dan poligon); tanpa kaligrafi, tanpa tulisan, tanpa figur.

Kebutuhan reviu (K3): sejarawan Fatimiyah/Mamluk dan sejarawan Maroko (Idrisiyah–Marinid).

### Dunia 6 — Samarkand, abad ke-14–15
- **Pembuka.** "Persimpangan Jalur Sutra; di bawah Timur dan keturunannya, kota dipenuhi ubin biru." Rujukan: [R18].
- **Perhentian 1: Registan.** "Madrasah Ulugh Beg selesai sekitar 1420." Rujukan: [R18].
- **Perhentian 2: Ulugh Beg dan bintang.** "Sebuah observatorium dengan sextant raksasa menghasilkan katalog bintang yang akurat untuk zamannya." Rujukan: [R19].
- **Perhentian 3: Ubin turkuaz.** "Glasir, teknik pembakaran, dan pola geometris." Interlude: rosette berpola. Rujukan: [R18].
- **Momen emas.** Langit jam biru; pola ubin membesar menjadi portal.

#### Riset Registan, observatorium Ulugh Beg, Gur-e-Amir (T7.3, belum ditinjau ahli)

Ringkasan dari pencarian web (Wikipedia, ArchNet, UNLV, Stanford, situs wisata); belum dibaca dari karya akademik aslinya.

Registan:
- Tiga madrasah: Ulugh Beg 1417–1420, Sher-Dor 1619–1636 (satu sumber 1618–1636; satu sumber salah menulis 1515–1631), Tilya-Kori 1646–1660 (satu sumber 1647–1660). Sher-Dor diperintahkan Yalangtush Bakhodur. Fasad Sher-Dor memuat mosaik hewan-dan-matahari berwujud harimau; mosaik itu TIDAK ditiru.

Observatorium Ulugh Beg:
- Dibangun 1420-an; dihancurkan 1449 dan ditemukan kembali 1908. Hanya bagian bawah sextant (mungkin kuadran) yang tersisa: dua rel marmer di parit. Jari-jari sextant Fakhri 40 m berasal dari satu halaman informal (UNLV); bentuk bangunan di atas tanah tidak terawetkan, jadi silinder tiga tingkat di model hanya ILUSTRATIF.

Gur-e-Amir:
- Tidak terkonfirmasi di pencarian ini: tahun pembangunan (sekitar 1403–1404 sering dikutip) dan bentuk kubah berusuk turkuaz. Makam Timur dan putra serta cucunya (termasuk Ulugh Beg) ada di sini (satu sumber).

Hal yang harus dicegah:
- Jangan meniru mosaik harimau Sher-Dor; tanpa kaligrafi/tulisan; jangan menyatakan bentuk observatorium sebagai fakta; jangan menyatakan 1403 sebagai pasti bagi Gur-e-Amir.

Kebutuhan reviu (K4): sejarawan Timurid dan arsitektur Asia Tengah; sejarawan astronomi (Ulugh Beg).

### Dunia 7 — Istanbul, abad ke-15–17
- **Pembuka.** "1453: kota yang lama menjadi pusat Bizantium menjadi ibu kota Utsmani." Netral dan faktual. Rujukan: [R20].
- **Perhentian 1: Hagia Sophia.** "Dibangun pada abad ke-6, menjadi masjid pada 1453; kubahnya memengaruhi arsitektur masjid Utsmani." Rujukan: [R20], [R21].
- **Perhentian 2: Sinan.** "Arsitek Mimar Sinan merancang Sulaymaniyah (1550–1557) dengan kubah besar dan empat menara." Rujukan: [R21].
- **Perhentian 3: Kaligrafi dan peta.** "Kaligrafi Utsmani dan peta Piri Reis (1513)." Rujukan: [R22].
- **Momen emas.** Cahaya pagi dari ratusan jendela kecil di kubah.

#### Riset Hagia Sophia, Sulaymaniyah, 1453, Sinan (T5.1, belum ditinjau ahli)

Ringkasan dari hasil pencarian web (World History Encyclopedia, Britannica, Wikipedia, Columbia MCAH, Kementerian Kebudayaan Turki, Archnet); belum dibaca dari karya akademik aslinya. Angka ukuran berbeda antar sumber, jadi dipakai sebagai "sekitar".

Hagia Sophia:
- Dibangun 532–537 atas perintah Justinianus I; arsitek Anthemius dari Tralles dan Isidorus dari Miletos.
- Kubah pertama runtuh 558 (sumber: 7 Mei 558, setelah gempa 557) dan dibangun ulang oleh Isidorus Muda, sekitar 9 m lebih tinggi, dengan 40 iga; diresmikan kembali Malam Natal 562. Kubah memiliki 40 jendela di cincinnya.
- Penyangga besar sisi luar sebagian dikaitkan dengan 1317 (Andronikos II); dua sumber, kekuatan sedang.
- Menjadi masjid atas perintah Mehmed II segera setelah penaklukan 1453. Mihrab, mimbar, dan menara ditambahkan kemudian; dua menara barat kemungkinan atas perintah Selim II atau Murad III dan dikerjakan Sinan (sumber berbeda, tidak pasti). Sinan juga disebut memperbaiki bangunan pada masa Selim II.
- Diameter kubah: TIDAK terkonfirmasi di pencarian ini (angka sekitar 31 m sering dikutip); model memakainya sebagai nilai ILUSTRATIF.

Sulaymaniyah:
- Dibangun untuk Sulayman I oleh Mimar Sinan, 1550–1557 (satu sumber: sampai 1558); dibuka untuk salat 16 Agustus 1557.
- Kubah tinggi sekitar 53 m, diameter 26,5–27 m (Wikipedia 26,5; Britannica sekitar 27; satu sumber lain menyebut tinggi 49 m, dianggap menyimpang).
- Empat menara dengan total sepuluh balkon; kaitan dengan Sulayman sebagai sultan Utsmani kesepuluh adalah penjelasan populer.
- Kulliye: madrasah, dapur umum, rumah sakit, juga pemandian, sekolah dasar, sekolah kedokteran, dan makam Sulayman dan Roxelana.

Hal yang harus dicegah:
- Jangan menulis tanggal 29 Mei 1453 sebagai satu-satunya fakta tanpa menyebut itu tanggal jatuhnya kota (lihat V-45); jumlah pembela bervariasi.
- Jangan memberi kaligrafi buatan pada kubah atau dinding; mosaik Bizantium (figur) di Hagia Sophia tidak dimodelkan, interior dibiarkan polos di bagian itu.
- Jangan menyatakan Sinan merancang Hagia Sophia; ia hanya terkait perbaikan dan menara.
- Dua perspektif disajikan netral: bangunan sebagai gereja Bizantium dan sebagai masjid Utsmani.

Kebutuhan reviu (K5): sejarawan arsitektur Bizantium dan Utsmani: urutan penambahan menara, ukuran, status bangunan di era berbeda.

Rujukan sementara: World History Encyclopedia "Hagia Sophia"; Britannica "Hagia Sophia" dan "Suleymaniye Mosque"; Columbia MCAH "The Collapse of Hagia Sophia"s First Dome"; Archnet "Süleymaniye Külliyesi"; Kementerian Kebudayaan dan Pariwisata Turki. Kode R20 dan R21 di credits.md.

### Dunia 9 — Nusantara, abad ke-13–17
- **Pembuka.** "Islam tiba lewat jalur dagang laut dan berakar bersama budaya setempat." Rujukan: [R23].
- **Perhentian 1: Samudra Pasai.** "Salah satu kesultanan Islam awal di Asia Tenggara; makam dan nisan menjadi bukti tertulis." Rujukan: [R23].
- **Perhentian 2: Masjid Agung Demak.** "Atap tumpang bersusun tiga dan tiang soko guru; perpaduan tradisi lokal dan Islam." Rujukan: [R24].
- **Perhentian 3: Naskah.** "Aksara Jawi dan pegon menuliskan bahasa Melayu dan Jawa." Interlude: naskah (tekstur). Rujukan: [R25].
- **Penutup.** "Warisan untuk hari ini: ilmu, seni, dan jalur perdagangan yang menghubungkan manusia."

#### Riset Nusantara (T6.6, belum ditinjau ahli)

Ringkasan dari pencarian web (Wikipedia: Samudera Pasai, Demak Great Mosque, Jong; Sultanate Institute; indonesia.travel; Jateng Provincial Tourism; Leiden dissertation tentang Bujangga Manik); belum dibaca dari karya akademik aslinya.

Samudra Pasai:
- Dianggap kesultanan Islam pertama di Asia Tenggara; pendirinya Malik al-Salih (Merah Silu). Batu nisannya menyebut wafat Ramadan 696 H (1297 M); satu artikel ilmiah menyatakan nisan itu mungkin pengganti makam yang lebih tua. Tahun berdiri 1267 (Wikipedia) belum dicek ke karya akademik. Nisan paling awal di sekitar wilayah itu bertarikh 622 H (1226 M, Ibnu Mahmud, Leubok Tuwe, Aceh Utara). Asal nama "Samudera" dari Hikayat Raja-raja Pasai bersifat legenda dan tidak dipakai.

Masjid Agung Demak:
- Tahun dibangun berbeda: kronogram ukiran pintu menunjuk 1466; sumber lain 1478/1479 (sengkalan 1401 Saka); selesai sekitar 1479 tidak pasti. Empat tiang utama (soko guru) dari jati menopang atap bertingkat tiga (kubah belum ada di masjid Nusantara sebelum abad ke-19); tafsir tiga tingkat sebagai iman, Islam, ihsan adalah penafsiran. Kaitan tiap tiang dengan tokoh Wali Songo bersifat legenda. Tiang asli diganti pada 1983 dan yang lama disimpan di museum kompleks.

Kapal:
- Jong adalah kapal layar Jawa yang sudah dipakai abad ke-11 (prasasti Sembiran, Bali) dan memberi bahasa Inggris "junk" (asal nama diperdebatkan); Undang-Undang Laut Melaka (akhir abad ke-15) memakai kata jong untuk kapal angkut. Rujukan abad ke-15 sebagian besar dari Wikipedia; periksa ke karya akademik.
- TIDAK terkonfirmasi di pencarian ini: asal-usul pinisi (jangan memakainya sebagai kapal abad ke-13–17), naskah Jawi dan pegon (asal dan penggunaan), Kesultanan Aceh dan Iskandar Muda. Model kapal memakai jong/layar tanja ILUSTRATIF.

Hal yang harus dicegah:
- Jangan menyatakan satu tahun pasti untuk Demak atau Pasai; jangan memuat tulisan Jawi/pegon buatan, hanya garis dan teks asli bila ada sumber domain publik; batik tanpa motif sakral yang keliru (parang, dll. dilarang hanya untuk kalangan tertentu dalam sebagian tradisi; hindari motif yang tidak dikenal).
- Jangan menyebut peran tunggal Wali Songo sebagai fakta sejarah tunggal; tampilkan sebagai tradisi.

Kebutuhan reviu (K6): sejarawan Asia Tenggara/Indonesia dan arsitektur Jawa: tarikh Demak dan Pasai, bentuk atap, kapal, naskah Jawi/pegon.

## 5. Format `data/worlds.json`

```json
{
  "id": 2,
  "slug": "baghdad",
  "title": "Baghdad",
  "era": { "from": 762, "to": 1258, "approx": false },
  "stops": [
    {
      "id": "translation",
      "label": "Abad ke-9 M · 3 H",
      "heading": "Rumah penerjemahan",
      "body": "…",
      "fact": "…",
      "refs": ["R6", "R7"],
      "camera": { "pos": [0, 12, 40], "target": [0, 8, 0], "fov": 35 },
      "interlude": "astrolabe"
    }
  ],
  "labels": ["rekonstruksi interpretatif"]
}
```

Aturan skema: `refs` wajib tidak kosong; `approx: true` menampilkan "sekitar"; `labels` ditampilkan di panel.

## 6. Konversi tanggal

Masehi ke Hijriah dengan rumus pendekatan `H ≈ (M − 622) × 33 / 32` (hanya untuk label umum). Untuk tanggal spesifik, gunakan nilai terbit dari sumber dan jangan hitung otomatis. Tampilkan format: "762 M · ±145 H" bila hanya pendekatan.

## 7. Glosarium (untuk panel dan tooltip)

| Istilah | Penjelasan singkat |
|---------|--------------------|
| Mihrab | Ceruk pada dinding yang menunjukkan arah kiblat |
| Muqarnas | Hiasan tiga dimensi bersusun seperti sarang lebah pada kubah dan lengkung |
| Zellij | Mozaik ubin geometris dari Maroko |
| Astrolab | Instrumen astronomi untuk waktu, arah, dan posisi benda langit |
| Arabesque | Pola sulur berulang |
| Kulliye | Kompleks masjid yang mencakup madrasah, rumah sakit, dan dapur umum |
| Soko guru | Empat tiang utama penyangga atap masjid Jawa |
| Pegon | Aksara Arab untuk menulis bahasa Jawa dan lainnya |

## 8. Proses verifikasi dan reviu

1. Tiap klaim memiliki satu atau lebih rujukan di `credits.md` §5 dengan kode R/Q.
2. Tabel pemeriksaan fakta (`credits.md` §6) mencatat: klaim, rujukan, status (belum, terverifikasi, diperdebatkan), catatan.
3. Sumber prioritas: ensiklopedia akademik (Encyclopaedia of Islam, Oxford Islamic Studies, Britannica untuk gambaran umum), buku sejarawan (Hugh Kennedy, Jonathan Bloom dan Sheila Blair, Robert Hillenbrand, Jim al-Khalili, George Saliba, Dimitri Gutas, Azyumardi Azra, M.C. Ricklefs), dokumen UNESCO untuk situs, situs resmi lembaga. Wikipedia dipakai sebagai pintu masuk, bukan satu-satunya sumber.
4. Reviu oleh ahli (T10.2) dengan kuesioner: akurasi, nada, adab, keseimbangan, kelengkapan, kata sensitif.
5. Hanya klaim berstatus "terverifikasi" atau "diperdebatkan" (dengan kata hati-hati) yang lolos.

## 9. Penutup dan pesan akhir (draf)

"Peradaban tidak dibangun oleh satu kota, satu zaman, atau satu orang. Ia tumbuh dari rasa ingin tahu, perdagangan, dan keyakinan bahwa ilmu adalah ibadah. Terima kasih telah menelusuri jejaknya."
Tombol: "Mulai lagi", "Rujukan", "Kredit".
