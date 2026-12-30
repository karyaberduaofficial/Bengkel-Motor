"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bike, Gauge, Search, Wrench, X } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { MANUFACTURERS, VEHICLE_MODELS, type ManufacturerMake } from "@/data/vehicle-models";
import { formatNumber } from "@/lib/format";

export default function KendaraanPage() {
  const [selectedMake, setSelectedMake] = useState<"Semua" | ManufacturerMake>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VEHICLE_MODELS.filter((v) => {
      if (selectedMake !== "Semua" && v.make !== selectedMake) return false;
      if (q) {
        const hay = `${v.make} ${v.model} ${v.variant} ${v.category} ${v.engineCc} ${v.basicSpecs.engineType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedMake, searchQuery]);

  const grouped = useMemo(() => {
    const makes = selectedMake === "Semua" ? MANUFACTURERS : [selectedMake];
    return makes
      .map((mk) => ({
        make: mk,
        models: filteredModels.filter((v) => v.make === mk),
      }))
      .filter((g) => g.models.length > 0);
  }, [selectedMake, filteredModels]);

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main
        id="main-content"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex-1 w-full space-y-8 mc-page-enter"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mc-eyebrow">
              Jati Motor Atelier (MOTOCRAFT) • {VEHICLE_MODELS.length} Model Produksi Asli
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ivory mt-1 mc-text-reveal">
              Katalog Model Kendaraan &amp; Spesifikasi Pabrikan
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1.5 max-w-3xl">
              Dikelompokkan berdasarkan pabrikan resmi (12 model Ducati, 12 BMW Motorrad, 12
              Kawasaki, dan 12 Aprilia) dan terintegrasi langsung dengan Motorcycle Compatibility
              Checker serta katalog 336 spare part.
            </p>
          </div>
          <Link href="/katalog" className="mc-btn-primary h-10 text-xs">
            <Wrench className="w-3.5 h-3.5" /> Buka Cek Kompatibilitas
          </Link>
        </div>

        {/* Manufacturer Tabs + Zero-Overlap Search */}
        <section className="mc-panel p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter Pabrikan Motor">
            {(["Semua", ...MANUFACTURERS] as const).map((mk) => {
              const count =
                mk === "Semua"
                  ? VEHICLE_MODELS.length
                  : VEHICLE_MODELS.filter((v) => v.make === mk).length;
              return (
                <button
                  key={mk}
                  type="button"
                  role="tab"
                  aria-selected={selectedMake === mk}
                  onClick={() => setSelectedMake(mk)}
                  className={`mc-tab-pill h-9 px-3.5 rounded-lg text-xs font-semibold border ${
                    selectedMake === mk
                      ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze shadow-sm"
                      : "bg-obsidian text-muted border-[color:var(--mc-slate)] hover:text-ivory"
                  }`}
                >
                  {mk} <span className="font-mono opacity-85">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-80">
            <label htmlFor="vehicle-search" className="sr-only">
              Cari model motor, kategori, atau kapasitas mesin
            </label>
            <div className="mc-search-box">
              <Search className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
              <input
                id="vehicle-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Panigale, GS, Ninja, RSV4..."
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="text-muted hover:text-ivory p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </section>

        {/* Grouped Vehicle Sections */}
        {grouped.length === 0 ? (
          <div className="mc-panel p-10 text-center space-y-2">
            <Bike className="w-9 h-9 text-muted mx-auto" />
            <div className="font-bold text-sm text-ivory">Model kendaraan tidak ditemukan</div>
            <button
              type="button"
              onClick={() => {
                setSelectedMake("Semua");
                setSearchQuery("");
              }}
              className="mc-btn-secondary text-xs mt-2"
            >
              Tampilkan Semua 48 Model
            </button>
          </div>
        ) : (
          grouped.map((group) => (
            <section key={group.make} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[color:var(--mc-line)] pb-2.5">
                <div>
                  <span className="mc-eyebrow">Pabrikan Resmi</span>
                  <h2 className="font-display text-xl font-bold text-ivory">
                    {group.make} ({group.models.length} Model)
                  </h2>
                </div>
                <Link
                  href={`/katalog?make=${encodeURIComponent(group.make)}`}
                  className="text-xs font-bold text-bronze hover:underline inline-flex items-center gap-1"
                >
                  Semua Part {group.make} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div
                key={`${group.make}|${selectedMake}|${searchQuery}`}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mc-catalog-grid-stagger"
              >
                {group.models.map((v) => (
                  <article key={v.id} className="group mc-panel mc-card-interactive overflow-hidden flex flex-col h-full">
                    <div className="relative aspect-[16/10] w-full bg-[#12151a] border-b border-[color:var(--mc-line)] overflow-hidden">
                      <img
                        src={v.imageUrl}
                        alt={`${v.make} ${v.model} ${v.variant}`}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#0e1116]/90 text-[#f2efe9] border border-white/15">
                        {v.category}
                      </span>
                      <span className="absolute top-3 right-3 px-2 py-1 rounded-md text-[11px] font-mono font-bold bg-[#0e1116]/90 text-[#d4aa6e] border border-[#c29659]/50">
                        {formatNumber(v.engineCc)} cc
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col gap-3">
                      <div>
                        <div className="flex items-center justify-between text-[11.5px] text-muted">
                          <span>{v.make}</span>
                          <span className="font-mono">
                            Tahun {v.yearFrom}–{v.yearTo}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-ivory mt-1">
                          {v.model} <span className="text-bronze font-semibold text-xs">• {v.variant}</span>
                        </h3>
                      </div>

                      <dl className="space-y-1.5 text-xs text-muted border-t border-[color:var(--mc-line)] pt-3">
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0">Mesin:</dt>
                          <dd className="text-ivory font-medium text-right truncate">
                            {v.basicSpecs.engineType}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0 flex items-center gap-1">
                            <Gauge className="w-3 h-3 text-bronze" /> Tenaga:
                          </dt>
                          <dd className="text-ivory font-mono text-right">{v.basicSpecs.powerHp}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0">Rem Depan:</dt>
                          <dd className="text-ivory text-right truncate">{v.basicSpecs.frontBrake}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0">Oli:</dt>
                          <dd className="text-ivory text-right truncate">
                            {v.basicSpecs.recommendedOil}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-auto pt-3 border-t border-[color:var(--mc-line)]">
                        <Link
                          href={`/katalog?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(
                            v.model
                          )}&year=${v.yearTo}`}
                          className="mc-btn-primary w-full h-10 text-xs"
                        >
                          <span>Cek Sparepart Kompatibel</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
