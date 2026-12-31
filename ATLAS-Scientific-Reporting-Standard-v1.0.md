# ATLAS Scientific Reporting Standard v1.0

**Keputusan pengembangan • 31 Desember 2026**  
ATLAS — Advanced Tools for Learning, Analytics, and Scholarship  
Research Analytics Suite • Budi Hermawan, didukung oleh Adi Wijaya

ATLAS SEM 0.99.9 Beta menjadi acuan modul pelaporan ilmiah bagi Biblio, SEM, Scale, Stat, Review, dan setiap aplikasi ATLAS berikutnya. Standar ini mendampingi [ATLAS Design System v1.1](ATLAS-Design-System-v1.1.md). Versi standar pelaporan berdiri sendiri dan tidak mengubah versi atau status rilis aplikasi.

## 1. Dua keluaran dari satu hasil analisis

| Keluaran | Tujuan | Aturan isi |
|---|---|---|
| Full Analysis Report | Mendokumentasikan dan memeriksa pekerjaan penelitian | Tampilkan semua hasil relevan yang tersedia, metode, pengaturan, diagnostik, keterbatasan, dan lampiran. Gunakan nama sesuai bidang pada bagian 3. |
| Scientific Manuscript Builder | Menyusun draf artikel yang dapat disunting | Penulis memilih tabel dan gambar, menulis konteks, menjelaskan metode, menafsirkan hasil, dan memeriksa rujukan. |

Kedua dokumen memakai hasil aktif yang sama. Memilih tabel untuk artikel tidak boleh menghapus hasil dari laporan lengkap. Jika aplikasi menawarkan laporan sebagian, tandai **Laporan terpilih**, sebutkan bagian yang tidak disertakan dan sediakan pilihan untuk kembali ke laporan lengkap. Pertahankan peringatan penting dalam semua keluaran.

## 2. Alur minimum dalam menu Artikel & Laporan

1. **Pengaturan dokumen.** Catat judul, penulis, afiliasi, tujuan, bahasa, presisi tampilan, serta opsi gambar dan lampiran. Jangan mengisi nama pengembang sebagai penulis penelitian secara otomatis.
2. **Data dan metode.** Tampilkan sumber, unit analisis, jumlah awal dan akhir, alasan perubahan jumlah, prosedur yang dijalankan, dan parameter yang dapat memengaruhi hasil. Bedakan rencana dari pelaksanaan.
3. **Isian sesuai metode.** Gunakan profil pada bagian 3. Minta teori, hipotesis, interpretasi, sumber instrumen atau justifikasi hanya jika relevan.
4. **Pemilihan tabel dan gambar.** Tampilkan daftar hasil aktual. Sediakan pilihan per item, pilih semua, dan kosongkan. Perbarui nomor dan rujukan silang setelah pilihan berubah. Jelaskan batas pratinjau tanpa memotong data ekspor secara diam-diam.
5. **Pratinjau terpisah.** Tampilkan artikel dan laporan melalui dua tindakan yang jelas. Tandai bagian kosong, hasil gagal, data simulasi, keterbatasan, dan referensi yang memerlukan pemeriksaan.
6. **Ekspor terpisah.** Sediakan dua berkas Word (.docx) dengan tabel yang dapat disunting. Bedakan nama berkas, bahasa dan status simulasi. Tampilkan keterangan cakupan bahasa bila teks masukan atau label teknis tetap menggunakan bahasa asal.

Gunakan urutan yang sama untuk aplikasi baru. Pertahankan nomor menu dan tautan lama selama migrasi. Cetak/PDF, penyimpanan pengaturan bersama proyek dan pemeriksaan otomatis lintas dokumen menjadi sasaran penyempurnaan tambahan. Catat dukungannya per versi.

## 3. Profil metode dan prioritas penerapan

Tabel ini merangkum paket lokal yang diperiksa. Status situs publik perlu diuji terpisah. Kolom sasaran menjelaskan rancangan, tanpa menyatakan semua fungsi telah tersedia.

| Aplikasi dan keluaran | Isi sesuai metode bila tersedia | Kondisi awal dan pekerjaan berikutnya |
|---|---|---|
| SEM — Full SEM Analysis Report | Sampel, konstruk, indikator, hipotesis, estimasi, bootstrap, model pengukuran dan struktural, efek langsung, mediasi, moderasi dan diagnostik | 0.99.9 Beta memiliki dua pratinjau dan dua ekspor Word. Pemilihan tabel dan diagram berlaku untuk artikel. Jadikan perilaku ini acuan uji. |
| Biblio — Full Bibliometric Report | Korpus, kueri, deduplikasi, tesaurus, indikator, jaringan, klaster, ambang, stabilitas, kandidat celah dan keterbatasan | Pertahankan Artikel Bibliometrik dan ekspor Word. Prioritaskan laporan lengkap terpisah serta pemilihan tabel dan peta artikel. Tandai bila peta memakai parameter templat yang berbeda dari tampilan aktif. |
| Scale — Full Psychometric Report | Sampel, aturan data hilang, pemetaan dan pembalikan butir, transformasi, analisis butir, reliabilitas dan sensitivitas | Gunakan hasil analisis dan konfigurasi yang tersedia. Tambahkan dua pratinjau dan dua ekspor Word. Batasi kesimpulan pada properti instrumen yang benar-benar dinilai. |
| Stat — Full Statistical Report | Desain, variabel, kelompok, asumsi, uji, estimasi, ukuran efek, interval, diagnostik dan batas interpretasi | Versi 0.4.1 publik hanya menampilkan simulasi. Pertahankan status pratinjau dan hindari kontrol ekspor hasil empiris sampai mesin analisis untuk pengguna tersedia dan diuji. |
| Review — Full Review Report | Protokol, pencarian, seleksi, alasan eksklusi, alur PRISMA, mutu, ekstraksi, sintesis dan keterbatasan | 0.2.0 Prototype memiliki dua keluaran Word. Bedakan laporan terpilih dari laporan lengkap. Pisahkan pemilihan tabel artikel dari pilihan bagian laporan. Pertahankan perbedaan rekaman, laporan, dan studi unik. |

