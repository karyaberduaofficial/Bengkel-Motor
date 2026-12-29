import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bike,
  Calendar,
  CheckCircle2,
  Droplets,
  Gauge,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { LandingCatalogPreview } from "@/components/LandingCatalogPreview";
import { ScrollReveal } from "@/components/ScrollReveal";
import { EDITORIAL_ARTICLES, STAFF_DIRECTORY } from "@/data/motocraft-data";
import { FULL_CATALOG_PRODUCTS } from "@/data/catalog-products";
import { INITIAL_DETAILING_SERVICES } from "@/data/detailing-services";
import { VEHICLE_MODELS } from "@/data/vehicle-models";
import { formatIdr } from "@/lib/format";

const FEATURED_BRANDS = [
  { label: "DUCATI", make: "Ducati", count: 12 },
  { label: "BMW MOTORRAD", make: "BMW Motorrad", count: 12 },
  { label: "KAWASAKI", make: "Kawasaki", count: 12 },
  { label: "APRILIA", make: "Aprilia", count: 12 },
] as const;

export default function HomePage() {
  const featuredDetailing = [
    INITIAL_DETAILING_SERVICES[0],
    INITIAL_DETAILING_SERVICES[3],
    INITIAL_DETAILING_SERVICES[5],
    INITIAL_DETAILING_SERVICES[4],
  ];

  const mechanicCount = STAFF_DIRECTORY.filter((s) => s.staffCategory === "mechanic").length;
  const detailingStaffCount = STAFF_DIRECTORY.filter((s) => s.staffCategory === "detailing").length;

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1">
        {/* 1. Primary Hero Section — Sporty Big-Bike Atelier with Enlarged Ducati Centerpiece & Dual-Mode Shadow */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 pt-8 pb-14 lg:pt-12 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Typography & Strategic Actions (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-7 mc-fade-in">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-bronze/45 bg-bronze/10 mb-5">
                <span className="w-2 h-2 rounded-full bg-bronze" aria-hidden="true" />
                <span className="mc-eyebrow">Jati Motor Atelier (MOTOCRAFT) • Big Bike Studio</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[52px] font-bold leading-[1.04] tracking-tight text-ivory mc-text-reveal">
                ENGINEERED FOR
                <span className="block text-bronze mt-1">PERFORMANCE.</span>
                <span className="block text-2xl sm:text-3xl font-semibold text-ivory/90 mt-2">
                  PRECISION WORKSHOP &amp; DETAILING.
                </span>
              </h1>

              <p className="text-muted text-sm sm:text-[15px] max-w-xl leading-relaxed mt-5">
                Bengkel spesialis motor sport &amp; big bike{" "}
                <strong className="text-ivory">Jati Motor Atelier (MOTOCRAFT)</strong> untuk Ducati,
                BMW Motorrad, Kawasaki, dan Aprilia. Mengintegrasikan servis berkala presisi,
                katalog {FULL_CATALOG_PRODUCTS.length} spare part terverifikasi, Detailing &amp; Coating Studio, hingga Riwayat
                Servis &amp; Digital Service Passport.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <Link href="/portal?tab=booking" className="mc-btn-primary h-11 px-5 text-sm">
                  <Calendar className="w-4 h-4" />
                  <span>Booking Servis</span>
                </Link>
                <Link href="/katalog" className="mc-btn-secondary h-11 px-4 text-sm">
                  <Search className="w-4 h-4 text-bronze" />
                  <span>Katalog &amp; Fitment</span>
                </Link>
                <Link href="/layanan" className="mc-btn-secondary h-11 px-4 text-sm">
                  <Sparkles className="w-4 h-4 text-bronze" />
                  <span>Detailing Studio</span>
                </Link>
              </div>
            </div>

            {/* 3 Architectural Trust Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[color:var(--mc-line)]">
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-bronze">01 • TRANSPARAN</div>
                <div className="font-bold text-xs text-ivory">Estimasi Disetujui</div>
                <p className="text-[11.5px] text-muted leading-relaxed">
                  Nol biaya tambahan tanpa konfirmasi &amp; persetujuan resmi pemilik motor.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-bronze">02 • PRESISI</div>
                <div className="font-bold text-xs text-ivory">QA 2-Lapis &amp; 12 Mekanik</div>
                <p className="text-[11.5px] text-muted leading-relaxed">
                  3 mekanik spesialis per pabrikan + inspeksi fisik akhir Kepala Mekanik.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-bronze">03 • TERPERCAYA</div>
                <div className="font-bold text-xs text-ivory">Riwayat &amp; Garansi</div>
                <p className="text-[11.5px] text-muted leading-relaxed">
                  Riwayat servis permanen, garansi 3×24 jam, dan PDF Invoice ber-QR valid.
                </p>
              </div>
            </div>
          </div>

          {/* Right Enlarged Hero Ducati Visual — Seamless Image Fade / Gradient Mask + Natural Directional Shadow */}
          <div className="lg:col-span-7 mc-fade-in mc-stagger-2">
            <div className="ducati-hero-wrapper relative pb-5">
              {/* Top Floating Spec Pill (positioned cleanly outside the gradient mask so text stays 100% crisp) */}
              <div className="relative z-20 flex items-center justify-between gap-2 mb-2.5 px-1">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface/90 backdrop-blur-md border border-bronze/45 text-[11px] font-mono font-bold text-ivory shadow-sm">
                  <Gauge className="w-3.5 h-3.5 text-bronze" />
                  DUCATI PANIGALE V4 • BIG BIKE STUDIO
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface/90 backdrop-blur-md border border-[color:var(--mc-line)] text-[11px] font-mono font-semibold text-[color:var(--mc-teal-text)] shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 16 Spesialis Aktif
                </span>
              </div>

              {/* Unclipped Visual Stage: Studio Backlight + Natural Elliptical Ground Contact Shadow + Drop-Shadowed Gradient-Masked Motorcycle */}
              <div className="relative">
                {/* Ambient directional studio backlight */}
                <div aria-hidden="true" className="ducati-hero-backlight" />

                {/* Elliptical contact ground shadow aligned beneath motorcycle stance */}
                <div aria-hidden="true" className="ducati-hero-ground-shadow" />

                {/* Drop-shadow wrapper around the feathered gradient-masked image (follows masked contour, never a hard box!) */}
                <div className="ducati-hero-drop-wrap">
                  <div className="ducati-hero-fade-mask aspect-[16/10] sm:aspect-[16/9.6] lg:min-h-[455px] w-full">
                    <img
                      src="/images/motocraft/ducati_hero.jpg"
                      alt="Ducati Panigale V4 — Flagship Superbike di Jati Motor Atelier (MOTOCRAFT)"
                      fetchPriority="high"
                      className="w-full h-full object-cover object-center scale-[1.03]"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Workshop Capacity Strip (cleanly positioned BELOW the gradient mask so the Ducati fade & ground shadow stay 100% unobstructed!) */}
              <div className="relative z-20 mt-2.5 mx-1 sm:mx-2 flex flex-wrap items-center justify-between gap-3">
                <div className="rounded-xl bg-surface border border-bronze/45 px-4 py-2.5 shadow-md">
                  <div className="font-display text-[10px] font-bold tracking-[0.14em] uppercase text-bronze">
                    Flagship Big Bike Workshop &amp; Detailing Studio
                  </div>
                  <div className="text-xs sm:text-[13px] font-bold text-ivory mt-0.5">
                    4 Service Bay + 2 Detailing Bay • Slot Terdekat 09:00 WIB
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="rounded-xl bg-surface border border-[color:var(--mc-line)] px-3.5 py-2 text-right shadow-md">
                    <div className="font-mono text-sm sm:text-base font-bold text-[color:var(--mc-teal-text)] tabular-nums">
                      96,4%
                    </div>
                    <div className="text-[10px] text-muted">Lulus QA Pertama</div>
                  </div>
                  <div className="hidden sm:block rounded-xl bg-surface border border-[color:var(--mc-line)] px-3.5 py-2 text-right shadow-md">
                    <div className="font-mono text-sm sm:text-base font-bold text-bronze tabular-nums">
                      {FULL_CATALOG_PRODUCTS.length}+
                    </div>
                    <div className="text-[10px] text-muted">SKU Part Resmi</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Distinctly Separated Secondary Brand Specialization Strip */}
        <section
          aria-label="Spesialis Merek Premium dan Kompatibel"
          className="border-y border-[color:var(--mc-line)] bg-surface/90 backdrop-blur-sm py-6 sm:py-7"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-0.5">
              <div className="mc-eyebrow">Spesialis Merek Premium &amp; Kompatibel</div>
              <p className="text-xs text-muted">
                {VEHICLE_MODELS.length} model produksi asli • 3 mekanik spesialis per pabrikan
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

        {/* 3. Core Ecosystem Highlights */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 mc-panel mc-card-interactive overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:min-h-[220px] overflow-hidden">
                <img
                  src="/images/motocraft/workshop_garage.jpg"
                  alt="Fasilitas service bay presisi Jati Motor Atelier (MOTOCRAFT)"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="mc-eyebrow">Servis Mekanikal &amp; Diagnostik</div>
                  <h2 className="font-display text-lg font-bold text-ivory mt-1">
                    Servis Berkala, Desmo, Suspensi &amp; ECU
                  </h2>
                  <p className="text-xs text-muted mt-2 leading-relaxed">
                    Dikerjakan oleh {mechanicCount} mekanik spesialis pabrikan dengan Digital SOP,
                    kunci torsi terkalibrasi, serta dokumentasi foto sebelum–sesudah di Riwayat Servis.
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
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:min-h-[220px] overflow-hidden">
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
                    {VEHICLE_MODELS.length} Model Motor &amp; {FULL_CATALOG_PRODUCTS.length} SKU Part
                  </h2>
                  <p className="text-xs text-muted mt-2 leading-relaxed">
                    Cocokkan spare part OEM, aftermarket, dan modifikasi berdasarkan model &amp;
                    tahun produksi dengan pratinjau foto motor HD dinamis.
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
                <div className="mc-eyebrow">Riwayat Servis &amp; Live Chat AI</div>
                <h2 className="font-display text-lg font-bold text-ivory mt-1">
                  Track Record Permanen &amp; Konsultasi Cepat
                </h2>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Pantau riwayat servis &amp; detailing setiap motor Anda, hasil QA Kepala Mekanik,
                  serta konsultasi katalog langsung di Live Chat.
                </p>
              </div>
              <div className="pt-3 border-t border-[color:var(--mc-line)] flex items-center justify-between text-xs">
                <Link
                  href="/portal?tab=history"
                  className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--mc-teal-text)] hover:underline"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Riwayat Servis
                </Link>
                <Link href="/portal?tab=chat" className="font-bold text-bronze hover:underline">
                  Live Chat →
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* 4. New Dedicated Motorcycle Detailing & Treatment Studio Spotlight (Point 9) */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <div className="mc-eyebrow inline-flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5" /> Detailing &amp; Treatment Studio • 11 Layanan
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-ivory">
                  Cuci Motor Premium, Detailing, Coating &amp; PPF
                </h2>
                <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl">
                  Ditangani khusus oleh {detailingStaffCount} spesialis detailing &amp; proteksi
                  estetika big bike—terpisah dari pengerjaan mesin dengan invoice layanan tersendiri.
                </p>
              </div>
              <Link href="/layanan" className="mc-btn-primary h-10 px-4 text-xs">
                <span>Lihat 11 Layanan Detailing</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredDetailing.map((svc) => (
                <article
                  key={svc.id}
                  className="group mc-panel mc-card-interactive overflow-hidden flex flex-col h-full"
                >
                  <div className="relative aspect-[4/3] w-full bg-obsidian border-b border-[color:var(--mc-line)] overflow-hidden">
                    <img
                      src={svc.imageUrl}
                      alt={svc.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-[#0d1016]/90 text-[#f4f1eb] border border-[#c79a5b]/50 backdrop-blur-sm">
                      {svc.category}
                    </span>
                  </div>
                  <div className="p-4.5 p-5 flex-1 flex flex-col">
                    <div className="text-[11px] font-mono text-bronze font-semibold">
                      Est. {svc.estimatedDuration}
                    </div>
                    <h3 className="font-display font-bold text-base text-ivory mt-1 line-clamp-2 min-h-[2.75rem]">
                      {svc.name}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed mt-1.5 line-clamp-2 min-h-[2.25rem]">
                      {svc.description}
                    </p>
                    <div className="mt-auto pt-4 border-t border-[color:var(--mc-line)] space-y-2.5">
                      <div className="font-mono font-bold text-sm text-ivory tabular-nums">
                        {svc.priceMode === "starting_from"
                          ? `Mulai ${formatIdr(svc.priceMin)}`
                          : `${formatIdr(svc.priceMin)}–${formatIdr(svc.priceMax || svc.priceMin)}`}
                      </div>
                      <Link
                        href={`/layanan?service=${encodeURIComponent(svc.slug)}`}
                        className="mc-btn-secondary w-full h-9 text-xs"
                      >
                        Detail &amp; Booking Treatment
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* 5. Uniform-Height Landing Page Catalog Preview */}
        <ScrollReveal>
          <LandingCatalogPreview />
        </ScrollReveal>

        {/* 6. Specialist Team (21 Profiles) & Deep Editorial Guides */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 mc-panel p-6">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <div className="mc-eyebrow">
                    Tim Ahli • {mechanicCount} Mekanik + {detailingStaffCount} Detailing
                  </div>
                  <h2 className="font-display text-xl font-bold text-ivory mt-1">
                    Spesialis Pabrikan &amp; Detailing Studio
                  </h2>
                </div>
                <Link href="/tim-ahli" className="text-xs font-bold text-bronze hover:underline shrink-0">
                  Lihat {STAFF_DIRECTORY.length} Profil →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  STAFF_DIRECTORY.find((s) => s.id === "stf-1")!,
                  STAFF_DIRECTORY.find((s) => s.id === "stf-duc-1")!,
                  STAFF_DIRECTORY.find((s) => s.id === "stf-2")!,
                  STAFF_DIRECTORY.find((s) => s.id === "stf-det-2")!,
                ].map((s) => (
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
                      <div className="text-[11px] text-muted mt-0.5 truncate">{s.department}</div>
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

        {/* 7. Direct Role Ecosystem Entry Strip */}
        <ScrollReveal>
          <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 pt-2">
            <div className="mc-panel-subtle p-6 flex flex-wrap items-center justify-between gap-4 border-bronze/35">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-bronze/15 border border-bronze/40 flex items-center justify-center text-bronze shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-base text-ivory">
                    Ekosistem Terintegrasi 6 Peran RBAC — Jati Motor Atelier (MOTOCRAFT)
                  </div>
                  <p className="text-xs text-muted mt-0.5 max-w-2xl">
                    Pelanggan, Admin, 12 Mekanik Pabrikan &amp; 4 Spesialis Detailing, Kepala
                    Mekanik, Kasir, dan Owner bekerja dalam satu alur kerja terverifikasi.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/portal" className="mc-btn-primary h-10 text-xs">
                  <Award className="w-3.5 h-3.5" /> Portal Pelanggan
                </Link>
                <Link href="/layanan" className="mc-btn-secondary h-10 text-xs">
                  <Droplets className="w-3.5 h-3.5 text-bronze" /> Detailing &amp; Treatment
                </Link>
                <Link href="/kendaraan" className="mc-btn-secondary h-10 text-xs">
                  <Bike className="w-3.5 h-3.5 text-bronze" /> 48 Model Motor
                </Link>
                <Link href="/masuk" className="mc-btn-secondary h-10 text-xs">
                  <MessageSquare className="w-3.5 h-3.5 text-bronze" /> Masuk / Pilih Role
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
