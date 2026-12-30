"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Gauge,
  HelpCircle,
  Package,
  RotateCcw,
  Search,
  ShieldAlert,
  Wrench,
  X,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ProductVisual } from "@/components/ProductVisual";
import { PRODUCT_CATEGORIES } from "@/data/motocraft-data";
import {
  findVehicleModel,
  getModelsByMake,
  MANUFACTURERS,
  VEHICLE_MODELS,
  type ManufacturerMake,
} from "@/data/vehicle-models";
import { useMotocraft } from "@/lib/store";
import { formatIdr, formatNumber, getAvailableStock } from "@/lib/format";
import type { FitmentRecord, ProductItem } from "@/lib/types";

const PAGE_SIZE = 12;

function CatalogInner() {
  const searchParams = useSearchParams();
  const { products, motorcycles, reserveProduct } = useMotocraft();

  const initialMake = searchParams.get("make") || "Semua Merek";
  const initialModel =
    searchParams.get("model") ||
    (initialMake === "Semua Merek"
      ? "Semua Model"
      : getModelsByMake(initialMake)[0]?.model || "Semua Model");
  const initialType = (searchParams.get("type") as
    | "Semua"
    | "Genuine OEM"
    | "Aftermarket"
    | "Modifikasi"
    | null) || "Semua";

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get("category") || "Semua Kategori"
  );
  const [selectedMake, setSelectedMake] = useState<string>(initialMake);
  const [selectedModel, setSelectedModel] = useState<string>(initialModel);
  const [selectedYear, setSelectedYear] = useState<string>(searchParams.get("year") || "2024");
  const [partType, setPartType] = useState<"Semua" | "Genuine OEM" | "Aftermarket" | "Modifikasi">(
    ["Semua", "Genuine OEM", "Aftermarket", "Modifikasi"].includes(initialType)
      ? initialType
      : "Semua"
  );
  const [query, setQuery] = useState<string>(searchParams.get("q") || "");
  const [selectedBrand, setSelectedBrand] = useState<string>(
    searchParams.get("brand") || "Semua Produsen"
  );
  const [sortBy, setSortBy] = useState<"relevance" | "price_asc" | "price_desc">("relevance");
  const [priceRange, setPriceRange] = useState<
    "all" | "under_1m" | "1m_5m" | "5m_15m" | "over_15m"
  >("all");
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyMatchingMake, setOnlyMatchingMake] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  // Available models dynamically scoped to selected manufacturer
  const availableModels = useMemo(() => {
    if (selectedMake === "Semua Merek") return VEHICLE_MODELS;
    return getModelsByMake(selectedMake);
  }, [selectedMake]);

  // Active selected vehicle spec for Motorcycle Compatibility Checker dynamic HD photo
  const activeVehicleSpec = useMemo(() => {
    if (selectedMake === "Semua Merek") return null;
    if (selectedModel !== "Semua Model") {
      return (
        findVehicleModel(selectedMake, selectedModel) ??
        getModelsByMake(selectedMake)[0] ??
        null
      );
    }
    return getModelsByMake(selectedMake)[0] ?? null;
  }, [selectedMake, selectedModel]);

  // Dynamic year options based on selected vehicle production range
  const yearOptions = useMemo(() => {
    const start = activeVehicleSpec?.yearFrom ?? 2018;
    const end = activeVehicleSpec?.yearTo ?? 2025;
    const years: number[] = [];
    for (let y = end; y >= start; y--) years.push(y);
    return years;
  }, [activeVehicleSpec]);

  // Keep selectedYear valid when switching model
  useEffect(() => {
    if (yearOptions.length > 0 && !yearOptions.includes(Number(selectedYear))) {
      setSelectedYear(String(yearOptions[0]));
    }
  }, [yearOptions, selectedYear]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedMake, selectedModel, selectedYear, partType, selectedBrand, query, sortBy, priceRange, onlyInStock, onlyMatchingMake]);

  const brandOptions = useMemo(() => {
    return ["Semua Produsen", ...Array.from(new Set(products.map((p) => p.brand))).sort()];
  }, [products]);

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
    if (exact) return exact;

    const sameMakeDifferentModel = item.fitments.find((f) => f.make === selectedMake);
    if (sameMakeDifferentModel) {
      return {
        make: selectedMake,
        model: selectedModel === "Semua Model" ? sameMakeDifferentModel.model : selectedModel,
        yearFrom: yr,
        yearTo: yr,
        state: "Compatibility Not Verified",
        note: `Part terverifikasi untuk ${sameMakeDifferentModel.make} ${sameMakeDifferentModel.model} (${sameMakeDifferentModel.yearFrom}–${sameMakeDifferentModel.yearTo}). Perlu verifikasi staf untuk ${selectedModel}.`,
        reviewer: "Perlu Konfirmasi Staf",
        verifiedAt: "-",
      };
    }

    return {
      make: selectedMake,
      model: selectedModel === "Semua Model" ? "Model Pilihan" : selectedModel,
      yearFrom: yr,
      yearTo: yr,
      state: "Not Compatible",
      note: `Dirancang spesifik untuk pabrikan ${item.featuredForMake}, tidak kompatibel untuk ${selectedMake}.`,
      reviewer: "Sistem Verifikasi Fitment",
      verifiedAt: "-",
    };
  };

  const typeCounts = useMemo(() => {
    const base = products.filter((p) => {
      if (selectedCategory !== "Semua Kategori" && p.category !== selectedCategory) return false;
      if (onlyMatchingMake && selectedMake !== "Semua Merek") {
        const matchMake =
          p.featuredForMake === selectedMake || p.fitments.some((f) => f.make === selectedMake);
        if (!matchMake) return false;
      }
      return true;
    });
    return {
      Semua: base.length,
      "Genuine OEM": base.filter((p) => p.type === "Genuine OEM").length,
      Aftermarket: base.filter((p) => p.type === "Aftermarket").length,
      Modifikasi: base.filter((p) => p.type === "Modifikasi").length,
    };
  }, [products, selectedCategory, onlyMatchingMake, selectedMake]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== "Semua Kategori" && p.category !== selectedCategory) return false;
      if (partType !== "Semua" && p.type !== partType) return false;
      if (selectedBrand !== "Semua Produsen" && p.brand !== selectedBrand) return false;
      if (priceRange === "under_1m" && p.price >= 1000000) return false;
      if (priceRange === "1m_5m" && (p.price < 1000000 || p.price > 5000000)) return false;
      if (priceRange === "5m_15m" && (p.price <= 5000000 || p.price > 15000000)) return false;
      if (priceRange === "over_15m" && p.price <= 15000000) return false;
      if (onlyInStock && getAvailableStock(p) <= 0) return false;
      if (!p.imageUrl || !p.imageUrl.trim()) return false;
      if (onlyMatchingMake && selectedMake !== "Semua Merek") {
        const fit = resolveFitment(p);
        if (!fit || fit.state === "Not Compatible") return false;
      }
      if (q) {
        const hay = `${p.sku} ${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.type} ${p.featuredForMake} ${p.fitments
          .map((f) => `${f.make} ${f.model}`)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Prioritize verified unique real component photos & exact fitment cleanly on page 1
    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    const rank = (p: ProductItem) => {
      const photoBonus = p.imageUrl && p.imageUrl.trim() ? 0 : 2.5;
      if (selectedMake === "Semua Merek") return photoBonus;
      const fit = resolveFitment(p);
      if (!fit) return 3 + photoBonus;
      if (fit.state === "Exact Fit") return 0 + photoBonus;
      if (fit.state === "Compatible with Conditions") return 1 + photoBonus;
      if (fit.state === "Compatibility Not Verified") return 2 + photoBonus;
      return 3 + photoBonus;
    };
    return [...list].sort((a, b) => rank(a) - rank(b));
  }, [
    products,
    selectedCategory,
    partType,
    selectedBrand,
    priceRange,
    onlyInStock,
    onlyMatchingMake,
    selectedMake,
    selectedModel,
    selectedYear,
    query,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, page]);

  const resetAllFilters = () => {
    setSelectedCategory("Semua Kategori");
    setSelectedMake("Semua Merek");
    setSelectedModel("Semua Model");
    setPartType("Semua");
    setSelectedBrand("Semua Produsen");
    setPriceRange("all");
    setQuery("");
    setOnlyInStock(false);
    setOnlyMatchingMake(false);
    setSortBy("relevance");
    setPage(1);
  };

  return (
    <main
      id="main-content"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 flex-1 w-full space-y-6 mc-page-enter"
    >
      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mc-eyebrow">
            Jati Motor Atelier (MOTOCRAFT) • {products.length} Spare Part Terverifikasi • 12 Kategori
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ivory mt-1 mc-text-reveal">
            Katalog Sparepart &amp; Cek Kompatibilitas Motor
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1 max-w-3xl">
            Stok ditampilkan secara transaksional (Tersedia Dijual = Fisik − Reservasi − Alokasi).
            Setiap part OEM, aftermarket, dan modifikasi diverifikasi terhadap pabrikan, model, dan
            tahun produksi.
          </p>
        </div>
        <Link href="/kendaraan" className="mc-btn-secondary h-10 text-xs">
          <Bike className="w-4 h-4 text-bronze" /> Lihat 48 Model Kendaraan
        </Link>
      </div>

      {/* UPGRADED MOTORCYCLE COMPATIBILITY CHECKER (Dynamic HD Bike Stage + Standardized Form) */}
      <section
        aria-label="Motorcycle Compatibility Checker"
        className="mc-panel overflow-hidden border-bronze/45"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Dynamic HD Motorcycle Visual Panel */}
          <div className="lg:col-span-7 relative min-h-[270px] sm:min-h-[310px] bg-[#12151a] overflow-hidden flex flex-col justify-between p-5 sm:p-6">
            <img
              key={activeVehicleSpec?.id ?? "all-makes-stage"}
              src={activeVehicleSpec?.imageUrl ?? "/images/motocraft/workshop_garage.jpg"}
              alt={
                activeVehicleSpec
                  ? `${activeVehicleSpec.make} ${activeVehicleSpec.model} ${activeVehicleSpec.variant}`
                  : "Bengkel Spesialis Jati Motor Atelier (MOTOCRAFT)"
              }
              className="absolute inset-0 w-full h-full object-cover object-center mc-img-swap"
            />
            {/* Multi-layer adaptive scrim so typography is razor-sharp in BOTH Light & Dark Mode */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(14,17,22,0.92) 0%, rgba(14,17,22,0.72) 52%, rgba(14,17,22,0.34) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(0deg, rgba(14,17,22,0.92) 0%, rgba(14,17,22,0.35) 55%, rgba(14,17,22,0.28) 100%)",
              }}
            />

            {/* Top Badges */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0e1116]/90 backdrop-blur-sm border border-[#c29659]/60">
                <Bike className="w-3.5 h-3.5 text-[#d4aa6e]" />
                <span className="font-display text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#d4aa6e]">
                  Motorcycle Compatibility Checker
                </span>
              </div>

              {activeVehicleSpec ? (
                <span className="px-2.5 py-1 rounded-md text-[10.5px] font-semibold bg-[#0e1116]/90 backdrop-blur-sm border border-white/25 text-[#f2efe9]">
                  {activeVehicleSpec.exactModelPhoto
                    ? "Foto Model Spesifik • HD"
                    : `Referensi Keluarga ${activeVehicleSpec.make}`}
                </span>
              ) : null}
            </div>

            {/* Bottom Active Configuration & Technical Specs */}
            <div className="relative z-10 space-y-3 mt-10">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d4aa6e]">
                  Konfigurasi Aktif
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f2efe9] mt-0.5 leading-tight">
                  {selectedMake === "Semua Merek"
                    ? "Semua Pabrikan • Pilih Motor untuk Cek Fitment"
                    : `${selectedMake} • ${
                        selectedModel === "Semua Model"
                          ? `Seluruh Model (${availableModels.length})`
                          : selectedModel
                      } • Tahun ${selectedYear}`}
                </h2>
              </div>

              {activeVehicleSpec ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  <div className="rounded-lg bg-[#0e1116]/80 backdrop-blur-sm border border-white/15 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#b8b5ad] flex items-center gap-1">
                      <Gauge className="w-3 h-3 text-[#d4aa6e]" /> Mesin &amp; Kategori
                    </div>
                    <div className="text-xs font-bold text-[#f2efe9] mt-0.5 font-mono">
                      {formatNumber(activeVehicleSpec.engineCc)} cc • {activeVehicleSpec.category}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#0e1116]/80 backdrop-blur-sm border border-white/15 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#b8b5ad] flex items-center gap-1">
                      <Wrench className="w-3 h-3 text-[#62d4c8]" /> Pelumas Pabrikan
                    </div>
                    <div className="text-xs font-semibold text-[#f2efe9] mt-0.5 truncate">
                      {activeVehicleSpec.basicSpecs.recommendedOil}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#0e1116]/80 backdrop-blur-sm border border-white/15 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#b8b5ad]">
                      Sistem Rem Depan
                    </div>
                    <div className="text-xs font-semibold text-[#f2efe9] mt-0.5 truncate">
                      {activeVehicleSpec.basicSpecs.frontBrake}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#d5d2ca] max-w-lg leading-relaxed">
                  Pilih pabrikan, model, dan tahun kendaraan pada panel di samping (atau pilih
                  langsung dari Garasi Saya) untuk melihat pratinjau kendaraan serta menyaring
                  kecocokan sparepart secara otomatis.
                </p>
              )}
            </div>
          </div>

          {/* Standardized Zero-Overlap Vehicle Selection Form */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-surface flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-[color:var(--mc-line)]">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-bold text-ivory">
                  Pilih Spesifikasi Kendaraan Anda
                </div>
                <p className="text-[11.5px] text-muted mt-0.5">
                  Perubahan merek, model, atau tahun langsung memperbarui gambar &amp; status
                  fitment.
                </p>
              </div>

              <div className="space-y-3">
                {/* Garage Quick Picker */}
                <div>
                  <label
                    htmlFor="garage-picker"
                    className="block text-[11.5px] font-semibold text-ivory mb-1.5"
                  >
                    Dari Garasi Saya (Cepat)
                  </label>
                  <div className="mc-select-box">
                    <select
                      id="garage-picker"
                      onChange={(e) => e.target.value && applyGarageBike(e.target.value)}
                      defaultValue=""
                    >
                      <option value="">Pilih motor terdaftar di akun...</option>
                      {motorcycles.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.make} {m.model} {m.variant} ({m.year})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 mc-select-chevron" />
                  </div>
                </div>

                {/* Make + Year */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="make-picker"
                      className="block text-[11.5px] font-semibold text-ivory mb-1.5"
                    >
                      Pabrikan / Merek
                    </label>
                    <div className="mc-select-box">
                      <select
                        id="make-picker"
                        value={selectedMake}
                        onChange={(e) => {
                          const nextMake = e.target.value;
                          setSelectedMake(nextMake);
                          if (nextMake === "Semua Merek") {
                            setSelectedModel("Semua Model");
                          } else {
                            const firstModel = getModelsByMake(nextMake)[0]?.model ?? "Semua Model";
                            setSelectedModel(firstModel);
                          }
                        }}
                      >
                        <option value="Semua Merek">Semua Merek</option>
                        {MANUFACTURERS.map((mk: ManufacturerMake) => (
                          <option key={mk} value={mk}>
                            {mk} (12 Model)
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 mc-select-chevron" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="year-picker"
                      className="block text-[11.5px] font-semibold text-ivory mb-1.5"
                    >
                      Tahun Produksi
                    </label>
                    <div className="mc-select-box">
                      <select
                        id="year-picker"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="font-mono"
                      >
                        {yearOptions.map((y) => (
                          <option key={y} value={String(y)}>
                            {y}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 mc-select-chevron" />
                    </div>
                  </div>
                </div>

                {/* Model Picker — ALL 12 models for selected make */}
                <div>
                  <label
                    htmlFor="model-picker"
                    className="block text-[11.5px] font-semibold text-ivory mb-1.5"
                  >
                    Model Kendaraan ({availableModels.length} Pilihan Tersedia)
                  </label>
                  <div className="mc-select-box">
                    <select
                      id="model-picker"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                    >
                      <option value="Semua Model">Semua Model {selectedMake !== "Semua Merek" ? selectedMake : ""}</option>
                      {availableModels.map((v) => (
                        <option key={v.id} value={v.model}>
                          {v.model} ({v.engineCc} cc • {v.yearFrom}–{v.yearTo})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 mc-select-chevron" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[color:var(--mc-line)] flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-ivory font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMatchingMake}
                  onChange={(e) => setOnlyMatchingMake(e.target.checked)}
                  className="w-4 h-4 accent-[#855e28]"
                />
                <span>Hanya tampilkan part cocok untuk pabrikan ini</span>
              </label>

              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-bronze hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STANDARDIZED ZERO-OVERLAP SEARCH, CATEGORY DROPDOWN & TYPE TABS */}
      <section aria-label="Filter dan Pencarian Katalog" className="mc-panel p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Category Dropdown — Zero overlap between Filter icon, text, and Chevron */}
          <div className="md:col-span-3">
            <label
              htmlFor="category-dropdown"
              className="block text-[11.5px] font-semibold text-ivory mb-1.5"
            >
              Kategori Komponen (12)
            </label>
            <div className="mc-select-box border-bronze/55">
              <Filter className="w-4 h-4 text-bronze shrink-0" aria-hidden="true" />
              <select
                id="category-dropdown"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>
          </div>

          {/* Product Manufacturer / Brand Dropdown */}
          <div className="md:col-span-2">
            <label
              htmlFor="brand-dropdown"
              className="block text-[11.5px] font-semibold text-ivory mb-1.5"
            >
              Merek Produk
            </label>
            <div className="mc-select-box">
              <select
                id="brand-dropdown"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
              >
                {brandOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>
          </div>

          {/* Price Range Filter Dropdown (Requirement 2C) */}
          <div className="md:col-span-2">
            <label
              htmlFor="price-range-dropdown"
              className="block text-[11.5px] font-semibold text-ivory mb-1.5"
            >
              Rentang Harga
            </label>
            <div className="mc-select-box">
              <select
                id="price-range-dropdown"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
              >
                <option value="all">Semua Harga</option>
                <option value="under_1m">&lt; Rp 1 Juta</option>
                <option value="1m_5m">Rp 1 Jt – 5 Jt</option>
                <option value="5m_15m">Rp 5 Jt – 15 Jt</option>
                <option value="over_15m">&gt; Rp 15 Juta</option>
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>
          </div>

          {/* Search Input — Flex container guarantees magnifying glass NEVER overlaps placeholder/text */}
          <div className="md:col-span-3">
            <label
              htmlFor="catalog-search"
              className="block text-[11.5px] font-semibold text-ivory mb-1.5"
            >
              Pencarian Produk, SKU, atau Motor
            </label>
            <div className="mc-search-box">
              <Search className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari piston, baut, ZX-4RR, Brembo..."
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus kata kunci pencarian"
                  className="text-muted hover:text-ivory p-1 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-2">
            <label
              htmlFor="sort-select"
              className="block text-[11.5px] font-semibold text-ivory mb-1.5"
            >
              Urutkan
            </label>
            <div className="mc-select-box">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="relevance">Relevansi</option>
                <option value="price_asc">Termurah</option>
                <option value="price_desc">Termahal</option>
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Product Type Filter Tabs + In Stock Toggle + Result Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[color:var(--mc-line)]">
          <div
            role="group"
            aria-label="Filter Klasifikasi Sparepart"
            className="flex flex-wrap gap-1.5"
          >
            {(["Semua", "Genuine OEM", "Aftermarket", "Modifikasi"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPartType(t)}
                aria-pressed={partType === t}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  partType === t
                    ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze"
                    : "bg-obsidian text-muted border-[color:var(--mc-slate)] hover:text-ivory hover:border-bronze"
                }`}
              >
                <span>{t}</span>
                <span className="font-mono text-[11px] opacity-85">({typeCounts[t]})</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 text-ivory font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 accent-[#855e28]"
              />
              <span>Tersedia saja</span>
            </label>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)] font-semibold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Foto Produk Unik
            </span>
            <span className="text-muted font-mono">
              Menampilkan <strong className="text-ivory">{filteredProducts.length}</strong> produk
            </span>
          </div>
        </div>
      </section>

      {/* Product Grid — Max 3 columns on desktop so Card & "Reservasi" Button NEVER clip */}
      {filteredProducts.length === 0 ? (
        <div className="mc-panel p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-muted mx-auto" />
          <h2 className="font-display text-lg font-bold text-ivory">
            Tidak ada sparepart yang cocok dengan filter saat ini
          </h2>
          <p className="text-xs text-muted max-w-md mx-auto">
            Coba ubah kategori dropdown, jenis produk, atau reset filter untuk menampilkan seluruh{" "}
            {products.length} produk katalog terverifikasi.
          </p>
          <button type="button" onClick={resetAllFilters} className="mc-btn-primary text-xs">
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedProducts.map((p, idx) => {
              const avail = getAvailableStock(p);
              const fit = resolveFitment(p);
              const fitBadgeClass =
                fit?.state === "Exact Fit"
                  ? "bg-[#0e1116]/95 text-[#62d4c8] border-[#2d9c91]/80"
                  : fit?.state === "Compatible with Conditions"
                  ? "bg-[#0e1116]/95 text-[#f0be6a] border-[#d69b42]/80"
                  : fit?.state === "Not Compatible"
                  ? "bg-[#0e1116]/95 text-[#f59292] border-[#cf5b5b]/80"
                  : "bg-[#0e1116]/95 text-[#e6e3db] border-white/30";

              const stockLabel =
                avail <= 0 ? "Stok Habis" : avail <= p.reorderLevel ? `Terbatas (${avail})` : `Tersedia (${avail})`;

              const staggerClass =
                idx % 6 === 0
                  ? ""
                  : idx % 6 === 1
                  ? "mc-stagger-1"
                  : idx % 6 === 2
                  ? "mc-stagger-2"
                  : idx % 6 === 3
                  ? "mc-stagger-3"
                  : idx % 6 === 4
                  ? "mc-stagger-4"
                  : "mc-stagger-5";

              return (
                <article
                  key={p.id}
                  className={`group mc-panel mc-card-interactive mc-card-stagger ${staggerClass} overflow-hidden flex flex-col h-full`}
                >
                  {/* Uniform 4:3 Accurate HD Image or Technical Spec Placeholder */}
                  <div className="relative aspect-[4/3] w-full bg-obsidian border-b border-[color:var(--mc-line)] overflow-hidden">
                    <ProductVisual product={p} />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#0e1116]/95 text-[#f2efe9] border border-white/20 backdrop-blur-sm">
                      {p.type}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-[10.5px] font-mono font-semibold bg-[#0e1116]/95 text-[#d4aa6e] border border-[#c29659]/60 backdrop-blur-sm">
                      {p.brand}
                    </span>
                    {fit ? (
                      <span
                        className={`absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate px-2.5 py-1 rounded-md text-[11px] font-semibold border backdrop-blur-sm ${fitBadgeClass}`}
                      >
                        {fit.state === "Exact Fit"
                          ? `Exact Fit • ${fit.make} ${fit.model}`
                          : fit.state === "Compatible with Conditions"
                          ? `Kompatibel Bersyarat • ${fit.make}`
                          : fit.state === "Not Compatible"
                          ? `Tidak Kompatibel (${selectedMake})`
                          : "Perlu Verifikasi Staf"}
                      </span>
                    ) : null}
                  </div>

                  {/* Consistent Product Info & Unclipped Footer */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted">
                      <span className="truncate font-medium">
                        {p.category} • {p.subcategory}
                      </span>
                      <span className="font-mono shrink-0">{p.sku}</span>
                    </div>

                    <h2 className="font-display font-bold text-[15px] text-ivory leading-snug mt-1.5 line-clamp-2 min-h-[2.6rem]">
                      {p.name}
                    </h2>

                    <p className="text-xs text-muted leading-relaxed mt-1.5 line-clamp-2 min-h-[2.25rem]">
                      {p.description}
                    </p>

                    <div className="mt-2.5 space-y-1">
                      <div className="text-[11px] text-muted truncate">
                        Kompatibel:{" "}
                        <strong className="text-ivory">
                          {p.fitments[0]?.make} {p.fitments[0]?.model} ({p.fitments[0]?.yearFrom}–
                          {p.fitments[0]?.yearTo})
                        </strong>
                      </div>
                      {p.safetyCritical ? (
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[color:var(--mc-amber-text)]">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          <span>Komponen keselamatan — pasang di bengkel</span>
                        </div>
                      ) : null}
                    </div>

                    {/* Pinned Bottom Area: Price/Stock stacked ABOVE Full-Width Detail & Reservasi Buttons */}
                    <div className="mt-auto pt-4 border-t border-[color:var(--mc-line)] space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="font-mono font-bold text-base text-ivory tabular-nums">
                          {formatIdr(p.price)}
                        </div>
                        <div
                          className="text-[11.5px] font-mono font-semibold"
                          style={{
                            color:
                              avail <= 0
                                ? "var(--mc-red-text)"
                                : avail <= p.reorderLevel
                                ? "var(--mc-amber-text)"
                                : "var(--mc-teal-text)",
                          }}
                        >
                          {stockLabel}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => openProductModal(p)}
                          className="mc-btn-secondary w-full h-10 text-xs"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          disabled={avail <= 0}
                          onClick={() => reserveProduct(p.id, 1)}
                          className="mc-btn-primary w-full h-10 text-xs"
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

          {/* Pagination Controls */}
          {totalPages > 1 ? (
            <nav
              aria-label="Navigasi Halaman Katalog"
              className="flex flex-wrap items-center justify-between gap-3 pt-2"
            >
              <span className="text-xs text-muted font-mono">
                Halaman <strong className="text-ivory">{page}</strong> dari{" "}
                <strong className="text-ivory">{totalPages}</strong> ({filteredProducts.length}{" "}
                produk)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 380, behavior: "smooth" });
                  }}
                  className="mc-btn-secondary h-9 px-3 text-xs"
                >
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, idx) => {
                  const startPage = Math.max(1, Math.min(page - 2, totalPages - 4));
                  const pageNum = startPage + idx;
                  if (pageNum > totalPages) return null;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setPage(pageNum);
                        window.scrollTo({ top: 380, behavior: "smooth" });
                      }}
                      aria-current={page === pageNum ? "page" : undefined}
                      className={`h-9 min-w-[36px] px-2.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                        page === pageNum
                          ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze"
                          : "bg-surface text-ivory border-[color:var(--mc-slate)] hover:border-bronze"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 380, behavior: "smooth" });
                  }}
                  className="mc-btn-secondary h-9 px-3 text-xs"
                >
                  Berikutnya <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </nav>
          ) : null}
        </>
      )}

      {/* Safety-Critical Notice Footer */}
      <div className="mc-panel-subtle p-4 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-start sm:items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[color:var(--mc-amber-text)] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className="text-ivory">Integritas Fitment &amp; Keselamatan:</strong> Komponen
            modifikasi dan aftermarket tidak pernah dianggap universal. Sistem hanya menandai cocok
            bila model dan rentang tahun terverifikasi secara teknis.
          </span>
        </span>
      </div>

      {/* Native Accessible Product Detail Dialog */}
      <dialog ref={dialogRef} className="mc-dialog shadow-2xl" aria-labelledby="prod-modal-title">
        {activeProduct ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mc-eyebrow">
                  {activeProduct.brand} • {activeProduct.type} • {activeProduct.sku}
                </div>
                <h2 id="prod-modal-title" className="font-display text-xl font-bold text-ivory mt-1">
                  {activeProduct.name}
                </h2>
                <div className="text-xs text-muted mt-0.5">
                  {activeProduct.category} — {activeProduct.subcategory} • Rak{" "}
                  <span className="font-mono">{activeProduct.warehouseBin}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeProductModal}
                aria-label="Tutup detail produk"
                className="mc-btn-secondary h-9 w-9 p-0 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-[color:var(--mc-line)] bg-obsidian">
              <ProductVisual product={activeProduct} />
            </div>

            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              {activeProduct.description}
            </p>

            <div>
              <div className="text-xs font-bold text-ivory mb-1.5">Spesifikasi Teknis</div>
              <ul className="list-disc pl-5 text-xs text-muted space-y-1">
                {activeProduct.specs.map((sp) => (
                  <li key={sp}>{sp}</li>
                ))}
              </ul>
            </div>

            <div className="mc-panel-subtle p-3.5 space-y-2 text-xs">
              <div className="font-bold text-ivory flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)]" />
                Daftar Kendaraan Kompatibel Terverifikasi
              </div>
              {activeProduct.fitments.map((f, i) => (
                <div
                  key={i}
                  className="text-xs text-muted border-t border-[color:var(--mc-line)] pt-2"
                >
                  <strong className="text-ivory">
                    {f.make} {f.model} ({f.yearFrom}–{f.yearTo})
                  </strong>{" "}
                  — <span className="font-semibold text-bronze">{f.state}</span>
                  {f.note ? <div className="mt-0.5">{f.note}</div> : null}
                  <div className="text-[11px] mt-0.5">
                    Verifikator: {f.reviewer} ({f.verifiedAt})
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[color:var(--mc-line)]">
              <div>
                <div className="font-mono text-lg font-bold text-ivory tabular-nums">
                  {formatIdr(activeProduct.price)}
                </div>
                <div className="text-[11.5px] text-muted">
                  Tersedia: {getAvailableStock(activeProduct)} unit • {activeProduct.warrantyLabel}
                </div>
              </div>
              <div className="flex gap-2">
                <Link href="/portal?tab=chat" className="mc-btn-secondary h-10 text-xs">
                  <HelpCircle className="w-3.5 h-3.5" /> Tanya Staf
                </Link>
                <button
                  type="button"
                  disabled={getAvailableStock(activeProduct) <= 0}
                  onClick={() => {
                    reserveProduct(activeProduct.id, 1);
                    closeProductModal();
                  }}
                  className="mc-btn-primary h-10 text-xs"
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
          <div className="max-w-[1440px] mx-auto px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {[1, 2, 3, 4, 5, 6].map((k) => (
              <div key={k} className="mc-panel h-80 animate-pulse bg-graphite/50" />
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
