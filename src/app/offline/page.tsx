import React from "react";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function OfflinePage() {
  return (
    <main
      id="main-content"
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center space-y-6"
    >
      <BrandLogo size={40} layout="primary" />
      <div className="mc-panel p-8 max-w-md space-y-4">
        <div className="w-12 h-12 rounded-xl bg-amber/15 border border-amber/40 flex items-center justify-center mx-auto text-[color:var(--mc-amber-text)]">
          <WifiOff className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold">Anda Sedang Offline</h1>
        <p className="text-xs sm:text-sm text-muted leading-relaxed">
          Koneksi internet tidak tersedia. Halaman riwayat servis, invoice yang pernah dibuka, dan SOP resmi yang telah disinkronisasi tetap dapat diakses secara read-only. Booking, pembayaran, dan pembaruan stok memerlukan koneksi aktif.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link href="/portal" className="mc-btn-primary text-xs">
            Buka Portal Tersimpan
          </Link>
          <Link href="/" className="mc-btn-secondary text-xs">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
