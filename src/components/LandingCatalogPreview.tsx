"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PackageCheck } from "lucide-react";
import { useMotocraft } from "@/lib/store";
import { formatIdr, getAvailableStock } from "@/lib/format";

type PreviewTab = "Semua" | "Genuine OEM" | "Aftermarket" | "Modifikasi";

export function LandingCatalogPreview() {
  const { products, reserveProduct } = useMotocraft();
  const [tab, setTab] = useState<PreviewTab>("Semua");

  const items = useMemo(() => {
    if (tab === "Semua") {
      // Balanced showcase: 2 OEM + 2 Aftermarket + 2 Modifikasi across distinct categories
      const oems = products.filter((p) => p.type === "Genuine OEM").filter((_, i) => i % 15 === 0).slice(0, 2);
      const afters = products.filter((p) => p.type === "Aftermarket").filter((_, i) => i % 15 === 0).slice(0, 2);
      const mods = products.filter((p) => p.type === "Modifikasi").filter((_, i) => i % 12 === 0).slice(0, 2);
      return [...oems, ...afters, ...mods];
    }
    return products
      .filter((p) => p.type === tab)
      .filter((_, i) => i % 10 === 0)
      .slice(0, 6);
  }, [products, tab]);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="mc-eyebrow">Katalog Spare Part Terverifikasi • {products.length} SKU</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-ivory">
            OEM, Aftermarket &amp; Modifikasi Khusus Pabrikan
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl">
            12 kategori lengkap dengan minimal 10 produk Genuine OEM, 10 Aftermarket resmi, serta
            komponen modifikasi spesifik model Ducati, BMW Motorrad, Kawasaki, dan Aprilia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter Jenis Produk Katalog"
            className="inline-flex flex-wrap rounded-lg border border-[color:var(--mc-slate)] bg-surface p-1 gap-1"
          >
            {(["Semua", "Genuine OEM", "Aftermarket", "Modifikasi"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  tab === t
                    ? "bg-bronze text-[color:var(--mc-bronze-fg)]"
                    : "text-muted hover:text-ivory"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <Link href="/katalog" className="mc-btn-secondary h-10 px-4 text-xs">
            <span>Buka Katalog Lengkap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Consistent Uniform Card Grid — max 3 columns so buttons & info NEVER clip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((p) => {
          const avail = getAvailableStock(p);
          const firstFit = p.fitments[0];
          const typeBadgeStyle =
            p.type === "Genuine OEM"
              ? "bg-[#12151a]/90 text-[#62d4c8] border-[#2d9c91]/60"
              : p.type === "Modifikasi"
              ? "bg-[#12151a]/90 text-[#f0be6a] border-[#d69b42]/60"
              : "bg-[#12151a]/90 text-[#f2efe9] border-[#c29659]/60";

          return (
            <article
              key={p.id}
              className="mc-panel overflow-hidden flex flex-col h-full transition-colors hover:border-bronze/70"
            >
              {/* Fixed 4:3 HD Image Area */}
              <div className="relative aspect-[4/3] w-full bg-obsidian border-b border-[color:var(--mc-line)] overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border backdrop-blur-sm ${typeBadgeStyle}`}
                  >
                    {p.type}
                  </span>
                  <span className="px-2 py-1 rounded-md text-[10.5px] font-mono font-semibold bg-[#12151a]/90 text-[#f2efe9] border border-white/20">
                    {p.featuredForMake}
                  </span>
                </div>
              </div>

              {/* Consistent Info Body */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted">
                  <span className="truncate font-medium">
                    {p.category} • {p.subcategory}
                  </span>
                  <span className="font-mono shrink-0">{p.sku}</span>
                </div>

                <h3 className="font-display font-bold text-[15px] text-ivory leading-snug mt-1.5 line-clamp-2 min-h-[2.6rem]">
                  {p.name}
                </h3>

                <p className="text-xs text-muted leading-relaxed mt-1.5 line-clamp-2 min-h-[2.25rem]">
                  {p.description}
                </p>

                {firstFit ? (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[color:var(--mc-teal-text)]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {firstFit.make} {firstFit.model} ({firstFit.yearFrom}–{firstFit.yearTo})
                    </span>
                  </div>
                ) : null}

                {/* Pinned Footer: Price & Stock above Full-Width 2-Column Action Buttons */}
                <div className="mt-auto pt-4 border-t border-[color:var(--mc-line)] space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-mono font-bold text-base text-ivory tabular-nums">
                      {formatIdr(p.price)}
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11.5px] font-mono font-semibold text-[color:var(--mc-teal-text)]">
                      <PackageCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Stok: {avail}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href={`/katalog?q=${encodeURIComponent(p.sku)}`}
                      className="mc-btn-secondary w-full h-10 text-xs"
                    >
                      Detail
                    </Link>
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
    </section>
  );
}
