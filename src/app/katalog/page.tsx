"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  Filter,
  HelpCircle,
  Package,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { PRODUCT_CATEGORIES } from "@/data/motocraft-data";
import { useMotocraft } from "@/lib/store";
import { formatIdr, getAvailableStock } from "@/lib/format";
import type { FitmentRecord, ProductItem } from "@/lib/types";

function CatalogInner() {
  const searchParams = useSearchParams();
  const { products, motorcycles, reserveProduct } = useMotocraft();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get("category") || "Semua Kategori"
  );
  const [selectedMake, setSelectedMake] = useState<string>(searchParams.get("make") || "Semua Merek");
  const [selectedModel, setSelectedModel] = useState<string>("Semua Model");
  const [selectedYear, setSelectedYear] = useState<string>("2024");
  const [partType, setPartType] = useState<"Semua" | "Genuine OEM" | "Aftermarket">("Semua");
  const [query, setQuery] = useState<string>(searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState<"relevance" | "price_asc" | "price_desc">("relevance");
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const openProductModal = (item: ProductItem) => {
    setActiveProduct(item);
    dialogRef.current?.showModal();
  };

  const closeProductModal = () => {
    dialogRef.current?.close();
    setActiveProduct(null);
  };

  const applyGarageBike = (motoId: string) => {
    const bike = motorcycles.find((m) => m.id === motoId);
    if (!bike) return;
    setSelectedMake(bike.make);
    setSelectedModel(bike.model);
    setSelectedYear(String(bike.year));
  };

  const resolveFitment = (item: ProductItem): FitmentRecord | null => {
    if (selectedMake === "Semua Merek") return item.fitments[0] ?? null;
    const yr = Number(selectedYear) || 2024;
    const exact = item.fitments.find(
      (f) =>
        f.make === selectedMake &&
        (selectedModel === "Semua Model" || f.model === selectedModel) &&
        yr >= f.yearFrom &&
        yr <= f.yearTo
    );
    return (
      exact ?? {
        make: selectedMake,
        model: selectedModel === "Semua Model" ? "Model Pilihan" : selectedModel,
        yearFrom: yr,
        yearTo: yr,
        state: "Compatibility Not Verified",
        note: "Belum ada catatan fitment terverifikasi untuk konfigurasi ini. Minta konfirmasi staf sebelum membeli.",
        reviewer: "Menunggu Verifikasi",
        verifiedAt: "-",
      }
    );
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      // PRD 5.8: Selecting a category returns ONLY products mapped to that category
      if (selectedCategory !== "Semua Kategori" && p.category !== selectedCategory) return false;
      if (partType !== "Semua" && p.type !== partType) return false;
      if (onlyInStock && getAvailableStock(p) <= 0) return false;
      if (q) {
        const hay = `${p.sku} ${p.name} ${p.brand} ${p.category} ${p.fitments
          .map((f) => `${f.make} ${f.model}`)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") return list.toSorted((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return list.toSorted((a, b) => b.price - a.price);
    return list;
  }, [products, selectedCategory, partType, onlyInStock, query, sortBy]);

  const resetAllFilters = () => {
    setSelectedCategory("Semua Kategori");
    setSelectedMake("Semua Merek");
    setSelectedModel("Semua Model");
    setPartType("Semua");
    setQuery("");
    setOnlyInStock(false);
    setSortBy("relevance");
  };

  return (
    <main id="main-content" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 flex-1 w-full space-y-6">
      <div>
        <div className="mc-eyebrow">Katalog Resmi &amp; Verifikasi Fitment</div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
          Katalog Sparepart &amp; Cek Kompatibilitas Motor
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Stok ditampilkan secara transaksional (Tersedia Dijual = Fisik − Reservasi − Alokasi). Kompatibilitas hanya dinyatakan cocok bila terverifikasi berbasis model &amp; tahun.
        </p>
      </div>

      {/* Motorcycle Compatibility Checker Bar (PRD 5.9) */}
      <section aria-label="Cek Kompatibilitas Motor" className="mc-panel-subtle p-4 border-bronze/40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-bronze/15 border border-bronze/40 flex items-center justify-center text-bronze shrink-0">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="mc-eyebrow text-[10px]">Motorcycle Compatibility Checker</div>
              <div className="text-xs sm:text-sm font-bold">
                {selectedMake === "Semua Merek"
                  ? "Pilih motor dari Garasi Saya atau spesifikasi manual untuk verifikasi fitment"
                  : `Konfigurasi Aktif: ${selectedMake} • ${selectedModel} • Tahun ${selectedYear}`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
            <label className="sr-only" htmlFor="garage-picker">Pilih dari Garasi Saya</label>
            <select
              id="garage-picker"
              onChange={(e) => e.target.value && applyGarageBike(e.target.value)}
              defaultValue=""
              className="mc-input w-auto text-xs py-2"
            >
              <option value="">Dari Garasi Saya...</option>
              {motorcycles.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.make} {m.model} ({m.year})
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="make-picker">Merek Motor</label>
            <select
              id="make-picker"
              value={selectedMake}
              onChange={(e) => {
                setSelectedMake(e.target.value);
                setSelectedModel("Semua Model");
              }}
              className="mc-input w-auto text-xs py-2"
            >
              <option value="Semua Merek">Semua Merek</option>
              <option value="Ducati">Ducati</option>
              <option value="BMW Motorrad">BMW Motorrad</option>
              <option value="Kawasaki">Kawasaki</option>
              <option value="Aprilia">Aprilia</option>
            </select>

            <label className="sr-only" htmlFor="model-picker">Model Motor</label>
            <select
              id="model-picker"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="mc-input w-auto text-xs py-2"
            >
              <option value="Semua Model">Semua Model</option>
              <option value="Panigale V4">Panigale V4</option>
              <option value="S 1000 RR">S 1000 RR</option>
              <option value="Ninja ZX-10R">Ninja ZX-10R</option>
              <option value="RSV4">RSV4</option>
            </select>

            <label className="sr-only" htmlFor="year-picker">Tahun Produksi</label>
            <select
              id="year-picker"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="mc-input w-auto text-xs py-2 font-mono"
            >
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
            </select>
          </div>
        </div>
      </section>

      {/* Filter Toolbar with Mandatory Category Dropdown (PRD 5.8) */}
      <section aria-label="Filter dan Pencarian Katalog" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[210px]">
            <label htmlFor="category-dropdown" className="sr-only">
              Filter Kategori Sparepart
            </label>
            <Filter className="w-3.5 h-3.5 text-bronze absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="category-dropdown"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="mc-input pl-9 pr-8 py-2 text-xs font-semibold border-bronze/60"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <label htmlFor="catalog-search" className="sr-only">
              Cari SKU, nama part, merk, atau motor
            </label>
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari SKU, nama part, merk, atau motor..."
              className="mc-input pl-9 py-2 text-xs"
            />
          </div>

          <div
            role="group"
            aria-label="Filter Tipe Produk"
            className="inline-flex rounded-md border border-slate bg-surface p-0.5 text-xs"
          >
            {(["Semua", "Genuine OEM", "Aftermarket"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPartType(t)}
                aria-pressed={partType === t}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  partType === t ? "bg-bronze text-[color:var(--mc-bronze-fg)]" : "text-muted hover:text-ivory"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="accent-[#B38A52]"
            />
            <span>Tersedia saja</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs text-muted">
            Urutkan:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="mc-input w-auto text-xs py-2"
          >
            <option value="relevance">Relevansi</option>
            <option value="price_asc">Harga Terendah</option>
            <option value="price_desc">Harga Tertinggi</option>
          </select>
        </div>
      </section>

      {/* Active Filter Chips */}
      {(selectedCategory !== "Semua Kategori" ||
        selectedMake !== "Semua Merek" ||
        partType !== "Semua" ||
        query) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted">Filter aktif:</span>
          {selectedCategory !== "Semua Kategori" ? (
            <span className="px-2.5 py-1 rounded bg-bronze/15 border border-bronze/40 text-bronze font-semibold">
              Kategori: {selectedCategory}
            </span>
          ) : null}
          {selectedMake !== "Semua Merek" ? (
            <span className="px-2.5 py-1 rounded bg-bronze/15 border border-bronze/40 text-bronze font-semibold">
              {selectedMake} {selectedModel !== "Semua Model" ? selectedModel : ""} ({selectedYear})
            </span>
          ) : null}
          {partType !== "Semua" ? (
            <span className="px-2.5 py-1 rounded bg-graphite border border-slate text-ivory">
              {partType}
            </span>
          ) : null}
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs underline text-muted hover:text-ivory ml-1"
          >
            Reset Semua Filter
          </button>
        </div>
      )}

      {/* Product Grid or Empty State (PRD 5.8 & 8.4) */}
      {filteredProducts.length === 0 ? (
        <div className="mc-panel p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-muted mx-auto" />
          <h2 className="font-display text-lg font-bold">
            Tidak ada sparepart yang cocok dengan filter saat ini
          </h2>
          <p className="text-xs text-muted max-w-md mx-auto">
            Coba ubah kategori dropdown, kata kunci pencarian, atau reset filter untuk menampilkan seluruh katalog terverifikasi MOTOCRAFT.
          </p>
          <button type="button" onClick={resetAllFilters} className="mc-btn-primary text-xs">
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((p) => {
            const avail = getAvailableStock(p);
            const fit = resolveFitment(p);
            const fitBadgeClass =
              fit?.state === "Exact Fit"
                ? "bg-teal/15 text-[color:var(--mc-teal-text)] border-teal/40"
                : fit?.state === "Compatible with Conditions"
                ? "bg-amber/15 text-[color:var(--mc-amber-text)] border-amber/40"
                : fit?.state === "Not Compatible"
                ? "bg-crimson/15 text-[color:var(--mc-red-text)] border-crimson/40"
                : "bg-graphite text-muted border-slate";

            return (
              <article key={p.id} className="mc-panel overflow-hidden flex flex-col">
                <div className="h-48 relative bg-obsidian border-b border-slate/60">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10.5px] font-semibold bg-[#101216]/90 text-[#E9E5DD] border border-slate">
                    {p.type}
                  </span>
                  {fit ? (
                    <span
                      className={`absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded text-[10.5px] font-semibold border backdrop-blur bg-[#101216]/90 ${fitBadgeClass}`}
                    >
                      {fit.state === "Exact Fit"
                        ? `Exact Fit • ${fit.make}`
                        : fit.state === "Compatible with Conditions"
                        ? "Kompatibel Bersyarat"
                        : fit.state === "Not Compatible"
                        ? "Tidak Kompatibel"
                        : "Belum Diverifikasi"}
                    </span>
                  ) : null}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between items-center text-[11px] text-muted">
                      <span>{p.category}</span>
                      <span className="font-mono">{p.sku}</span>
                    </div>
                    <h2 className="font-bold text-sm mt-1 leading-snug">{p.name}</h2>
                    {p.safetyCritical ? (
                      <div className="mt-2 inline-flex items-center gap-1 text-[10.5px] text-[color:var(--mc-amber-text)]">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>Komponen keselamatan — disarankan pasang oleh teknisi</span>
                      </div>
                    ) : null}
                  </div>

                  <div className="pt-3 border-t border-slate/50 flex items-end justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold text-base tabular-nums">
                        {formatIdr(p.price)}
                      </div>
                      <div className="text-[11px] font-mono text-[color:var(--mc-teal-text)]">
                        Tersedia: {avail} unit{" "}
                        <span className="text-muted">(Res: {p.reservedStock})</span>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openProductModal(p)}
                        className="mc-btn-secondary py-1.5 px-2.5 text-xs"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        disabled={avail <= 0}
                        onClick={() => reserveProduct(p.id, 1)}
                        className="mc-btn-primary py-1.5 px-3 text-xs"
                      >
                        Reservasi
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Safety-Critical Notice Footer */}
      <div className="mc-panel-subtle p-3.5 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[color:var(--mc-amber-text)] shrink-0" />
          <span>
            <strong className="text-ivory">Integritas Fitment &amp; Keselamatan:</strong> Komponen
            tidak terverifikasi tidak pernah diberi label cocok. Rem, ban, suspensi, dan rantai memerlukan verifikasi teknis ketat.
          </span>
        </span>
      </div>

      {/* Native Accessible Product Detail Dialog (Modern Web Guidance) */}
      <dialog ref={dialogRef} className="mc-dialog shadow-2xl" aria-labelledby="prod-modal-title">
        {activeProduct ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mc-eyebrow">
                  {activeProduct.brand} • {activeProduct.type} • {activeProduct.sku}
                </div>
                <h2 id="prod-modal-title" className="font-display text-xl font-bold mt-1">
                  {activeProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeProductModal}
                aria-label="Tutup detail produk"
                className="mc-btn-secondary p-1.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-52 rounded-lg overflow-hidden border border-slate/60">
              <img
                src={activeProduct.imageUrl}
                alt={activeProduct.name}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs text-muted leading-relaxed">{activeProduct.description}</p>

            <div>
              <div className="text-xs font-bold mb-1.5">Spesifikasi Teknis</div>
              <ul className="list-disc pl-5 text-xs text-muted space-y-1">
                {activeProduct.specs.map((sp) => (
                  <li key={sp}>{sp}</li>
                ))}
              </ul>
            </div>

            <div className="mc-panel-subtle p-3 space-y-1.5 text-xs">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)]" />
                Catatan Fitment Terverifikasi
              </div>
              {activeProduct.fitments.map((f, i) => (
                <div key={i} className="text-[11.5px] text-muted border-t border-slate/40 pt-1.5">
                  <strong className="text-ivory">
                    {f.make} {f.model} ({f.yearFrom}–{f.yearTo})
                  </strong>{" "}
                  — <span className="font-semibold text-bronze">{f.state}</span>
                  {f.note ? ` • ${f.note}` : ""}
                  <div className="text-[10.5px]">
                    Ditinjau oleh {f.reviewer} ({f.verifiedAt})
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate/60">
              <div>
                <div className="font-mono text-lg font-bold tabular-nums">
                  {formatIdr(activeProduct.price)}
                </div>
                <div className="text-[11px] text-muted">{activeProduct.warrantyLabel}</div>
              </div>
              <div className="flex gap-2">
                <a href="/portal?tab=chat" className="mc-btn-secondary text-xs">
                  <HelpCircle className="w-3.5 h-3.5" /> Tanya Fitment Staf
                </a>
                <button
                  type="button"
                  disabled={getAvailableStock(activeProduct) <= 0}
                  onClick={() => {
                    reserveProduct(activeProduct.id, 1);
                    closeProductModal();
                  }}
                  className="mc-btn-primary text-xs"
                >
                  Reservasi 1 Unit
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </main>
  );
}

export default function CatalogPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <Suspense
        fallback={
          <div className="max-w-[1440px] mx-auto px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
            {[1, 2, 3].map((k) => (
              <div key={k} className="mc-panel h-72 animate-pulse bg-graphite/50" />
            ))}
          </div>
        }
      >
        <CatalogInner />
      </Suspense>
      <PublicFooter />
    </div>
  );
}
