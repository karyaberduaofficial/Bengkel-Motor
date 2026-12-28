# MOTOCRAFT — Premium Motorcycle Workshop PWA

Aplikasi Progressive Web App (PWA) untuk ekosistem bengkel motor premium yang menghubungkan pelanggan dan operasional bengkel dalam satu platform terpadu.

## Fitur Utama

- **Website Publik**: Landing page editorial, layanan bengkel, katalog sparepart dengan filter kategori dropdown & cek kompatibilitas motor, panduan berkendara, profil tim spesialis tersertifikasi, serta informasi fasilitas bengkel.
- **Portal Pelanggan (PWA)**: Dashboard pelanggan, manajemen garasi multi-motor, booking servis & QR check-in, reservasi sparepart, tracking servis 10 tahap, persetujuan estimasi, Digital Service Passport, klaim garansi pengerjaan 3×24 jam, invoice A4 siap cetak/PDF, pengingat servis, loyalty & rewards, serta Live Chat dengan asisten informasi.
- **Portal Manajemen Bengkel**: Kalender booking & vehicle intake custody (Admin), matriks penugasan mekanik berbasis jam kerja & QA 2-lapis (Kepala Mekanik), workbench & Digital SOP (Mekanik), inventaris transaksional & Kasir/POS, serta analitik eksekutif, RBAC, dan log audit (Owner).
- **PWA & Tema**: Dapat diinstal sebagai aplikasi mandiri, mendukung Dark Mode (default) dan Light Mode, serta tampilan offline read-only.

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
