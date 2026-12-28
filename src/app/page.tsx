import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bike,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { LandingCatalogPreview } from "@/components/LandingCatalogPreview";
import { ScrollReveal } from "@/components/ScrollReveal";
import { EDITORIAL_ARTICLES, STAFF_DIRECTORY } from "@/data/motocraft-data";
import { VEHICLE_MODELS } from "@/data/vehicle-models";

const FEATURED_BRANDS = [
  { label: "DUCATI", make: "Ducati", count: 12 },
  { label: "BMW MOTORRAD", make: "BMW Motorrad", count: 12 },
  { label: "KAWASAKI", make: "Kawasaki", count: 12 },
  { label: "APRILIA", make: "Aprilia", count: 12 },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1">
        {/* 1. Primary Hero Section — Generous vertical breathing space + Dual-Mode Ducati Shadow */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 pt-10 pb-14 lg:pt-14 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 mc-fade-in">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-bronze/45 bg-bronze/10 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-bronze" aria-hidden="true" />
                <span className="mc-eyebrow">Jati Motor Atelier (MOTOCRAFT) • PWA</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.06] tracking-tight text-ivory">
                ENGINEERED FOR PERFORMANCE.
                <span className="block text-bronze mt-1">BUILT FOR EVERY RIDE.</span>
              </h1>

              <p className="text-muted text-sm sm:text-base max-w-xl leading-relaxed mt-5">
                Platform bengkel spesialis motor premium{" "}
                <strong className="text-ivory">Jati Motor Atelier (MOTOCRAFT)</strong> untuk Ducati,
                BMW Motorrad, Kawasaki, dan Aprilia. Menyatukan booking servis terstruktur, katalog
                336 spare part terverifikasi kompatibilitas, pelacakan progres real-time, QA
                2-lapis, hingga Digital Service Passport.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <Link href="/portal?tab=booking" className="mc-btn-primary h-11 px-5 text-sm">
                  <Calendar className="w-4 h-4" />
                  <span>Jadwalkan Servis Sekarang</span>
                </Link>
                <Link href="/katalog" className="mc-btn-secondary h-11 px-5 text-sm">
                  <Search className="w-4 h-4" />
                  <span>Cek Kompatibilitas Sparepart</span>
                </Link>
              </div>
            </div>

            {/* 3 Strategic Trust Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[color:var(--mc-line)]">
              <div>
                <div className="font-bold text-xs text-ivory">Estimasi Wajib Disetujui</div>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Nol pekerjaan tambahan berbiaya tanpa persetujuan tercatat dari pemilik motor.
                </p>
              </div>
              <div>
                <div className="font-bold text-xs text-ivory">QA 2-Lapis Terukur</div>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Validasi kelengkapan SOP otomatis ditambah inspeksi fisik Kepala Mekanik.
                </p>
              </div>
              <div>
                <div className="font-bold text-xs text-ivory">Garansi 3×24 Jam</div>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Garansi pengerjaan transparan tertaut Work Order &amp; Invoice PDF resmi.
                </p>
              </div>
            </div>
          </div>

          {/* Right Hero Ducati Visual with Layered Realistic Shadow in BOTH Light & Dark Mode */}
          <div className="lg:col-span-6 mc-fade-in mc-stagger-2">
            <div className="ducati-hero-stage aspect-[16/11] sm:aspect-[16/10] lg:aspect-[16/11] w-full bg-[#12151a]">
              <img
                src="/images/motocraft/ducati_hero.jpg"
                alt="Ducati Panigale V4 di bengkel spesialis Jati Motor Atelier (MOTOCRAFT)"
                fetchPriority="high"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0f1115]/90 via-[#0f1115]/15 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 z-10">
                <div className="rounded-lg bg-[#0f1115]/90 backdrop-blur-sm border border-[#c29659]/50 px-4 py-2.5 text-[#f2efe9]">
                  <div className="font-display text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4aa6e]">
                    Live Workshop Capacity
                  </div>
                  <div className="text-xs font-bold mt-0.5">
                    4 Service Bay Aktif • Slot Terdekat Besok 09:00 WIB
                  </div>
                </div>
                <div className="rounded-lg bg-[#0f1115]/90 backdrop-blur-sm border border-white/15 px-3.5 py-2 text-right">
                  <div className="font-mono text-base font-bold text-[#62d4c8] tabular-nums">
                    96,4%
                  </div>
                  <div className="text-[10.5px] text-[#d5d2ca]">Lulus QA Pertama</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Distinctly Separated Secondary Brand Specialization Bar (Point 4) */}
        <section
          aria-label="Spesialis Merek Premium dan Kompatibel"
          className="border-y border-[color:var(--mc-line)] bg-surface/95 py-6 sm:py-7"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-0.5">
              <div className="mc-eyebrow">Spesialis Merek Premium &amp; Kompatibel</div>
              <p className="text-xs text-muted">
                {VEHICLE_MODELS.length} model produksi asli terhubung langsung ke cek kompatibilitas
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 sm:gap-x-10">
              {FEATURED_BRANDS.map((brand) => (
                <Link
                  key={brand.label}
                  href={`/katalog?make=${encodeURIComponent(brand.make)}`}
                  className="inline-flex items-baseline gap-2 font-display text-sm sm:text-base font-bold tracking-[0.16em] text-ivory hover:text-bronze transition-colors"
                >
                  <span>{brand.label}</span>
                  <span className="text-[11px] font-mono font-semibold text-muted tracking-normal">
                    ({brand.count})
                  </span>
                </Link>
              ))}
            </div>

            <Link
              href="/kendaraan"
              className="mc-btn-secondary h-9 px-3.5 text-xs self-start lg:self-auto"
            >
              <span>Lihat Kompatibilitas Model</span>
              <ArrowRight className="w-3.5 h-3.5 text-bronze" />
            </Link>
          </div>
        </section>

        {/* 3. Services, Compatibility & Membership Highlights */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 mc-panel mc-card-interactive overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:min-h-[210px] overflow-hidden">
                <img
                  src="/images/motocraft/workshop_garage.jpg"
                  alt="Fasilitas service bay presisi Jati Motor Atelier (MOTOCRAFT)"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="mc-eyebrow">Layanan Spesialis &amp; Fasilitas</div>
                  <h2 className="font-display text-lg font-bold text-ivory mt-1">
                    Servis Berkala, Desmo, Suspensi &amp; Diagnostik
                  </h2>
                  <p className="text-xs text-muted mt-2 leading-relaxed">
                    Setiap pengerjaan mengikuti Digital SOP pabrikan, torsi terkalibrasi, serta
                    dokumentasi foto sebelum–proses–sesudah di Digital Service Passport.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded text-[11px] font-medium bg-graphite text-ivory border border-[color:var(--mc-line)]">
                    Periodic &amp; Desmo
                  </span>
                  <span className="px-2.5 py-1 rounded text-[11px] font-medium bg-graphite text-ivory border border-[color:var(--mc-line)]">
                    Brake &amp; Ohlins Setup
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 mc-panel mc-card-interactive overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:min-h-[210px] overflow-hidden">
                <img
                  src="/images/motocraft/bmw_s1000rr.jpg"
                  alt="BMW S 1000 RR dengan cek kompatibilitas spare part"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="mc-eyebrow">Compatibility Checker</div>
                  <h2 className="font-display text-lg font-bold text-ivory mt-1">
                    48 Model Motor &amp; 336 SKU Part
                  </h2>
                  <p className="text-xs text-muted mt-2 leading-relaxed">
                    Cocokkan sparepart OEM, aftermarket, dan modifikasi berdasarkan pabrikan, model,
                    dan tahun produksi dengan pratinjau foto motor dinamis.
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Fitment Verified
                  </span>
                  <Link href="/katalog" className="text-xs font-bold text-bronze hover:underline">
                    Cek Motor →
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 mc-panel-subtle mc-card-interactive p-5 flex flex-col justify-between gap-4 border-bronze/40">
              <div>
                <div className="mc-eyebrow">Membership &amp; Live Chat</div>
                <h2 className="font-display text-lg font-bold text-ivory mt-1">
                  Bronze • Silver • Gold
                </h2>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Kumpulkan poin dari setiap transaksi lunas serta konsultasi cepat bersama asisten
                  interaktif &amp; staf teknis kami dengan dukungan lampiran foto/video.
                </p>
              </div>
              <div className="pt-3 border-t border-[color:var(--mc-line)] flex items-center justify-between text-xs">
                <Link
                  href="/portal?tab=chat"
                  className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--mc-teal-text)] hover:underline"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Live Chat
                </Link>
                <Link href="/portal?tab=loyalty" className="font-bold text-bronze hover:underline">
                  Detail Tier →
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* 4. Uniform-Height Landing Page Catalog Preview */}
        <ScrollReveal>
          <LandingCatalogPreview />
        </ScrollReveal>

        {/* 5. Specialist Team & Deep Editorial Guides */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 mc-panel p-6">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <div className="mc-eyebrow">Tim Ahli Jati Motor Atelier (MOTOCRAFT)</div>
                  <h2 className="font-display text-xl font-bold text-ivory mt-1">
                    Teknisi &amp; Operasional Profesional
                  </h2>
                </div>
                <Link href="/tim-ahli" className="text-xs font-bold text-bronze hover:underline shrink-0">
                  Lihat 8 Profil →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {STAFF_DIRECTORY.slice(0, 4).map((s) => (
                  <div key={s.id} className="mc-panel-subtle p-3.5 flex items-center gap-3.5">
                    <img
                      src={s.photoUrl}
                      alt={`Profil ${s.name} — ${s.role}`}
                      loading="lazy"
                      className="w-14 h-14 rounded-lg object-cover object-top border border-bronze/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-ivory truncate">{s.name}</div>
                      <div className="text-[11px] text-bronze font-semibold truncate">{s.role}</div>
                      <div className="text-[11px] text-muted mt-0.5 truncate">{s.specialization}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 mc-panel p-6">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <div className="mc-eyebrow">10 Artikel Teknis Mendalam</div>
                  <h2 className="font-display text-xl font-bold text-ivory mt-1">
                    Panduan Perawatan &amp; Modifikasi Aman
                  </h2>
                </div>
                <Link href="/panduan" className="text-xs font-bold text-bronze hover:underline shrink-0">
                  Baca Semua →
                </Link>
              </div>
              <div className="space-y-3">
                {EDITORIAL_ARTICLES.slice(0, 3).map((a) => (
                  <Link
                    key={a.id}
                    href={`/panduan?article=${a.slug}`}
                    className="mc-panel-subtle p-3 flex items-center gap-3.5 hover:border-bronze transition-colors"
                  >
                    <img
                      src={a.coverImage}
                      alt={a.title}
                      loading="lazy"
                      className="w-24 h-16 rounded-md object-cover object-center shrink-0 border border-[color:var(--mc-line)]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-bronze font-semibold">
                        {a.category} • {a.readingTime}
                      </div>
                      <div className="font-bold text-xs text-ivory mt-0.5 line-clamp-1">
                        {a.title}
                      </div>
                      <div className="text-[11.5px] text-muted line-clamp-1 mt-0.5">{a.excerpt}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* 6. Direct Role Ecosystem Entry Strip */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 pt-2">
            <div className="mc-panel-subtle p-6 flex flex-wrap items-center justify-between gap-4 border-bronze/35">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-bronze/15 border border-bronze/40 flex items-center justify-center text-bronze shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-base text-ivory">
                    Akses Terpisah Berbasis Peran — Jati Motor Atelier (MOTOCRAFT)
                  </div>
                  <p className="text-xs text-muted mt-0.5 max-w-2xl">
                    Pelanggan, Admin, Mekanik, Kepala Mekanik, Kasir, dan Owner masing-masing
                    memiliki dashboard, navigasi, serta batas kewenangan data yang terpisah ketat.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/portal" className="mc-btn-primary h-10 text-xs">
                  <Award className="w-3.5 h-3.5" /> Portal Pelanggan
                </Link>
                <Link href="/kendaraan" className="mc-btn-secondary h-10 text-xs">
                  <Bike className="w-3.5 h-3.5 text-bronze" /> 48 Model Motor
                </Link>
                <Link href="/masuk" className="mc-btn-secondary h-10 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-bronze" /> Masuk / Pilih Role
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </main>

      <PublicFooter />
    </div>
  );
}