Untuk aplikasi baru, dokumentasikan nama laporan, unit analisis, data sumber, parameter dan peringatan spesifik sebelum menguji keluaran. Kriteria yang tidak relevan harus diberi alasan.

## 4. Integritas ilmiah dan privasi

- Untuk setiap hasil, catat sumber angka, unit atau penyebut, versi aplikasi, pengaturan dan status perhitungan. Sertakan seed serta jumlah replikasi berhasil dan gagal bila relevan.
- Gunakan nilai presisi penuh untuk keputusan. Bulatkan hanya saat menampilkan hasil. Bedakan angka nol, nilai hilang, prosedur gagal, dan analisis yang belum dijalankan.
- Jika data, model atau parameter berubah, tandai hasil lama dan cegah ekspor sebagai hasil terkini sampai diperbarui. Penyuntingan naskah tidak boleh menjalankan ulang atau mengubah analisis.
- Tandai data simulasi pada pratinjau dan dokumen. Beri penanda isian kosong. Jangan mereka-reka temuan, persetujuan etik, hipotesis, referensi, DOI, atau alasan eksklusi.
- Pertahankan keterangan tabel, satuan, legenda, identitas hasil dan rujukan metode. Pecah tabel lebar dengan mengulang kolom identitas. Cantumkan keterbatasan dan status rilis perangkat lunak.
- Gunakan pemrosesan lokal sebagai bawaan. Kecualikan identitas responden, data mentah individual dan log sensitif dari dokumen publikasi. Sediakan ekspor audit terpisah dengan penjelasan isi. Beri tahu pengguna bila pengaturan hanya bertahan selama sesi.

## 5. Pemeriksaan penerimaan per rilis

Catat nama aplikasi, versi, tanggal, penguji, peramban, sumber data uji, hasil yang diharapkan, hasil aktual dan bukti berkas. Gunakan status **Lulus**, **Gagal**, **Belum diuji**, atau **Tidak relevan** disertai alasan.

| ID | Skenario | Syarat lulus |
|---|---|---|
| R01 | Proyek kosong atau analisis gagal | Tidak muncul angka contoh sebagai temuan. Hasil yang belum ada diberi status jelas. |
| R02 | Proyek simulasi | Penanda simulasi tetap terlihat pada kedua pratinjau dan berkas ekspor. |
| R03 | Bandingkan hasil aktif, artikel dan laporan | Jumlah unit, nilai, interval dan keputusan cocok pada presisi yang dipilih. Seluruh selisih dapat dijelaskan. |
| R04 | Hapus satu tabel dan satu gambar dari artikel | Artikel dinomori ulang. Laporan lengkap tetap memuat hasil tersebut. |
| R05 | Ubah parameter atau ganti proyek | Dokumen lama tidak tercampur dengan hasil baru. |
| R06 | Buka kedua DOCX di pembaca dokumen | Berkas terbuka, tabel dapat diedit, gambar terbaca dan baris terakhir tidak hilang. |
| R07 | Uji metadata kosong, karakter khusus dan label panjang | Tidak ada rujukan rekaan, teks rusak, atau isi yang dianggap perintah aktif. |
| R08 | Periksa jaringan dan isi dokumen | Proses ekspor lokal tidak mengirim data penelitian. Dokumen publikasi tidak memuat identitas individual atau log sensitif. |
| R09 | Uji bahasa, layar kecil, navigasi dan penyimpanan | Pilihan berfungsi, perubahan belum disimpan diperingatkan, cakupan penyimpanan dijelaskan. |
| R10 | Uji versi yang terpasang | Tautan aplikasi, status versi, kedua pratinjau dan unduhan diuji kembali setelah deployment. |

Klaim kesesuaian penuh memerlukan bukti untuk seluruh kriteria yang relevan. Pemeriksaan modul pelaporan tidak menggantikan validasi metode atau audit keamanan independen.

## 6. Dasar pemeriksaan

Acuan kode SEM berada di `tools/atlas-sem/atlas.js`, `sem-academic.js` dan `sem-article.js`. Pemetaan aplikasi lain menggunakan modul artikel Biblio, ekspor Scale, pratinjau Stat dan modul keluaran Review yang tersedia pada paket lokal. Catat perubahan standar secara terpisah dari riwayat versi setiap aplikasi.
