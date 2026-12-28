"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Pause, Phone, Play } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function PublicFooter() {
  const [motionPaused, setMotionPaused] = useState(false);

  return (
    <footer className="no-print relative overflow-hidden border-t border-[color:var(--mc-line)] bg-surface mt-16">
      {/* Subtle Rotating Motorcycle Wheel & Interlocking Mechanical Gear Accent (Light & Dark balanced) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-10 -bottom-14 sm:-right-6 sm:-bottom-12 opacity-[0.12] dark:opacity-[0.1] text-bronze"
      >
        <svg
          width="250"
          height="250"
          viewBox="0 0 220 220"
          fill="none"
          className={`w-40 h-40 sm:w-60 sm:h-60 mc-gear-spin-slow ${
            motionPaused ? "mc-gear-paused" : ""
          }`}
        >
          {/* Outer Motorcycle Rim & Gear Teeth */}
          <circle cx="110" cy="110" r="94" stroke="currentColor" strokeWidth="5" strokeDasharray="11 9" />
          <circle cx="110" cy="110" r="80" stroke="currentColor" strokeWidth="6" />
          <circle cx="110" cy="110" r="64" stroke="currentColor" strokeWidth="2" />
          <circle cx="110" cy="110" r="24" stroke="currentColor" strokeWidth="4.5" />
          <circle cx="110" cy="110" r="9" fill="currentColor" />
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
            <line
              key={deg}
              x1="110"
              y1="86"
              x2="110"
              y2="34"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${deg} 110 110)`}
            />
          ))}
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-36 bottom-20 hidden md:block opacity-[0.09] text-ivory"
      >
        <svg
          width="112"
          height="112"
          viewBox="0 0 120 120"
          fill="none"
          className={`mc-gear-spin-reverse ${motionPaused ? "mc-gear-paused" : ""}`}
        >
          <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="8" strokeDasharray="9 8" />
          <circle cx="60" cy="60" r="31" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="12" stroke="currentColor" strokeWidth="3.5" />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 text-xs">
        {/* Col 1: Tentang Jati Motor Atelier (MOTOCRAFT) */}
        <div className="lg:col-span-4 space-y-3.5">
          <BrandLogo size={30} withTagline />
          <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-bronze">
            Jati Motor Atelier (MOTOCRAFT) • Bengkel Motor Premium
          </div>
          <p className="text-muted max-w-md leading-relaxed">
            Atelier perawatan dan penyediaan sparepart terverifikasi untuk Ducati, BMW Motorrad,
            Kawasaki, dan Aprilia. Mengedepankan transparansi estimasi, kualitas kerja presisi
            berstandar QA 2-lapis, serta dokumentasi riwayat servis digital.
          </p>
        </div>

        {/* Col 2: Layanan & Perawatan */}
        <div className="lg:col-span-2 space-y-2.5">
          <div className="mc-eyebrow">Layanan &amp; Perawatan</div>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/portal?tab=booking" className="hover:text-ivory transition-colors">
                Booking Servis &amp; QR Check-In
              </Link>
            </li>
            <li>
              <Link href="/kendaraan" className="hover:text-ivory transition-colors">
                Database Model Kendaraan
              </Link>
            </li>
            <li>
              <Link href="/portal?tab=tracking" className="hover:text-ivory transition-colors">
                Pelacakan Progres &amp; Estimasi
              </Link>
            </li>
            <li>
              <Link href="/portal?tab=passport" className="hover:text-ivory transition-colors">
                Service Passport &amp; Garansi 3×24 Jam
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Katalog Spare Part */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="mc-eyebrow">Katalog Spare Part</div>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/katalog?type=Genuine+OEM" className="hover:text-ivory transition-colors">
                Spare Part Genuine OEM
              </Link>
            </li>
            <li>
              <Link href="/katalog?type=Aftermarket" className="hover:text-ivory transition-colors">
                Spare Part Aftermarket Resmi
              </Link>
            </li>
            <li>
              <Link href="/katalog?type=Modifikasi" className="hover:text-ivory transition-colors">
                Part Modifikasi Khusus Pabrikan
              </Link>
            </li>
            <li>
              <Link href="/katalog" className="hover:text-ivory transition-colors">
                Motorcycle Compatibility Checker
              </Link>
            </li>
            <li>
              <Link href="/panduan" className="hover:text-ivory transition-colors">
                Artikel &amp; Panduan Perawatan
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Pusat Bantuan & Kontak */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="mc-eyebrow">Pusat Bantuan &amp; Kontak</div>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/portal?tab=chat" className="hover:text-ivory transition-colors">
                Live Chat &amp; Konsultasi Teknis
              </Link>
            </li>
            <li>
              <Link href="/tim-ahli" className="hover:text-ivory transition-colors">
                Tim Ahli &amp; Fasilitas Bengkel
              </Link>
            </li>
            <li>
              <Link href="/verifikasi" className="hover:text-ivory transition-colors">
                Verifikasi QR Invoice &amp; Booking
              </Link>
            </li>
            <li className="pt-1.5 flex items-start gap-2 text-muted">
              <MapPin className="w-3.5 h-3.5 text-bronze shrink-0 mt-0.5" />
              <span>Jl. Kemang Selatan Raya No. 88, Jakarta Selatan</span>
            </li>
            <li className="flex items-center gap-2 text-muted">
              <Clock className="w-3.5 h-3.5 text-bronze shrink-0" />
              <span>Senin–Sabtu, 08:30–17:30 WIB (4 Service Bay)</span>
            </li>
            <li className="flex items-center gap-2 text-muted">
              <Phone className="w-3.5 h-3.5 text-bronze shrink-0" />
              <span className="font-mono">+62 21-7190-4400</span>
            </li>
            <li className="flex items-center gap-2 text-muted">
              <Mail className="w-3.5 h-3.5 text-bronze shrink-0" />
              <span className="font-mono">layanan@jatimotoratelier.id</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright & Motion Accessibility Control */}
      <div className="relative z-10 border-t border-[color:var(--mc-line)] py-4 px-4 sm:px-8 lg:px-10 max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-muted">
        <span>
          © {new Date().getFullYear()}{" "}
          <strong className="text-ivory">Jati Motor Atelier (MOTOCRAFT)</strong>. Seluruh hak cipta
          dilindungi.
        </span>
        <div className="flex items-center gap-3">
          <span>Aplikasi PWA MOTOCRAFT • Karya Berdua Official</span>
          <button
            type="button"
            onClick={() => setMotionPaused((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[color:var(--mc-line)] text-[10.5px] text-muted hover:text-ivory hover:border-bronze transition-colors"
            aria-label={motionPaused ? "Jalankan animasi roda latar" : "Hentikan animasi roda latar"}
          >
            {motionPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{motionPaused ? "Putar Roda" : "Jeda Roda"}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
