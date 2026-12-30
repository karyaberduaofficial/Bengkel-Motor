import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Droplets,
  Gauge,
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
        {/* 1. Primary Hero Section — Dominant Enlarged Ducati Centerpiece & Theme-Calibrated Gradient Mask */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 pt-5 pb-14 lg:pt-8 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 xl:gap-8 items-center">
          {/* Left Typography & Strategic Actions (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-7 mc-fade-in">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-bronze/45 bg-bronze/10 mb-5 mc-fade-in mc-light-sweep">
                <span className="w-2 h-2 rounded-full bg-bronze mc-pulse-glow" aria-hidden="true" />
                <span className="mc-eyebrow">Jati Motor Atelier (MOTOCRAFT) • Big Bike Studio</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[52px] font-bold leading-[1.04] tracking-tight text-ivory mc-text-reveal mc-stagger-1">
                ENGINEERED FOR
                <span className="block text-bronze mc-shimmer-text mt-1">PERFORMANCE.</span>
                <span className="block text-2xl sm:text-3xl font-semibold text-ivory/90 mt-2">
                  PRECISION WORKSHOP &amp; DETAILING.
                </span>
              </h1>

              <p className="text-muted text-sm sm:text-[15px] max-w-xl leading-relaxed mt-5 mc-fade-in mc-stagger-2">
                Bengkel spesialis motor sport &amp; big bike{" "}
                <strong className="text-ivory">Jati Motor Atelier (MOTOCRAFT)</strong> untuk Ducati,
                BMW Motorrad, Kawasaki, dan Aprilia. Mengintegrasikan servis berkala presisi,
                katalog {FULL_CATALOG_PRODUCTS.length} spare part terverifikasi, Detailing &amp; Coating Studio, hingga Riwayat
                Servis &amp; Digital Service Passport.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7 mc-fade-in mc-stagger-3">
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[color:var(--mc-line)] mc-catalog-grid-stagger">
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

          {/* Right Enlarged & Commanding Hero Ducati Visual — Native 4:3 Ratio + Theme-Specific Organic Contour Mask */}
          <div className="lg:col-span-7 mc-fade-in mc-stagger-2">
            <div className="ducati-hero-wrapper relative pb-2 lg:-mr-2 xl:-mr-6">
              {/* Top Floating Spec Pill (positioned cleanly outside the gradient mask so text stays 100% crisp) */}
              <div className="relative z-20 flex items-center justify-between gap-2 mb-2 px-1">
                <span className="mc-light-sweep inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface/90 backdrop-blur-md border border-bronze/45 text-[11px] font-mono font-bold text-ivory shadow-sm">
                  <Gauge className="w-3.5 h-3.5 text-bronze" />
                  DUCATI PANIGALE V4 S • BIG BIKE STUDIO
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface/90 backdrop-blur-md border border-[color:var(--mc-line)] text-[11px] font-mono font-semibold text-[color:var(--mc-teal-text)] shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 mc-pulse-glow" /> 16 Spesialis Aktif
                </span>
              </div>

              {/* Unclipped Enlarged Visual Stage: Breathing Ambient Glow + Natural Dual-Tire Contact Shadow + Seamless Contour-Masked Motorcycle */}
              <div className="relative">
                {/* Ambient directional studio backlight synced with theme */}
                <div aria-hidden="true" className="ducati-hero-backlight mc-hero-glow-breathe" />

                {/* Elliptical contact ground shadow aligned strictly beneath the motorcycle tire stance */}
                <div aria-hidden="true" className="ducati-hero-ground-shadow" />

                {/* Unframed enlarged 4:3 motorcycle stage: outer soft floor fade + inner theme-specific contour mask */}
                <div className="ducati-hero-drop-wrap">
                  <div className="ducati-hero-bottom-fade aspect-[4/3] w-full max-w-[920px] mx-auto">
                    <div className="ducati-hero-fade-mask w-full h-full">
                      <img
                        src="/images/motocraft/ducati_panigale_v4_hero.jpg"
                        alt="Ducati Panigale V4 S Tricolore — Flagship Superbike di Jati Motor Atelier (MOTOCRAFT)"
                        width={1400}
                        height={1050}
                        fetchPriority="high"
                        className="ducati-hero-bike-img w-full h-full object-cover object-[50%_55%] scale-[1.16] sm:scale-[1.2] lg:scale-[1.23] mc-hero-bike-reveal"
                      />
                      <div aria-hidden="true" className="ducati-hero-edge-blend" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Workshop Capacity Strip (cleanly positioned BELOW the gradient mask so the Ducati fade & ground shadow stay 100% unobstructed!) */}
              <div className="relative z-20 mt-1.5 mx-1 sm:mx-2 flex flex-wrap items-center justify-between gap-3">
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
        <ScrollReveal variant="clip-reveal">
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
        <ScrollReveal variant="blur-focus">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mc-catalog-grid-stagger">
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
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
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
        <ScrollReveal variant="scale">
          <LandingCatalogPreview />
        </ScrollReveal>

        {/* 6. Specialist Team (21 Profiles) & Deep Editorial Guides */}
        <ScrollReveal variant="fade-up">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mc-catalog-grid-stagger">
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
              <div className="space-y-3 mc-catalog-grid-stagger">
                {EDITORIAL_ARTICLES.slice(0, 3).map((a) => (
                  <Link
                    key={a.id}
                    href={`/panduan?article=${a.slug}`}
                    className="group mc-panel-subtle mc-card-interactive p-3 flex items-center gap-3.5 hover:border-bronze"
                  >
                    <img
                      src={a.coverImage}
                      alt={a.title}
                      loading="lazy"
                      className="w-24 h-16 rounded-md object-cover object-center shrink-0 border border-[color:var(--mc-line)] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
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

        {/* 7. Customer-Facing Editorial Flagship Section: Precision Service. Premium Performance. */}
        <ScrollReveal variant="blur-focus">
          <section
            aria-labelledby="precision-performance-heading"
            className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 pt-6 pb-4"
          >
            <div className="mc-panel overflow-hidden border-bronze/40 p-6 sm:p-8 lg:p-10 space-y-8">
              {/* Editorial Header */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[color:var(--mc-line)]">
                <div className="lg:col-span-7 space-y-2.5 mc-slide-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-bronze/45 bg-bronze/10">
                    <Sparkles className="w-3.5 h-3.5 text-bronze" />
                    <span className="mc-eyebrow">Premium Motorcycle Care &amp; Performance</span>
                  </div>
                  <h2
                    id="precision-performance-heading"
                    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ivory leading-[1.08]"
                  >
                    Precision Service.{" "}
                    <span className="text-bronze mc-shimmer-text">Premium Performance.</span>
                  </h2>
                  <p className="text-sm sm:text-[15px] text-muted leading-relaxed max-w-2xl">
                    Perawatan, perbaikan, dan peningkatan performa motor premium dengan pengerjaan
                    presisi, teknisi berpengalaman, serta standar layanan yang mengutamakan kualitas.
                  </p>
                </div>

                <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3 mc-slide-right">
                  <Link href="/portal?tab=booking" className="mc-btn-primary h-11 px-5 text-xs sm:text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>Jadwalkan Perawatan</span>
                  </Link>
                  <Link href="/katalog" className="mc-btn-secondary h-11 px-4 text-xs sm:text-sm">
                    <Search className="w-4 h-4 text-bronze" />
                    <span>Eksplorasi Katalog Part</span>
                  </Link>
                </div>
              </div>

              {/* Asymmetric Editorial Mosaic: Featured Atelier Showcase + 5 Core Excellence Pillars */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Featured Visual Story Card (Left 5 cols) */}
                <article className="lg:col-span-5 group relative rounded-xl overflow-hidden border border-[color:var(--mc-line)] bg-obsidian flex flex-col justify-between min-h-[380px] mc-card-interactive">
                  <div className="relative h-60 sm:h-72 w-full overflow-hidden">
                    <img
                      src="/images/motocraft/workshop_garage.jpg"
                      alt="Atelier pengerjaan presisi motor premium Jati Motor Atelier (MOTOCRAFT)"
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0d1016] via-[#0d1016]/25 to-transparent"
                    />
                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[10.5px] font-mono font-bold bg-[#0d1016]/85 text-[#dab074] border border-[#c79a5b]/50 backdrop-blur-sm">
                        STANDAR ATELIER PRESISI
                      </span>
                    </div>
                  </div>

                  <div className="p-6 bg-surface flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-display text-xl font-bold text-ivory leading-snug">
                          Standar Pengerjaan Pabrikan untuk Setiap Kilometer Berkendara
                        </h3>
                        <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                          Setiap motor yang masuk ke <strong className="text-ivory">Jati Motor Atelier (MOTOCRAFT)</strong>{" "}
                          ditangani dengan kunci torsi terkalibrasi, alat diagnostik khusus pabrikan,
                          dokumentasi foto transparan, dan inspeksi kualitas berlapis sebelum serah terima.
                        </p>
                      </div>

                      <ul className="space-y-2.5 pt-2 border-t border-[color:var(--mc-line)] text-xs text-ivory">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0 mt-0.5" />
                          <span>
                            <strong>Digital SOP &amp; Kalibrasi Torsi:</strong> Setiap baut kritis kaliper,
                            as roda, dan mesin dikencangkan sesuai spesifikasi manual pabrikan.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0 mt-0.5" />
                          <span>
                            <strong>Transparansi Estimasi &amp; Dokumentasi:</strong> Foto temuan dikirim
                            sebelum tindakan; tanpa persetujuan pemilik, pekerjaan tambahan tidak dilakukan.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0 mt-0.5" />
                          <span>
                            <strong>Digital Service Passport &amp; Garansi:</strong> Riwayat servis &amp;
                            detailing terekam permanen beserta invoice resmi ber-QR verifikasi.
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-[color:var(--mc-line)] text-center">
                      <div className="mc-panel-subtle py-2.5 px-2">
                        <div className="font-mono font-bold text-sm text-bronze tabular-nums">12+4</div>
                        <div className="text-[10.5px] text-muted mt-0.5">Teknisi &amp; Detailer</div>
                      </div>
                      <div className="mc-panel-subtle py-2.5 px-2">
                        <div className="font-mono font-bold text-sm text-[color:var(--mc-teal-text)] tabular-nums">
                          96,4%
                        </div>
                        <div className="text-[10.5px] text-muted mt-0.5">Lulus QC Pertama</div>
                      </div>
                      <div className="mc-panel-subtle py-2.5 px-2">
                        <div className="font-mono font-bold text-sm text-ivory tabular-nums">3×24j</div>
                        <div className="text-[10.5px] text-muted mt-0.5">Garansi Kerja</div>
                      </div>
                    </div>
                  </div>
                </article>

                {/* 5 Core Service Pillars Grid (Right 7 cols) */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      num: "01",
                      title: "Premium Motorcycle Service",
                      desc: "Servis berkala, Desmo, kalibrasi ECU, kelistrikan, serta penyetelan mesin sesuai toleransi torsi pabrikan.",
                      img: "/images/motocraft/workshop_service.jpg",
                      href: "/portal?tab=booking",
                      cta: "Booking Servis",
                      icon: Wrench,
                      spanTwo: false,
                    },
                    {
                      num: "02",
                      title: "Performance & Modification",
                      desc: "Upgrade knalpot titanium, suspensi Ohlins, pengereman Brembo, dan ergonomi balap yang aman serta terukur.",
                      img: "/images/motocraft/part_ex_akrapovic_carbon.jpg",
                      href: "/katalog?type=Modifikasi",
                      cta: "Opsi Performa",
                      icon: Gauge,
                      spanTwo: false,
                    },
                    {
                      num: "03",
                      title: "Genuine Parts & Quality Aftermarket",
                      desc: "Katalog lengkap dari baut, gasket, & komponen internal mesin hingga part OEM dan aftermarket resmi terverifikasi.",
                      img: "/images/motocraft/part_brembo.jpg",
                      href: "/katalog",
                      cta: "Cek Katalog",
                      icon: Award,
                      spanTwo: false,
                    },
                    {
                      num: "04",
                      title: "Detailing & Surface Treatment",
                      desc: "Cuci premium pH-neutral, paint correction, 2-layer ceramic coating, hingga PPF di bay detailing steril terpisah.",
                      img: "/images/detailing/moto_ceramic_coating.jpg",
                      href: "/layanan",
                      cta: "Detailing Studio",
                      icon: Droplets,
                      spanTwo: false,
                    },
                    {
                      num: "05",
                      title: "Professional Inspection & Quality Control",
                      desc: "Inspeksi menyeluruh pra-touring & uji kualitas 2-lapis oleh Kepala Mekanik lengkap dengan foto pengerjaan dan Digital Service Passport.",
                      img: "/images/motocraft/bmw_s1000rr.jpg",
                      href: "/tim-ahli",
                      cta: "Kenali Tim Ahli",
                      icon: ShieldCheck,
                      spanTwo: true,
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        className={`group mc-panel-subtle mc-card-interactive mc-card-stagger overflow-hidden flex ${
                          item.spanTwo
                            ? "sm:col-span-2 flex-col sm:flex-row"
                            : "flex-col"
                        }`}
                        style={{ animationDelay: `${idx * 70}ms` }}
                      >
                        <div
                          className={`relative bg-obsidian overflow-hidden shrink-0 ${
                            item.spanTwo
                              ? "aspect-[16/9] sm:aspect-auto sm:w-56"
                              : "aspect-[16/9] w-full"
                          }`}
                        >
                          <img
                            src={item.img}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#0d1016]/80 via-transparent to-transparent"
                          />
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[#0d1016]/85 text-[#dab074] border border-[#c79a5b]/45">
                            {item.num}
                          </span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-bronze shrink-0" />
                              <h3 className="font-display font-bold text-sm text-ivory group-hover:text-bronze transition-colors">
                                {item.title}
                              </h3>
                            </div>
                            <p className="text-xs text-muted leading-relaxed mt-1.5 line-clamp-3">
                              {item.desc}
                            </p>
                          </div>
                          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-bronze pt-1">
                            <span>{item.cta}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </main>

      <PublicFooter />
    </div>
  );
}
