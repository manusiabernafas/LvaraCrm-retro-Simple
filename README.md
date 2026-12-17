# LvarCrm — ERP Customer Relationship Management PWA (Next.js)

Aplikasi **CRM ERP** berbahasa Indonesia berbasis **Next.js (TypeScript)**, **Tailwind CSS**, dan **PWA (Progressive Web App)** dengan antarmuka **Retro Pixel-Art Royal Violet**, hak akses **Admin & Super Admin**, analitik pelanggan & pipeline mendalam, **pengaturan Custom Kop & Logo Laporan**, serta fitur **Export Excel (`.xlsx`)** dan **Export PDF (`.pdf`)**.

## Fitur Utama
* **Dukungan PWA (Installable):** Dapat dipasang di ponsel Android/iOS maupun desktop melalui `manifest.json` dan menyimpan data secara lokal (*offline-ready*).
* **2 Level User (RBAC):**
  * **Admin (`admin@lvarcrm.id` / PIN `1111`):** Kelola *leads*, *sales pipeline*, log *follow-up*, analitik, dan export laporan ber-kop resmi.
  * **Super Admin (`superadmin@lvarcrm.id` / PIN `9999`):** Akses penuh termasuk ubah **Custom Kop & Logo Laporan**, atur target konversi, *reassign* prospek, manajemen user, dan *Audit Log*.
* **Custom Kop & Logo Laporan:** Unggah logo perusahaan, atur nama brand, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung yang otomatis terpasang di PDF dan header Excel.
* **AI CRM Prompt Bar:** Buat draf prospek dan catatan *follow-up* otomatis dari kalimat bahasa sehari-hari.
* **Analitik CRM Lengkap:** *Sales funnel*, tren akuisisi vs *closing*, sumber *lead*, *leaderboard* tim, alasan *lost*, dan pelanggan bernilai tinggi.
* **Export Multi-Format:** Unduh laporan ke **Excel (`.xlsx`)** multi-sheet dan **PDF (`.pdf`)** ber-kop & logo siap cetak.

## Prasyarat Sistem
* **Node.js** versi `18.18` atau terbaru.
* **NPM** dan browser modern.

## Cara Instalasi & Menjalankan

### 1. Buat Proyek Next.js Baru
```bash
npx create-next-app@latest lvarcrm --typescript --tailwind --eslint --app --src-dir
cd lvarcrm
```

### 2. Install Paket Pendukung
```bash
npm install lucide-react xlsx jspdf jspdf-autotable
```

### 3. Tambahkan Konfigurasi PWA (`public/manifest.json`)
Buat file `public/manifest.json`:
```json
{
  "name": "LvarCrm — ERP Customer Relationship Management",
  "short_name": "LvarCrm",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#FAF9FF",
  "theme_color": "#7C3AED",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```
Tautkan `manifest: "/manifest.json"` di metadata `src/app/layout.tsx`.

### 4. Tambahkan Font & CSS Micro-Grid
* Muat Google Fonts **`Pixelify Sans`** dan **`Plus Jakarta Sans`** di `src/app/layout.tsx` menggunakan `next/font/google`.
* Tambahkan kelas latar belakang di `src/app/globals.css`:
```css
.bg-pixel-grid {
  background-color: #FAF9FF;
  background-image:
    linear-gradient(to right, rgba(30, 27, 75, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(30, 27, 75, 0.04) 1px, transparent 1px);
  background-size: 20px 20px;
}

.pixelated {
  image-rendering: pixelated;
}
```

### 5. Jalankan Aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

### 6. Build untuk Produksi
```bash
npm run build
npm run start
```

## Panduan Singkat Penggunaan Custom Kop, Logo & Export
1. Login sebagai **Super Admin** (`superadmin@lvarcrm.id` / PIN `9999`).
2. Buka menu **Kop & Logo** di bagian navigasi atas.
3. Unggah **Logo Perusahaan**, isi nama usaha, tagline, alamat lengkap, kontak, NPWP (opsional), serta nama & jabatan penanggung jawab.
4. Simpan perubahan — data kop & logo akan tersimpan otomatis di `localStorage` dan langsung aktif untuk akun **Admin** maupun **Super Admin**.
5. Buka menu **Analitik / Laporan**, lalu klik **Export PDF (`.pdf`)** untuk mengunduh laporan resmi siap cetak ber-kop & logo, atau klik **Export Excel (`.xlsx`)** untuk mengunduh laporan spreadsheet.
