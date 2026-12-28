import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { EDITORIAL_ARTICLES, INITIAL_PRODUCTS, STAFF_DIRECTORY } from "@/data/motocraft-data";
import { formatIdr, getAvailableStock } from "@/lib/format";

const FEATURED_BRANDS = ["DUCATI", "BMW MOTORRAD", "KAWASAKI", "APRILIA"] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1">
        {/* Editorial Asymmetric Hero (Screen 02) */}
        <section className="border-b border-slate/60 overflow-hidden">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 px-6 sm:px-10 lg:px-12 py-12 lg:py-16 flex flex-col justify-between gap-10">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-bronze/40 bg-bronze/10 mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-bronze" aria-hidden="true" />
                  <span className="mc-eyebrow">Premium Motorcycle Workshop Ecosystem • PWA</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.05] tracking-tight text-ivory">
                  ENGINEERED FOR PERFORMANCE.
                  <span className="block text-bronze mt-1">BUILT FOR EVERY RIDE.</span>
                </h1>

                <p className="text-muted text-sm sm:text-base max-w-xl leading-relaxed mt-5">
                  Ekosistem bengkel spesialis motor premium yang menyatukan booking servis transparan,
                  katalog sparepart terverifikasi kompatibilitas, tracking pengerjaan real-time,
                  QA 2-lapis Kepala Mekanik, hingga Digital Service Passport.
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link href="/portal?tab=booking" className="mc-btn-primary py-3 px-5 text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>Jadwalkan Servis Sekarang</span>
                  </Link>
                  <Link href="/katalog" className="mc-btn-secondary py-3 px-5 text-sm">
                    <Search className="w-4 h-4" />
                    <span>Cek Kompatibilitas Sparepart</span>
                  </Link>
                </div>
              </div>

              {/* 3 Strategic Trust Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate/60">
                <div>
                  <div className="font-bold text-xs text-ivory">Estimasi Wajib Disetujui</div>
                  <p className="text-[11.5px] text-muted mt-1">
                    Nol pekerjaan tambahan berbiaya tanpa persetujuan tercatat dari akun pelanggan.
                  </p>
                </div>
                <div>
                  <div className="font-bold text-xs text-ivory">QA 2-Lapis Terukur</div>
                  <p className="text-[11.5px] text-muted mt-1">
                    Validasi kelengkapan otomatis ditambah inspeksi fisik oleh Kepala Mekanik.
                  </p>
                </div>
                <div>
                  <div className="font-bold text-xs text-ivory">Garansi 3×24 Jam</div>
                  <p className="text-[11.5px] text-muted mt-1">
                    Garansi pengerjaan transparan tertaut Work Order &amp; Invoice PDF resmi.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[540px] bg-obsidian">
              <img
                src="/images/motocraft/ducati_hero.jpg"
                alt="Ducati Panigale V4 di bengkel spesialis MOTOCRAFT"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#101216] via-[#101216]/25 to-[#101216]/55 hidden lg:block"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#101216]/90 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div className="rounded-lg bg-[#101216]/90 border border-bronze/45 px-4 py-2.5 text-[#E9E5DD]">
                  <div className="mc-eyebrow text-[9.5px]">Live Workshop Capacity</div>
                  <div className="text-xs font-bold mt-0.5">
                    4 Service Bay Aktif • Slot Terdekat Besok 09:00 WIB
                  </div>
                </div>
                <div className="rounded-lg bg-[#101216]/90 border border-slate px-3.5 py-2 text-right">
                  <div className="font-mono text-base font-bold text-[#54C9BD] tabular-nums">
                    96,4%
                  </div>
                  <div className="text-[10px] text-[#A9A69E]">Tingkat Lulus QA Pertama</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Specialist Brand Strip */}
        <section aria-label="Merek Motor Spesialis" className="border-b border-slate/60 bg-surface">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
            <span className="mc-eyebrow text-muted">Spesialis Merek Premium &amp; Kompatibel</span>
            <div className="flex flex-wrap items-center gap-6 sm:gap-12">
              {FEATURED_BRANDS.map((brand) => (
                <Link
                  key={brand}
                  href={`/katalog?make=${encodeURIComponent(
                    brand === "BMW MOTORRAD"
                      ? "BMW Motorrad"
                      : brand.charAt(0) + brand.slice(1).toLowerCase()
                  )}`}
                  className="font-display text-sm sm:text-base font-bold tracking-[0.2em] text-ivory/85 hover:text-bronze transition-colors"
                >
                  {brand}
                </Link>
              ))}
            </div>
            <Link
              href="/katalog"
              className="text-xs font-semibold text-bronze hover:underline inline-flex items-center gap-1"
            >
              Lihat Kompatibilitas Model <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Asymmetric Services, Catalog & Membership Overview */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 mc-panel overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 min-h-[190px]">
              <img
                src="/images/motocraft/workshop_garage.jpg"
                alt="Fasilitas service bay presisi MOTOCRAFT"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="mc-eyebrow">Layanan Spesialis &amp; Fasilitas</div>
                <h2 className="font-display text-lg font-bold mt-1">
                  Servis Berkala, Desmo, Suspensi &amp; Diagnostik
                </h2>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Setiap pengerjaan mengikuti Digital SOP pabrikan, torsi terkalibrasi, serta
                  dokumentasi foto sebelum–proses–sesudah yang tercatat di Digital Service Passport.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded text-[11px] bg-graphite text-ivory/90 border border-slate/60">
                  Periodic &amp; Desmo
                </span>
                <span className="px-2.5 py-1 rounded text-[11px] bg-graphite text-ivory/90 border border-slate/60">
                  Brake &amp; Ohlins Setup
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 mc-panel overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 min-h-[190px]">
              <img
                src="/images/motocraft/bmw_s1000rr.jpg"
                alt="BMW S 1000 RR dengan kompatibilitas sparepart terverifikasi"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="mc-eyebrow">Katalog &amp; Fitment</div>
                <h2 className="font-display text-lg font-bold mt-1">
                  OEM &amp; Aftermarket Terverifikasi
                </h2>
                <p className="text-xs text-muted mt-2 leading-relaxed">
                  Stok transaksional anti-overselling. Cocokkan sparepart berdasarkan model, varian,
                  dan tahun produksi motor Anda.
                </p>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded bg-teal/15 text-[color:var(--mc-teal-text)]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Fitment Verified
                </span>
                <Link href="/katalog" className="text-xs font-bold text-bronze hover:underline">
                  Buka Katalog →
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 mc-panel-subtle p-5 flex flex-col justify-between gap-4 border-bronze/40">
            <div>
              <div className="mc-eyebrow">Membership &amp; Rewards</div>
              <h2 className="font-display text-lg font-bold mt-1">Bronze • Silver • Gold</h2>
              <p className="text-xs text-muted mt-2 leading-relaxed">
                Dapatkan poin dari setiap transaksi lunas, antrean prioritas, diskon jasa, detailing,
                hingga undangan private riding event.
              </p>
            </div>
            <div className="pt-3 border-t border-slate/60 flex items-center justify-between text-xs">
              <Link
                href="/portal?tab=loyalty"
                className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--mc-teal-text)] hover:underline"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Live Chat &amp; AI
              </Link>
              <Link href="/portal?tab=loyalty" className="font-bold text-bronze hover:underline">
                Detail Tier →
              </Link>
            </div>
          </div>
        </section>

        {/* Featured Verified Spareparts Preview */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <div className="mc-eyebrow">Katalog Unggulan</div>
              <h2 className="font-display text-2xl font-bold mt-1">
                Sparepart Asli &amp; Performa Pilihan
              </h2>
            </div>
            <Link href="/katalog" className="mc-btn-secondary text-xs">
              Lihat Semua Produk &amp; Filter Dropdown →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INITIAL_PRODUCTS.slice(0, 4).map((p) => (
              <article key={p.id} className="mc-panel overflow-hidden flex flex-col">
                <div className="h-44 relative bg-obsidian border-b border-slate/60">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10.5px] font-semibold bg-[#101216]/90 text-[#E9E5DD] border border-slate">
                    {p.type}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-muted">
                      <span>{p.category}</span>
                      <span className="font-mono">{p.sku}</span>
                    </div>
                    <h3 className="font-bold text-sm mt-1 leading-snug">{p.name}</h3>
                  </div>
                  <div className="pt-3 border-t border-slate/50 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-sm tabular-nums">
                        {formatIdr(p.price)}
                      </div>
                      <div className="text-[11px] text-[color:var(--mc-teal-text)]">
                        Tersedia: {getAvailableStock(p)} unit
                      </div>
                    </div>
                    <Link href={`/katalog?q=${encodeURIComponent(p.sku)}`} className="mc-btn-secondary py-1.5 px-3 text-xs">
                      Detail
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Specialist Team & Editorial Guides Teaser */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 mc-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="mc-eyebrow">Our People &amp; Expertise</div>
                <h2 className="font-display text-xl font-bold mt-1">Teknisi Tersertifikasi</h2>
              </div>
              <Link href="/tim-ahli" className="text-xs font-bold text-bronze hover:underline">
                Seluruh Tim →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAFF_DIRECTORY.slice(0, 4).map((s) => (
                <div key={s.id} className="mc-panel-subtle p-3.5 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-bronze/15 border border-bronze/40 flex items-center justify-center font-display font-bold text-xs text-bronze shrink-0">
                    {s.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs truncate">{s.name}</div>
                    <div className="text-[11px] text-muted truncate">{s.role}</div>
                    <div className="text-[10.5px] text-[color:var(--mc-teal-text)] mt-1 inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      <span className="truncate">{s.credential}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 mc-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="mc-eyebrow">10+ Artikel Editorial Terreview</div>
                <h2 className="font-display text-xl font-bold mt-1">Panduan Perawatan &amp; Berkendara</h2>
              </div>
              <Link href="/panduan" className="text-xs font-bold text-bronze hover:underline">
                Baca 10 Panduan →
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
                    className="w-20 h-14 rounded-md object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10.5px] text-bronze font-semibold">
                      {a.category} • {a.readingTime}
                    </div>
                    <div className="font-bold text-xs text-ivory mt-0.5 line-clamp-1">{a.title}</div>
                    <div className="text-[11px] text-muted line-clamp-1 mt-0.5">{a.excerpt}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Direct Role Ecosystem Entry Strip */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 pt-2">
          <div className="mc-panel-subtle p-6 flex flex-wrap items-center justify-between gap-4 border-bronze/35">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-bronze/15 border border-bronze/40 flex items-center justify-center text-bronze">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-base">
                  Satu Ekosistem Terintegrasi untuk Pelanggan &amp; Seluruh Staf Bengkel
                </div>
                <p className="text-xs text-muted mt-0.5">
                  Setiap peristiwa booking, persetujuan estimasi, QA 2-lapis, stok, hingga pembayaran tersinkronisasi lintas portal sesuai hak akses RBAC.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/portal" className="mc-btn-primary text-xs">
                <Award className="w-3.5 h-3.5" /> Buka Portal Pelanggan
              </Link>
              <Link href="/manajemen" className="mc-btn-secondary text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-bronze" /> Buka Portal Manajemen
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
