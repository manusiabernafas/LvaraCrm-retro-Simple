# Product Requirements Document (PRD)
## LvarCrm — Aplikasi ERP Manajemen Relasi Pelanggan (PWA)

* **Nama Produk:** LvarCrm
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Platform:** Web & Progressive Web App (bisa dipasang di HP Android/iOS dan Komputer)

---

## 1. Ringkasan Produk
**LvarCrm** adalah aplikasi manajemen hubungan pelanggan (*Customer Relationship Management ERP*) yang membantu bisnis mencatat setiap prospek masuk, mengatur jadwal *follow-up*, memantau peluang penjualan hingga *closing*, dan menjaga loyalitas pelanggan dalam satu tempat yang rapi.

Dilengkapi fitur **Custom Kop & Logo Laporan**, setiap dokumen laporan PDF maupun Excel yang diunduh otomatis menampilkan logo resmi perusahaan, alamat, kontak, dan kolom tanda tangan penanggung jawab. Sebagai **PWA (Progressive Web App)**, tim dapat memasang **LvarCrm** di layar utama ponsel maupun laptop agar tetap cepat dan nyaman digunakan saat bertemu klien di lapangan.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Prospek (*leads*) sering lupa di-follow-up:** Data calon pelanggan tersebar di chat pribadi sehingga peluang penjualan hilang tanpa disadari.
2. **Riwayat komunikasi dengan klien tidak terpusat:** Saat admin berganti atau cuti, tim lain tidak mengetahui sejauh mana proses negosiasi dengan pelanggan.
3. **Sulit mengukur efektivitas promosi:** Pemilik usaha tidak tahu apakah pelanggan terbanyak datang dari Instagram, Website, WhatsApp, atau rekomendasi (*referral*).
4. **Pembuatan laporan resmi memakan waktu:** Tim harus mengedit ulang file Excel atau PDF secara manual untuk menambahkan logo dan kop surat perusahaan.
5. **Kurangnya kontrol akses tim:** Data pelanggan sensitif rentan terhapus atau diubah tanpa pengawasan pimpinan.

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin CRM | Super Admin |
| :--- | :---: | :---: |
| Menambah & memperbarui data prospek (*leads*) | ✅ | ✅ |
| Mencatat log aktivitas (*call, chat, meeting, follow-up*) | ✅ | ✅ |
| Memindahkan status *Sales Pipeline* | ✅ | ✅ |
| Melihat Dashboard Analitik & konversi | ✅ | ✅ |
| Mengunduh laporan Excel & PDF ber-kop & logo resmi | ✅ | ✅ |
| Mengatur & mengubah **Custom Kop & Logo Laporan** | ❌ (Lihat saja) | ✅ |
| Mengatur target konversi & membagi ulang prospek | ❌ | ✅ |
| Menghapus master pelanggan secara permanen | ❌ | ✅ |
| Mengelola akun pengguna (Admin & Super Admin) | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Pencatatan Pintar (AI Prompt Bar):** Pengguna cukup mengetik aktivitas dalam kalimat biasa (contoh: *"Tambah lead PT Sinar Abadi nilai 45jt sumber Instagram"*), dan sistem langsung menyiapkan draf prospek siap simpan.
* **Dashboard Analitik CRM Mendalam:**
  * **6 Indikator Utama (KPI):** Total prospek aktif, total nilai *pipeline*, tingkat keberhasilan *closing* (*Win Rate*), rata-rata nilai transaksi, lama waktu *closing*, dan jumlah *follow-up*.
  * **Corong Penjualan (*Sales Funnel*):** Melihat di tahap mana prospek paling banyak tertahan atau gugur.
  * **Analisis Sumber Prospek:** Mengetahui kanal pemasaran yang paling menghasilkan penjualan.
  * **Leaderboard Performa Tim:** Membandingkan capaian *closing* dan aktivitas tiap anggota tim.
  * **Analisis Alasan Gagal (*Lost Reason*) & Top Pelanggan:** Bahan evaluasi untuk meningkatkan penawaran di masa depan.
* **Pengaturan Custom Kop & Logo Laporan:**
  * Unggah logo perusahaan, isi nama brand/usaha, tagline, alamat lengkap, telepon/WhatsApp, email, website, dan NPWP (opsional).
  * Atur blok tanda tangan dokumen (kota, jabatan, dan nama penanggung jawab) dengan pratinjau langsung (*live preview*).
* **Export Laporan Instan:**
  * **Excel (`.xlsx`):** Multi-lembar dilengkapi baris kop perusahaan, data prospek, log aktivitas, analitik konversi, dan *audit log* (khusus Super Admin).
  * **PDF (`.pdf`):** Dokumen resmi siap cetak/kirim lengkap dengan **Logo, Kop Surat, tabel berwarna rapi, dan kolom tanda tangan**.

---

## 5. Ukuran Keberhasilan Produk
* Tingkat konversi prospek menjadi pelanggan (*Win Rate*) meningkat minimal **20%**.
* Tidak ada lagi prospek yang terlewat jadwal *follow-up*-nya.
* Penyusunan laporan bulanan CRM ber-kop & logo resmi selesai dalam **kurang dari 3 menit**.