# MOTOCRAFT — Premium Motorcycle Workshop PWA

Aplikasi Progressive Web App (PWA) **MOTOCRAFT** untuk ekosistem bengkel spesialis motor premium **Jati Motor Atelier**, menghubungkan pelanggan dan operasional bengkel lintas peran dalam satu platform terpadu.

## Fitur Utama

- **Website Publik & Katalog**: Landing page editorial (Mode Terang & Mode Gelap), katalog **336 spare part** dalam 12 kategori (Genuine OEM, Aftermarket resmi, dan Modifikasi spesifik pabrikan), database **48 model kendaraan** (Ducati, BMW Motorrad, Kawasaki, Aprilia), *Motorcycle Compatibility Checker* interaktif dengan foto kendaraan dinamis, 10 artikel panduan perawatan mendalam, serta profil tim ahli & fasilitas bengkel.
- **Portal Pelanggan (`/portal`)**: Garasi multi-motor, booking servis & QR check-in, reservasi sparepart transaksional, tracking pengerjaan 10 tahap, persetujuan estimasi, Digital Service Passport, klaim garansi pengerjaan 3×24 jam, invoice A4 siap cetak/PDF, loyalty & rewards, serta Live Chat.
- **Kontrol Akses Berbasis Peran (RBAC 6 Peran Terpisah)**:
  - **Pelanggan (`/portal`)**: Data pribadi & kendaraan milik sendiri.
  - **Admin Operasional (`/admin`)**: Booking, vehicle intake custody, katalog sparepart & kendaraan, manajemen pengguna, artikel CMS, dan inbox chat.
  - **Mekanik (`/mekanik`)**: Antrean tugas pribadi, catatan inspeksi & dokumentasi foto, Digital SOP & torsi, serta riwayat & poin mekanik.
  - **Kepala Mekanik (`/kepala-mekanik`)**: Pembagian kerja mekanik, monitor beban kerja tim, inspeksi Quality Assurance (QA) 2-lapis, dan review garansi.
  - **Kasir (`/kasir`)**: Verifikasi pembayaran Work Order lulus QA, penerbitan invoice LUNAS, rekonsiliasi reservasi part, dan laporan transaksi kasir.
  - **Owner (`/owner`)**: Ringkasan eksekutif, analitik pendapatan & transaksi, ekspor CSV, kinerja tim, performa katalog, matriks RBAC, dan audit log.
- **PWA & Tema**: Dapat diinstal sebagai aplikasi **MOTOCRAFT** (manifest & service worker), mendukung Dark Mode & Light Mode berstandar kontras tinggi, serta halaman offline.

## Teknologi

- Next.js (App Router) & TypeScript
- Tailwind CSS
- Lucide React Icons
- Prisma Schema (PostgreSQL Ready)
- Progressive Web App (Web App Manifest & Service Worker)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` pada browser Anda.

## Build Produksi

```bash
npm run build
npm run start
```
