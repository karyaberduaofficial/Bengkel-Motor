"use client";

import React from "react";
import { usePathname } from "next/navigation";

type BackdropVariant = "public" | "auth" | "catalog" | "dashboard";

function resolveVariant(pathname: string): BackdropVariant {
  if (pathname.startsWith("/masuk")) return "auth";
  if (pathname.startsWith("/katalog") || pathname.startsWith("/layanan")) return "catalog";
  if (
    pathname.startsWith("/portal") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/mekanik") ||
    pathname.startsWith("/kepala-mekanik") ||
    pathname.startsWith("/kasir") ||
    pathname.startsWith("/owner")
  ) {
    return "dashboard";
  }
  return "public";
}

/**
 * Route-aware, low-opacity automotive technical backdrop ornaments mounted globally.
 * Features carbon-weave micro-texture, engineering blueprint grid, ambient studio glows,
 * aerodynamic sportbike silhouette line-art, vented brake rotor, and mechanical gears.
 * Strictly behind content (pointer-events-none, -z-10) and adapts cleanly to Light & Dark modes.
 */
export function PageBackdropOrnaments() {
  const pathname = usePathname() || "/";
  const variant = resolveVariant(pathname);

  return (
    <div
      aria-hidden="true"
      data-backdrop-variant={variant}
      className="no-print pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Ultra-subtle diagonal carbon-fiber micro-weave */}
      <div className="mc-backdrop-carbon absolute inset-0" />

      {/* Precision workshop blueprint coordinate grid */}
      <div className="mc-backdrop-grid absolute inset-0" />

      {/* Soft ambient radial studio glows (bronze + atelier teal) with subtle motion */}
      <div className="mc-backdrop-glow-top mc-ambient-glow-drift absolute -top-28 -right-24 w-[560px] h-[560px] rounded-full" />
      <div className="mc-backdrop-glow-bottom mc-ambient-glow-drift-rev absolute -bottom-32 -left-24 w-[520px] h-[520px] rounded-full" />

      {/* UPPER-RIGHT MOTIF: Vented Floating Brake Rotor / Precision Gear Schematic */}
      <svg
        width="440"
        height="440"
        viewBox="0 0 360 360"
        fill="none"
        className={`mc-backdrop-motif mc-rotor-float absolute -top-24 -right-20 w-[260px] h-[260px] sm:w-[400px] sm:h-[400px] ${
          variant === "auth" ? "opacity-90" : ""
        }`}
      >
        <circle
          cx="180"
          cy="180"
          r="164"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="10 8"
        />
        <circle cx="180" cy="180" r="134" stroke="currentColor" strokeWidth="1.5" />
        <circle
          cx="180"
          cy="180"
          r="102"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 7"
        />
        <circle cx="180" cy="180" r="64" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="180" cy="180" r="28" stroke="currentColor" strokeWidth="1.5" />
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 180 180)`}>
            <line x1="180" y1="46" x2="180" y2="78" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="180" cy="96" r="3" stroke="currentColor" strokeWidth="1" />
          </g>
        ))}
      </svg>

      {/* LOWER-LEFT MOTIF: Aerodynamic Speed & Telemetry Lines */}
      <svg
        width="420"
        height="260"
        viewBox="0 0 420 260"
        fill="none"
        className="mc-backdrop-motif mc-telemetry-pulse absolute bottom-6 -left-14 w-[240px] sm:w-[390px]"
      >
        <path
          d="M0 192 L118 192 L176 134 L388 134"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M0 214 L134 214 L192 156 L352 156"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeDasharray="6 6"
        />
        <path
          d="M0 236 L148 236 L204 180 L292 180"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeDasharray="2 6"
        />
        <circle cx="176" cy="134" r="4.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="388" cy="134" r="3" fill="currentColor" />
        <circle cx="352" cy="156" r="2.5" stroke="currentColor" strokeWidth="1" />
      </svg>

      {/* LOWER-RIGHT MOTIF: Minimalist Sportbike Aerodynamic Silhouette Line-Art */}
      <svg
        width="460"
        height="220"
        viewBox="0 0 460 220"
        fill="none"
        className={`mc-backdrop-silhouette mc-silhouette-glide absolute bottom-4 right-4 w-[260px] sm:w-[400px] lg:w-[460px] ${
          variant === "catalog" ? "hidden sm:block" : ""
        }`}
      >
        {/* Rear & Front Wheel CAD Circles */}
        <circle cx="104" cy="154" r="44" stroke="currentColor" strokeWidth="1.35" />
        <circle
          cx="104"
          cy="154"
          r="30"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="5 5"
        />
        <circle cx="104" cy="154" r="8" stroke="currentColor" strokeWidth="1.2" />

        <circle cx="356" cy="154" r="44" stroke="currentColor" strokeWidth="1.35" />
        <circle
          cx="356"
          cy="154"
          r="30"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="5 5"
        />
        <circle cx="356" cy="154" r="8" stroke="currentColor" strokeWidth="1.2" />

        {/* Superbike Tail -> Tank -> Fairing -> Nose Aerodynamic Contour */}
        <path
          d="M52 104 L112 96 L154 114 L214 94 C244 84 274 86 298 96 L338 78 L368 96 L396 116 L356 154"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Front USD Fork & Clip-On */}
        <path
          d="M312 72 L356 154"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M322 76 L352 62 L374 78"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        {/* Swingarm, Belly Pan & Under-Engine Exhaust Contour */}
        <path
          d="M104 154 L188 148 L224 168 L302 162 L334 128"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M132 140 L182 126 L262 126 L292 146"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeDasharray="4 4"
        />
        {/* Aerodynamic Wind-Tunnel Streamlines */}
        <path
          d="M210 54 C268 42 328 42 424 62"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="8 6"
        />
        <path
          d="M148 70 C216 58 296 58 438 84"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeDasharray="4 8"
        />
      </svg>

      {/* ROUTE-SPECIFIC SECONDARY ACCENT: Engine / Mechanical Gear or Tachometer Arc (Upper Left) */}
      {variant === "dashboard" || variant === "catalog" ? (
        <svg
          width="280"
          height="280"
          viewBox="0 0 240 240"
          fill="none"
          className="mc-backdrop-motif absolute top-16 left-6 hidden md:block w-[200px] h-[200px]"
        >
          <path
            d="M40 160 A90 90 0 1 1 200 160"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeDasharray="6 6"
          />
          <path d="M62 152 A68 68 0 1 1 178 152" stroke="currentColor" strokeWidth="1" />
          <line x1="120" y1="120" x2="170" y2="80" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="120" cy="120" r="6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ) : null}
    </div>
  );
}
