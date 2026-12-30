# ATLAS Design System — v1.0

**Tanggal:** 30 Desember 2026  
**Cakupan:** ATLAS Biblio, ATLAS SEM, ATLAS Scale, dan seluruh aplikasi ATLAS berikutnya.  
**Identitas:** ATLAS — Advanced Tools for Learning, Analytics, and Scholarship  
**Pengembang:** Budi Hermawan (ORCID 0000-0002-8757-022X)  
**Supported by:** Adi Wijaya (ORCID 0000-0001-5339-0231)

## 1. Prinsip

- Satu keluarga desain, banyak fungsi ilmiah: struktur konsisten, ilustrasi dan warna dasar sidebar dibedakan menurut bidang.
- Navigasi berorientasi alur kerja; kelompok menu hanya memuat fungsi yang benar-benar tersedia.
- Identitas produk tidak mengurangi ruang analisis. Banner hanya pada beranda/halaman orientasi; pada workspace model dapat disembunyikan.
- Seluruh fungsi analisis, hasil, pengaturan proyek, metadata, dan perlindungan kehilangan data harus tetap utuh saat memperbarui desain.
- Gunakan label Beta selama status rilis masih beta; jangan mengubah nomor versi ilmiah hanya karena penyempurnaan visual tanpa keputusan rilis.

## 2. Token desain

| Properti | Standar |
|---|---|
| Lebar sidebar desktop | 270 px |
| Tinggi header sidebar | 72 px |
| Sidebar mobile | Drawer maksimal 270 px dan 90% viewport |
| Wordmark | Segoe UI / Arial, 20 px, bold 700 |
| Logotype banner | Georgia / Times New Roman, 38–62 px responsif |
| Teks utama | Segoe UI / Arial untuk elemen identitas |
| Warna wordmark ATLAS | Ivory #FFFAF0 |
| Nama produk dan aksen | Academic gold #E8D096 |
| Banner | Emerald gradient #084B3E → #085E52 |
| Warna ikon keluarga | Mint #A8E7D0, gold #EDC77D, coral #EEA68E |
| Ikon produk sidebar | 32 × 32 px, grafis metodologis, tanpa teks |
| Ikon kategori | 30 × 30 px, latar pastel |
| Tinggi minimum kategori | 53 px |
| Tinggi minimum menu utama | 44 px |
| Radius kategori | 8 px |
| Radius panel kembali | 10 px |
| Radius banner | 18 px |
| Tinggi minimum banner | 370 px pada desktop lebar; tidak boleh memotong konten |
| Scrollbar sidebar | tipis (6 px pada WebKit), warna transparan terang |
| Focus keyboard | outline gold 2 px |
| Area status footer | minimum 53 px, tetap terlihat; dapat lebih kecil pada layar pendek |

