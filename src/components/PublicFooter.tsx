import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function PublicFooter() {
  return (
    <footer className="no-print border-t border-slate/60 bg-surface mt-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
        <div className="md:col-span-2 space-y-3">
          <BrandLogo size={30} withTagline />
          <p className="text-muted max-w-md leading-relaxed">
            Ekosistem bengkel spesialis motor premium untuk Kawasaki, Aprilia, Ducati, BMW Motorrad, dan merek kompatibel. Menghubungkan pengalaman pelanggan transparan, operasional bengkel presisi, serta QA 2-lapis berstandar tinggi.
          </p>
          <p className="text-[11px] text-muted">
            Jam Operasional: Senin–Sabtu 08:30–17:30 WIB • 4 Service Bay Standar Pabrikan • Jakarta Selatan
          </p>
        </div>

        <div className="space-y-2">
          <div className="mc-eyebrow">Ekosistem PWA</div>
          <ul className="space-y-1.5 text-muted">
            <li><Link href="/katalog" className="hover:text-ivory">Katalog Sparepart &amp; Fitment</Link></li>
            <li><Link href="/portal" className="hover:text-ivory">Portal Pelanggan &amp; Garasi Saya</Link></li>
            <li><Link href="/portal?tab=booking" className="hover:text-ivory">Booking Servis &amp; QR Check-In</Link></li>
            <li><Link href="/manajemen" className="hover:text-ivory">Portal Manajemen Operasional</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <div className="mc-eyebrow">Kepercayaan &amp; Kebijakan</div>
          <ul className="space-y-1.5 text-muted">
            <li><Link href="/tim-ahli" className="hover:text-ivory">Tim Ahli &amp; Sertifikasi</Link></li>
            <li><Link href="/panduan" className="hover:text-ivory">10+ Panduan Berkendara Terreview</Link></li>
            <li><Link href="/portal?tab=passport" className="hover:text-ivory">Garansi Pengerjaan 3×24 Jam</Link></li>
            <li><Link href="/masuk" className="hover:text-ivory">Privasi Data (UU PDP) &amp; Sesi</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate/50 py-4 px-4 sm:px-8 max-w-[1440px] mx-auto flex flex-wrap justify-between gap-2 text-[11px] text-muted">
        <span>© {new Date().getFullYear()} MOTOCRAFT Workshop Ecosystem. Seluruh hak cipta dilindungi.</span>
        <span>Karya Berdua Official • Progressive Web App</span>
      </div>
    </footer>
  );
}
