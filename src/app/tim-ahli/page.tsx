"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  Droplets,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ScrollReveal } from "@/components/ScrollReveal";
import { STAFF_DIRECTORY } from "@/data/motocraft-data";
import type { StaffProfile } from "@/lib/types";

const MAKE_TABS = ["Semua Pabrikan", "Ducati", "BMW Motorrad", "Kawasaki", "Aprilia"] as const;

function StaffCard({ s }: { s: StaffProfile }) {
  const statusStyle =
    s.availabilityStatus === "Tersedia"
      ? { bg: "var(--mc-teal-bg)", color: "var(--mc-teal-text)" }
      : s.availabilityStatus === "Siaga QA"
      ? { bg: "var(--mc-bronze-dim)", color: "var(--mc-bronze)" }
      : { bg: "var(--mc-amber-bg)", color: "var(--mc-amber-text)" };

  return (
    <article className="mc-panel mc-card-interactive overflow-hidden flex flex-col h-full">
      <div className="relative aspect-square w-full bg-obsidian border-b border-[color:var(--mc-line)] overflow-hidden">
        <img
          src={s.photoUrl}
          alt={`Potret representatif ${s.name} — ${s.role}`}
          loading="lazy"
          className="w-full h-full object-cover object-top"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-[#0d1016]/90 text-[#f4f1eb] border border-[#c79a5b]/60 backdrop-blur-sm shadow-sm">
          {s.specialtyMake || s.department}
        </span>
        <span
          className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-bold backdrop-blur-sm border border-white/15"
          style={{ backgroundColor: "#0d1016e6", color: statusStyle.color }}
        >
          ● {s.availabilityStatus}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-2.5">
        <div>
          <h3 className="font-display font-bold text-base text-ivory leading-snug">{s.name}</h3>
          <div className="text-xs font-semibold text-bronze mt-0.5 line-clamp-2 min-h-[2rem]">
            {s.role}
          </div>
          <div className="text-[11px] text-muted mt-1">
            {s.experience} • Asal: {s.originRegion}
          </div>
        </div>

        <p className="text-xs text-muted leading-relaxed line-clamp-3">{s.bio}</p>

        <div className="flex flex-wrap gap-1.5">
          {s.competencies.map((comp) => (
            <span
              key={comp}
              className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-graphite text-ivory border border-[color:var(--mc-line)]"
            >
              {comp}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-3 border-t border-[color:var(--mc-line)] space-y-1 text-[11px]">
          <div className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--mc-teal-text)]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{s.trainingStandard}</span>
          </div>
          <div className="text-muted line-clamp-1">
            Fokus: {s.treatmentSpecialty || s.specialization}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TimAhliPage() {
  const [selectedMake, setSelectedMake] = useState<(typeof MAKE_TABS)[number]>("Semua Pabrikan");

  const mechanics = useMemo(
    () => STAFF_DIRECTORY.filter((s) => s.staffCategory === "mechanic"),
    []
  );
  const detailingStaff = useMemo(
    () => STAFF_DIRECTORY.filter((s) => s.staffCategory === "detailing"),
    []
  );
  const operationsStaff = useMemo(
    () => STAFF_DIRECTORY.filter((s) => s.staffCategory === "operations"),
    []
  );

  const filteredMechanics = useMemo(() => {
    if (selectedMake === "Semua Pabrikan") return mechanics;
    return mechanics.filter((m) => m.specialtyMake === selectedMake);
  }, [mechanics, selectedMake]);

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main
        id="main-content"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-10 flex-1 w-full space-y-12 mc-page-enter"
      >
        {/* Top Hero Header */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mc-eyebrow">
                Struktur Tenaga Kerja Bengkel • {STAFF_DIRECTORY.length} Profil Terintegrasi
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-ivory mt-1 mc-text-reveal">
                Tim Ahli Jati Motor Atelier (MOTOCRAFT)
              </h1>
              <p className="text-xs sm:text-sm text-muted max-w-3xl mt-2 leading-relaxed">
                Menghimpun <strong className="text-ivory">12 mekanik spesialis pabrikan</strong> (3
                Ducati, 3 BMW Motorrad, 3 Kawasaki, 3 Aprilia),{" "}
                <strong className="text-ivory">4 spesialis Detailing &amp; Treatment</strong>, serta{" "}
                <strong className="text-ivory">5 pimpinan, QA &amp; operasional</strong>. Seluruh
                data personel terhubung langsung ke sistem penugasan kerja Kepala Mekanik.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/portal?tab=booking" className="mc-btn-primary h-10 text-xs">
                Booking Servis Mekanikal
              </Link>
              <Link href="/layanan" className="mc-btn-secondary h-10 text-xs">
                <Sparkles className="w-3.5 h-3.5 text-bronze" /> Booking Detailing
              </Link>
            </div>
          </div>

          {/* Transparent Representative Portrait Notice (Requirement 8A: Honest Identity) */}
          <div className="mc-panel-subtle p-4 text-xs text-muted flex items-start gap-2.5">
            <Info className="w-4 h-4 text-bronze shrink-0 mt-0.5" />
            <span>
              <strong className="text-ivory">Catatan Transparansi Profil:</strong> Foto profil pada
              halaman ini menggunakan potret dewasa berlisensi yang unik per personel sebagai
              representasi visual peran sembari pemutakhiran dokumentasi fotografi resmi internal
              bengkel. Tidak ada klaim sertifikasi pabrikan fiktif; seluruh kompetensi mengacu pada
              standar operasional internal Jati Motor Atelier (MOTOCRAFT).
            </span>
          </div>
        </section>

        {/* SECTION 1: 12 MECHANICS GROUPED BY MANUFACTURER (3 per Make) */}
        <section aria-label="Mekanik Spesialis Berdasarkan Pabrikan" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[color:var(--mc-line)] pb-4">
            <div>
              <div className="mc-eyebrow inline-flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" /> Divisi Technical Engineering ({mechanics.length}{" "}
                Mekanik)
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ivory mt-1">
                Mekanik Spesialis Berdasarkan Pabrikan Motor
              </h2>
              <p className="text-xs text-muted mt-1">
                Minimal 3 mekanik terdedikasi untuk setiap pabrikan (Ducati, BMW Motorrad, Kawasaki,
                Aprilia) — terhubung ke matriks penugasan Kepala Mekanik.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter Mekanik Berdasarkan Pabrikan"
              className="flex flex-wrap gap-1.5"
            >
              {MAKE_TABS.map((mk) => {
                const count =
                  mk === "Semua Pabrikan"
                    ? mechanics.length
                    : mechanics.filter((m) => m.specialtyMake === mk).length;
                return (
                  <button
                    key={mk}
                    type="button"
                    role="tab"
                    aria-selected={selectedMake === mk}
                    onClick={() => setSelectedMake(mk)}
                    className={`mc-tab-pill px-3 py-1.5 rounded-md text-xs font-semibold ${
                      selectedMake === mk
                        ? "bg-bronze text-[color:var(--mc-bronze-fg)] shadow-sm"
                        : "bg-surface text-muted hover:text-ivory border border-[color:var(--mc-line)]"
                    }`}
                  >
                    {mk} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={selectedMake}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mc-catalog-grid-stagger"
          >
            {filteredMechanics.map((s) => (
              <StaffCard key={s.id} s={s} />
            ))}
          </div>
        </section>

        {/* SECTION 2: 4 DEDICATED DETAILING & TREATMENT SPECIALISTS */}
        <ScrollReveal>
          <section aria-label="Staf Khusus Layanan Detailing dan Treatment" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[color:var(--mc-line)] pb-4">
              <div>
                <div className="mc-eyebrow inline-flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5" /> Divisi Detailing &amp; Treatment Studio (
                  {detailingStaff.length} Spesialis)
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ivory mt-1">
                  Tim Khusus Cuci Motor, Detailing, Coating, PPF &amp; Carbon
                </h2>
                <p className="text-xs text-muted mt-1">
                  Dipisahkan secara khusus dari teknisi perbaikan mesin untuk menjaga standar
                  kebersihan ruang studio, akurasi poles, dan konsistensi lapisan proteksi.
                </p>
              </div>
              <Link href="/layanan" className="mc-btn-secondary h-9 px-3.5 text-xs">
                Lihat 11 Layanan Detailing →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mc-catalog-grid-stagger">
              {detailingStaff.map((s) => (
                <StaffCard key={s.id} s={s} />
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* SECTION 3: MANAGEMENT, HEAD MECHANIC QA & OPERATIONS */}
        <ScrollReveal>
          <section aria-label="Manajemen, QA, dan Operasional Bengkel" className="space-y-5">
            <div className="border-b border-[color:var(--mc-line)] pb-4">
              <div className="mc-eyebrow">
                Manajemen, Technical QA &amp; Operasional ({operationsStaff.length} Personel)
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ivory mt-1">
                Owner, Kepala Mekanik QA, Advisor, Admin &amp; Kasir
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mc-catalog-grid-stagger">
              {operationsStaff.map((s) => (
                <StaffCard key={s.id} s={s} />
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* Workshop Facilities & Contact */}
        <ScrollReveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 mc-panel overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <img
                src="/images/motocraft/workshop_service.jpg"
                alt="Service bay hidrolik Jati Motor Atelier MOTOCRAFT"
                loading="lazy"
                className="w-full h-full min-h-[240px] object-cover object-center"
              />
              <img
                src="/images/detailing/moto_detailing_studio.jpg"
                alt="Area Detailing Studio Jati Motor Atelier MOTOCRAFT"
                loading="lazy"
                className="w-full h-full min-h-[240px] object-cover object-center border-t sm:border-t-0 sm:border-l border-[color:var(--mc-line)]"
              />
            </div>

            <div className="lg:col-span-5 mc-panel p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="mc-eyebrow">Fasilitas Bengkel &amp; Studio</div>
                <h2 className="font-display text-2xl font-bold text-ivory">
                  Jati Motor Atelier (MOTOCRAFT) — Flagship Workshop
                </h2>
                <ul className="space-y-2.5 text-xs text-muted">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0" />
                    <span>4 Service Bay hidrolik + 2 Detailing &amp; Coating Studio tertutup</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Wrench className="w-4 h-4 text-bronze shrink-0" />
                    <span>Kunci torsi digital terkalibrasi &amp; special tools 4 pabrikan</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-bronze shrink-0" />
                    <span>Inspeksi QA 2-Lapis &amp; Riwayat Servis Digital permanen</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-bronze shrink-0" />
                    <span>Senin–Sabtu, 08:30–17:30 WIB</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-bronze shrink-0" />
                    <span>Jl. Kemang Selatan Raya No. 88, Jakarta Selatan</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-[color:var(--mc-line)]">
                <Link href="/portal?tab=booking" className="mc-btn-primary h-10 text-xs w-full">
                  Jadwalkan Servis
                </Link>
                <Link href="/layanan" className="mc-btn-secondary h-10 text-xs w-full">
                  Katalog Detailing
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
