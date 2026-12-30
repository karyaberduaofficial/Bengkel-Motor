"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Droplets,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DETAILING_CATEGORIES } from "@/data/detailing-services";
import { STAFF_DIRECTORY } from "@/data/motocraft-data";
import { useMotocraft } from "@/lib/store";
import { formatIdr } from "@/lib/format";
import type { DetailingServiceItem } from "@/lib/types";

const VEHICLE_FILTERS = [
  "Semua Tipe Motor",
  "Superbike / Sport",
  "Naked / Hypernaked",
  "Adventure / Touring",
  "Cruiser / Heritage",
] as const;

function DetailingCatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { detailingServices, motorcycles, createDetailingBooking, currentUser } = useMotocraft();

  const [category, setCategory] = useState<string>("Semua Layanan");
  const [vehicleType, setVehicleType] = useState<string>("Semua Tipe Motor");
  const [query, setQuery] = useState<string>("");
  const [activeService, setActiveService] = useState<DetailingServiceItem | null>(null);
  const [selectedMotoId, setSelectedMotoId] = useState<string>(motorcycles[0]?.id || "moto-1");
  const [scheduledDate, setScheduledDate] = useState<string>("2026-12-30");
  const [slotTime, setSlotTime] = useState<string>("10:00 WIB");
  const [notes, setNotes] = useState<string>("");
  const [lastBookingNum, setLastBookingNum] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const detailingTeam = useMemo(
    () => STAFF_DIRECTORY.filter((s) => s.staffCategory === "detailing"),
    []
  );

  // Support deep link ?service=<slug>
  useEffect(() => {
    const slug = searchParams.get("service");
    if (!slug) return;
    const hit = detailingServices.find((s) => s.slug === slug);
    if (hit) {
      setActiveService(hit);
      dialogRef.current?.showModal();
    }
  }, [searchParams, detailingServices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return detailingServices.filter((s) => {
      if (category !== "Semua Layanan" && s.category !== category) return false;
      if (vehicleType !== "Semua Tipe Motor" && !s.vehicleTypes.includes(vehicleType)) return false;
      if (q) {
        const hay = `${s.name} ${s.category} ${s.description} ${s.highlights.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [detailingServices, category, vehicleType, query]);

  const openModal = (svc: DetailingServiceItem) => {
    setActiveService(svc);
    setLastBookingNum(null);
    setNotes("");
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
    setActiveService(null);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService) return;
    const res = createDetailingBooking({
      serviceId: activeService.id,
      motorcycleId: selectedMotoId,
      scheduledDate,
      slotTime,
      notes,
    });
    if (res) {
      setLastBookingNum(res.booking.bookingNumber);
    }
  };

  const getAssignedStaffProfiles = (ids: string[]) =>
    detailingTeam.filter((st) => st.userId && ids.includes(st.userId));

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main
        id="main-content"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-10 flex-1 w-full space-y-8 mc-page-enter"
      >
        {/* Top Hero Banner — Strictly Separate from Spare Part Catalog */}
        <section className="mc-panel p-6 sm:p-8 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-bronze/45 bg-bronze/10">
                <Droplets className="w-3.5 h-3.5 text-bronze" />
                <span className="mc-eyebrow">
                  Detailing &amp; Treatment Studio • Jati Motor Atelier (MOTOCRAFT)
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-ivory leading-tight mc-text-reveal">
                Layanan Cuci Motor, Detailing, Paint Correction, Ceramic Coating &amp; PPF
              </h1>
              <p className="text-xs sm:text-sm text-muted max-w-3xl leading-relaxed">
                Katalog khusus perawatan estetika dan perlindungan kendaraan motor sport &amp; big
                bike. Ditangani langsung oleh{" "}
                <strong className="text-ivory">4 spesialis detailing studio</strong> (terpisah dari
                tim perbaikan mesin) dengan alur konfirmasi harga final sebelum pengerjaan,
                pemeriksaan QA pencahayaan studio, dan penerbitan{" "}
                <strong className="text-ivory">Invoice Layanan Detailing tersendiri</strong>.
              </p>
            </div>
            <div className="lg:col-span-4 mc-panel-subtle p-4 space-y-2.5 text-xs border-bronze/35">
              <div className="font-bold text-ivory flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0" />
                Alur Booking &amp; Transparansi Tarif
              </div>
              <ol className="space-y-1 text-muted list-decimal pl-4 text-[11.5px]">
                <li>Pilih layanan, motor &amp; jadwal kedatangan</li>
                <li>Admin mengonfirmasi slot Detailing Bay</li>
                <li>Inspeksi awal kondisi cat &amp; konfirmasi harga final</li>
                <li>Pengerjaan dimulai setelah persetujuan Anda</li>
                <li>QA Studio &amp; terbit Invoice Detailing + Riwayat Servis</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Search & Filter Toolbar (Standardized Zero-Overlap .mc-search-box & .mc-select-box) */}
        <section aria-label="Filter Layanan Detailing" className="mc-panel p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-5 space-y-1.5">
              <label htmlFor="det-search" className="block text-[11px] font-bold uppercase text-muted">
                Cari Layanan Detailing &amp; Treatment
              </label>
              <div className="mc-search-box">
                <Search className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
                <input
                  id="det-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari ceramic coating, PPF, paint correction, wash, carbon..."
                />
              </div>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label htmlFor="det-cat" className="block text-[11px] font-bold uppercase text-muted">
                Kategori Treatment
              </label>
              <div className="mc-select-box">
                <select
                  id="det-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {DETAILING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="det-veh" className="block text-[11px] font-bold uppercase text-muted">
                Tipe Kendaraan
              </label>
              <div className="mc-select-box">
                <select
                  id="det-veh"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                >
                  {VEHICLE_FILTERS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[color:var(--mc-line)] text-xs">
            <div className="flex flex-wrap gap-1.5">
              {DETAILING_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`mc-tab-pill px-3 py-1.5 rounded-md text-xs font-semibold ${
                    category === c
                      ? "bg-bronze text-[color:var(--mc-bronze-fg)] shadow-sm"
                      : "bg-graphite/60 text-muted hover:text-ivory border border-[color:var(--mc-line)]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <span className="font-mono text-muted">
              Menampilkan <strong className="text-ivory">{filtered.length}</strong> dari{" "}
              {detailingServices.length} layanan
            </span>
          </div>
        </section>

        {/* Standardized 3-Column Detailing Service Card Grid */}
        <section aria-label="Daftar Layanan Detailing & Treatment">
          <div
            key={`${category}|${vehicleType}|${query}`}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mc-catalog-grid-stagger"
          >
            {filtered.map((svc) => {
              const staffList = getAssignedStaffProfiles(svc.assignedStaffIds);
              return (
                <article
                  key={svc.id}
                  className="group mc-panel mc-card-interactive overflow-hidden flex flex-col h-full"
                >
                  <div className="relative aspect-[4/3] w-full bg-obsidian border-b border-[color:var(--mc-line)] overflow-hidden">
                    <img
                      src={svc.imageUrl}
                      alt={svc.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                    />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-[#0d1016]/90 text-[#f4f1eb] border border-[#c79a5b]/60 backdrop-blur-sm">
                        {svc.category}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-mono font-semibold bg-[#0d1016]/90 text-[#6ee0d4] border border-white/15">
                        <Clock className="w-3 h-3" /> {svc.estimatedDuration}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h2 className="font-display font-bold text-lg text-ivory leading-snug line-clamp-2 min-h-[3.1rem]">
                      {svc.name}
                    </h2>
                    <p className="text-xs text-muted leading-relaxed mt-1.5 line-clamp-3 min-h-[3.4rem]">
                      {svc.description}
                    </p>

                    {/* Vehicle types */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {svc.vehicleTypes.slice(0, 3).map((vt) => (
                        <span
                          key={vt}
                          className="px-2 py-0.5 rounded text-[10px] font-medium bg-graphite text-ivory border border-[color:var(--mc-line)]"
                        >
                          {vt}
                        </span>
                      ))}
                    </div>

                    {/* Assigned Detailing Specialists */}
                    {staffList.length > 0 ? (
                      <div className="mt-3 pt-2.5 border-t border-[color:var(--mc-line)] flex items-center gap-2 text-[11px] text-muted">
                        <div className="flex -space-x-2 shrink-0">
                          {staffList.map((st) => (
                            <img
                              key={st.id}
                              src={st.photoUrl}
                              alt={st.name}
                              className="w-6 h-6 rounded-full object-cover object-top ring-2 ring-[color:var(--mc-surface)]"
                            />
                          ))}
                        </div>
                        <span className="truncate">
                          Staf:{" "}
                          <strong className="text-ivory">
                            {staffList.map((s) => s.name).join(", ")}
                          </strong>
                        </span>
                      </div>
                    ) : null}

                    {/* Pinned Price & Uniform Buttons */}
                    <div className="mt-auto pt-4 border-t border-[color:var(--mc-line)] space-y-3">
                      <div>
                        <div className="text-[10.5px] uppercase font-bold text-muted">
                          {svc.priceMode === "starting_from" ? "Estimasi Harga Mulai Dari" : "Kisaran Estimasi Tarif"}
                        </div>
                        <div className="font-mono font-bold text-base text-ivory tabular-nums mt-0.5">
                          {svc.priceMode === "starting_from"
                            ? `Mulai ${formatIdr(svc.priceMin)}`
                            : `${formatIdr(svc.priceMin)} – ${formatIdr(svc.priceMax || svc.priceMin)}`}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => openModal(svc)}
                          className="mc-btn-secondary w-full h-10 text-xs"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => openModal(svc)}
                          className="mc-btn-primary w-full h-10 text-xs"
                        >
                          Booking
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Dedicated Detailing Specialists Strip */}
        <ScrollReveal>
          <section className="mc-panel p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mc-eyebrow">4 Spesialis Detailing &amp; Treatment Studio</div>
                <h2 className="font-display text-xl font-bold text-ivory mt-1">
                  Tim Khusus Estetika &amp; Proteksi Cat Motor
                </h2>
              </div>
              <Link href="/tim-ahli" className="text-xs font-bold text-bronze hover:underline">
                Lihat Profil Lengkap 21 Tim Ahli →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {detailingTeam.map((st) => (
                <div key={st.id} className="mc-panel-subtle p-4 flex items-center gap-3.5">
                  <img
                    src={st.photoUrl}
                    alt={st.name}
                    loading="lazy"
                    className="w-14 h-14 rounded-lg object-cover object-top border border-bronze/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-ivory truncate">{st.name}</div>
                    <div className="text-[11px] font-semibold text-bronze line-clamp-1">
                      {st.treatmentSpecialty || st.role}
                    </div>
                    <div className="text-[10.5px] text-muted mt-0.5 truncate">{st.experience}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      </main>

      {/* Native Accessible Detail & Booking Dialog */}
      <dialog
        ref={dialogRef}
        className="mc-dialog"
        aria-labelledby="det-modal-title"
        onCancel={closeModal}
      >
        {activeService ? (
          <div className="p-5 sm:p-6 space-y-4 max-h-[88dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mc-eyebrow">{activeService.category}</div>
                <h1 id="det-modal-title" className="font-display text-xl font-bold text-ivory mt-1">
                  {activeService.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal layanan"
                className="mc-btn-secondary h-8 w-8 p-0 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full rounded-lg overflow-hidden border border-[color:var(--mc-line)]">
              <img
                src={activeService.imageUrl}
                alt={activeService.name}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="mc-panel-subtle p-3.5">
                <div className="text-[10.5px] uppercase font-bold text-muted">Estimasi Tarif</div>
                <div className="font-mono font-bold text-base text-ivory mt-0.5 tabular-nums">
                  {activeService.priceMode === "starting_from"
                    ? `Mulai ${formatIdr(activeService.priceMin)}`
                    : `${formatIdr(activeService.priceMin)} – ${formatIdr(
                        activeService.priceMax || activeService.priceMin
                      )}`}
                </div>
                <div className="text-[11px] text-muted mt-1">{activeService.priceNote}</div>
              </div>
              <div className="mc-panel-subtle p-3.5">
                <div className="text-[10.5px] uppercase font-bold text-muted">Estimasi Durasi &amp; Garansi</div>
                <div className="font-mono font-bold text-base text-bronze mt-0.5">
                  {activeService.estimatedDuration}
                </div>
                <div className="text-[11px] text-[color:var(--mc-teal-text)] mt-1 font-medium">
                  {activeService.warrantyLabel || "Pemeriksaan QA Studio Sebelum Serah Terima"}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-muted leading-relaxed">{activeService.description}</p>
              <div className="font-bold text-ivory pt-1">Cakupan Pengerjaan:</div>
              <ul className="space-y-1 text-muted">
                {activeService.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="font-bold text-ivory pt-2">Ketentuan Pengerjaan:</div>
              <ul className="space-y-1 text-muted text-[11.5px]">
                {activeService.terms.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-bronze shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Booking Form */}
            {lastBookingNum ? (
              <div
                className="p-4 rounded-xl border space-y-3 text-xs"
                style={{
                  backgroundColor: "var(--mc-teal-bg)",
                  borderColor: "var(--mc-teal)",
                }}
              >
                <div className="font-bold text-sm text-ivory flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[color:var(--mc-teal-text)]" />
                  Booking Layanan Detailing Terdaftar ({lastBookingNum})
                </div>
                <p className="text-muted leading-relaxed">
                  Booking Anda telah masuk ke jadwal Admin &amp; Work Order Detailing Studio. Staf
                  akan melakukan pemeriksaan awal dan mengonfirmasi harga final untuk persetujuan
                  Anda sebelum pengerjaan dimulai.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeModal();
                      router.push("/portal?tab=tracking");
                    }}
                    className="mc-btn-primary h-9 px-4 text-xs"
                  >
                    Pantau Progres &amp; Estimasi →
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="mc-btn-secondary h-9 px-3.5 text-xs"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitBooking}
                className="pt-3 border-t border-[color:var(--mc-line)] space-y-3"
              >
                <div className="font-display font-bold text-sm text-ivory flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-bronze" />
                  Jadwalkan Layanan Ini ({currentUser ? currentUser.displayName : "Pelanggan"})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label htmlFor="bk-det-moto" className="block text-[11px] font-semibold text-muted mb-1">
                      Kendaraan
                    </label>
                    <select
                      id="bk-det-moto"
                      value={selectedMotoId}
                      onChange={(e) => setSelectedMotoId(e.target.value)}
                      className="mc-input text-xs"
                    >
                      {motorcycles.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.make} {m.model} ({m.plateNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bk-det-date" className="block text-[11px] font-semibold text-muted mb-1">
                      Tanggal
                    </label>
                    <input
                      id="bk-det-date"
                      type="date"
                      required
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="mc-input text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-det-slot" className="block text-[11px] font-semibold text-muted mb-1">
                      Jam Kedatangan
                    </label>
                    <select
                      id="bk-det-slot"
                      value={slotTime}
                      onChange={(e) => setSlotTime(e.target.value)}
                      className="mc-input text-xs"
                    >
                      <option value="09:00 WIB">09:00 WIB</option>
                      <option value="10:00 WIB">10:00 WIB</option>
                      <option value="13:30 WIB">13:30 WIB</option>
                      <option value="15:00 WIB">15:00 WIB</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="bk-det-notes" className="block text-[11px] font-semibold text-muted mb-1">
                    Catatan Kondisi Cat / Area Prioritas (Opsional)
                  </label>
                  <input
                    id="bk-det-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Fokus swirl mark di tangki dan pemasangan PPF layar TFT..."
                    className="mc-input text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-muted inline-flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-bronze shrink-0" />
                    Harga final dikonfirmasi sebelum pengerjaan dimulai.
                  </span>
                  <button type="submit" className="mc-btn-primary h-10 px-5 text-xs">
                    <Calendar className="w-4 h-4" /> Kirim Booking Treatment
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : null}
      </dialog>

      <PublicFooter />
    </div>
  );
}

export default function LayananDetailingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-muted">
          Memuat katalog layanan detailing &amp; treatment...
        </div>
      }
    >
      <DetailingCatalogInner />
    </Suspense>
  );
}
