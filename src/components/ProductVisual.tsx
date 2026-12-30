"use client";

import React, { useEffect, useState } from "react";
import {
  BatteryCharging,
  Cog,
  Compass,
  Disc,
  Flame,
  Footprints,
  Gauge,
  Layers,
  Shield,
  SlidersHorizontal,
  Wind,
  Wrench,
} from "lucide-react";
import type { ProductItem } from "@/lib/types";

interface ProductVisualProps {
  product: Pick<
    ProductItem,
    "name" | "sku" | "brand" | "category" | "subcategory" | "type" | "featuredForMake" | "imageUrl"
  >;
  className?: string;
  compact?: boolean;
  showWatermark?: boolean;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "Engine & Internal Components":
      return <Cog className="w-7 h-7" />;
    case "Fuel & Air Intake System":
      return <Wind className="w-7 h-7" />;
    case "Exhaust System":
      return <Flame className="w-7 h-7" />;
    case "Brake System":
      return <Disc className="w-7 h-7" />;
    case "Suspension & Steering":
      return <SlidersHorizontal className="w-7 h-7" />;
    case "Transmission & Drivetrain":
      return <Cog className="w-7 h-7" />;
    case "Electrical & Electronic Components":
      return <BatteryCharging className="w-7 h-7" />;
    case "Cooling System":
      return <Compass className="w-7 h-7" />;
    case "Wheels & Tires":
      return <Gauge className="w-7 h-7" />;
    case "Bodywork & Exterior":
      return <Layers className="w-7 h-7" />;
    case "Small Parts & Fasteners":
      return <Wrench className="w-7 h-7" />;
    case "Maintenance & Consumables":
      return <Footprints className="w-7 h-7" />;
    default:
      return <Shield className="w-7 h-7" />;
  }
}

/**
 * Renders either the exact verified HD component photo OR a clean, consistent,
 * informative technical-spec placeholder when an exact SKU/subcategory photo is not yet available.
 * Never shows an unrelated component photo pretending to be the product.
 */
export function ProductVisual({
  product,
  className = "",
  compact = false,
  showWatermark = true,
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [product.imageUrl]);

  const hasRealPhoto = Boolean(product.imageUrl && product.imageUrl.trim().length > 0 && !imgFailed);

  if (hasRealPhoto) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${className}`}
        />
        {showWatermark ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none select-none absolute z-[2] inline-flex items-center rounded bg-[#0d1016]/45 backdrop-blur-[2px] border border-white/15 ${
              compact
                ? "bottom-1.5 right-1.5 p-1 opacity-75"
                : "bottom-2 right-2 gap-1.5 px-2 py-1 opacity-70 transition-opacity duration-300 group-hover:opacity-90"
            }`}
          >
            <img
              src="/brand/jma-emblem-mono-light.png"
              alt=""
              width={compact ? 12 : 14}
              height={compact ? 12 : 14}
              className="object-contain shrink-0 opacity-90"
            />
            {!compact ? (
              <span className="font-display text-[8px] font-semibold tracking-[0.14em] uppercase text-[#f4f1eb]/85 leading-none whitespace-nowrap">
                Jati Motor Atelier
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  const accentColor =
    product.type === "Genuine OEM"
      ? "var(--mc-teal)"
      : product.type === "Modifikasi"
      ? "var(--mc-amber)"
      : "var(--mc-bronze)";

  return (
    <div
      role="img"
      aria-label={`Visual spesifikasi teknis ${product.name} (${product.sku})`}
      className={`w-full h-full flex flex-col items-center justify-center text-center px-4 py-3 select-none relative overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(circle at 50% 35%, var(--mc-bronze-dim), var(--mc-graphite-soft) 72%)",
      }}
    >
      {/* Subtle Blueprint Grid Pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.12] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--mc-slate) 1px, transparent 1px), linear-gradient(to bottom, var(--mc-slate) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div
        className={`relative z-10 flex flex-col items-center ${compact ? "gap-1.5" : "gap-2"}`}
      >
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border bg-surface shadow-sm"
          style={{ borderColor: accentColor, color: accentColor }}
        >
          {getCategoryIcon(product.category)}
        </div>
        <div className="space-y-0.5 max-w-[230px]">
          <div className="font-mono text-[10px] font-bold tracking-wider uppercase text-bronze">
            {product.brand} • {product.featuredForMake}
          </div>
          <div className="font-display text-xs font-bold text-ivory leading-snug line-clamp-1">
            {product.subcategory}
          </div>
          {!compact ? (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface/90 border border-[color:var(--mc-line)] text-[10px] text-muted font-mono mt-0.5">
              <span>Foto Produk Belum Tersedia • {product.sku}</span>
            </div>
          ) : (
            <div className="text-[9.5px] text-muted font-mono">
              Menunggu Foto Produk
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