Warna dasar per aplikasi:
- ATLAS Biblio: Deep Emerald (basis #064E3B, gradien tetap).
- ATLAS SEM: Deep Navy #102941.
- ATLAS Scale: Forest Slate #203B36.
- ATLAS berikutnya: tetapkan warna dasar yang berbeda tetapi gelap dan kompatibel dengan ivory/gold; gunakan palet ikon keluarga.

## 3. Struktur sidebar

1. **Header:** ikon metodologis + ATLAS [Nama Produk] + hamburger untuk menutup/melipat.
2. **Navigasi orientasi:** Beranda, Tentang ATLAS [Nama Produk], Panduan.
3. **Pencarian:** "Cari menu…" dengan hasil/keadaan kosong yang jelas. Bila diperlukan, dukung istilah Indonesia dan Inggris.
4. **Kategori bernomor:** berdasarkan urutan analisis; ikon dan label sesuai fungsi. Gunakan accordion jika ada banyak submenu, tautan langsung jika hanya satu halaman. Jangan membuat kontrol dekoratif tanpa fungsi.
5. **Panel ATLAS Research Tools:** Kembali ke ATLAS, arah panah kiri, tautan ke hub dengan peringatan konservatif ketika data/hasil belum diekspor.
6. **Footer status:** jumlah data aktual, misalnya dokumen, responden, atau indikator terpilih; tidak menampilkan angka fiktif.
7. Scroll terjadi pada area menu, bukan seluruh sidebar; header, navigasi kembali, dan footer status tetap terlihat bila ruang memungkinkan.

## 4. Struktur banner

Kiri: ATLAS RESEARCH ANALYTICS SUITE; nama aplikasi; subjudul domain; deskripsi ringkas; developed by Budi Hermawan / supported by Adi Wijaya; versi aktual. Kanan: ilustrasi spesifik metodologi, utuh tidak memudar. Gambar harus dekoratif, tidak dianggap hasil data aktual. Tombol aksi yang sudah ada tetap tersedia. Pada mobile, susun vertikal tanpa horizontal overflow. Pada cetak laporan hasil, banner orientasi tidak perlu ditampilkan.

Motif:
- Biblio: jaringan pengetahuan, klaster, simpul.
- SEM: konstruk, jalur berarah, mediasi/moderasi.
- Scale: kualitas indikator, faktor, garis referensi.
- ATLAS baru: pilih motif sesuai metode, bukan menduplikasi ilustrasi aplikasi lain.

## 5. Standar konten, identitas, dan privasi

- Tampilkan identitas pengembang dan pendukung, ORCID sesuai data resmi, How to Cite, dokumentasi metode/keterbatasan, privasi, dan riwayat versi sejauh tersedia.
- Jangan mengklaim kemampuan statistik yang belum diimplementasikan, atau validasi independen menyeluruh jika belum selesai.
- Pisahkan tampilan dari data dan mesin statistik; visual tidak boleh mengubah parameter, algoritma, hasil, atau format ekspor tanpa pengujian tersendiri.
- Untuk aplikasi lokal browser, peringatkan pengguna ketika meninggalkan data/hasil yang belum disimpan.

## 6. Checklist sebelum rilis aplikasi baru atau update

- [ ] Nama dan ekspansi ATLAS, identitas, versi, label Beta sesuai.
- [ ] Sidebar desktop 270 px, logo dan header konsisten.
- [ ] Sidebar dapat dilipat dan dibuka kembali; drawer mobile berfungsi.
- [ ] Beranda, Tentang, Panduan, pencarian, kategori dan status data berfungsi.
- [ ] Semua kategori terhubung hanya ke fungsi yang tersedia.
- [ ] Kembali ke ATLAS dan perlindungan kehilangan data berfungsi.
- [ ] Banner responsif, gambar tidak terpotong, workspace analisis tetap luas.
- [ ] Warna, kontras, focus keyboard, scroll, dan status dapat dibaca.
- [ ] Tidak ada horizontal overflow tak disengaja pada desktop/ponsel.
- [ ] Tidak ada perubahan mesin statistik tak disengaja; uji regresi fungsi.
- [ ] Periksa konsistensi dokumentasi, sitasi, dan metadata.
- [ ] Deploy, hard refresh, uji browser desktop/mobile, verifikasi navigasi serta contoh data.

## 7. Penerapan v1.0 (30 Desember 2026)

Penyempurnaan ini menyelaraskan Biblio dan SEM tanpa mengubah logika lama, serta menambahkan navigasi, informasi orientasi, pencarian, menu lipat, status dinamis, dan aturan visual pada Scale. Menu kategori Scale menaut langsung ke halaman analisis yang sudah tersedia karena setiap grup memiliki satu halaman utama. Tidak ada fungsi analisis baru yang diklaim. Pemeriksaan statis dan pengujian unit navigasi berbasis mock DOM telah lulus. Uji browser interaktif dan deployment harus dilakukan di GitHub Pages; perubahan desain ini belum merupakan validasi statistik.
