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
 * Generates an exact precision involute-style spur gear / sprocket tooth contour
 * centered at (cx, cy) so interlocking gears mesh at physically accurate pitch ratios.
 */
function buildGearToothPath(
  cx: number,
  cy: number,
  teeth: number,
  outerR: number,
  rootR: number,
  phaseDeg = 0
): string {
  const step = (Math.PI * 2) / teeth;
  const phase = (phaseDeg * Math.PI) / 180;
  const pts: string[] = [];

  for (let i = 0; i < teeth; i += 1) {
    const base = phase + i * step;
    const a0 = base;
    const a1 = base + step * 0.16;
    const a2 = base + step * 0.34;
    const a3 = base + step * 0.5;
    const a4 = base + step * 0.84;

    const coords: [number, number][] = [
      [cx + rootR * Math.cos(a0), cy + rootR * Math.sin(a0)],
      [cx + outerR * Math.cos(a1), cy + outerR * Math.sin(a1)],
      [cx + outerR * Math.cos(a2), cy + outerR * Math.sin(a2)],
      [cx + rootR * Math.cos(a3), cy + rootR * Math.sin(a3)],
      [cx + rootR * Math.cos(a4), cy + rootR * Math.sin(a4)],
    ];

    for (let j = 0; j < coords.length; j += 1) {
      const [x, y] = coords[j];
      const cmd = i === 0 && j === 0 ? "M" : "L";
      pts.push(`${cmd}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
  }
  pts.push("Z");
  return pts.join(" ");
}

// Precomputed precision mechanical tooth paths (module = 9px: 16T pitchR=72 + 10T pitchR=45 -> C=117px)
const MAIN_DRIVE_GEAR_16T = buildGearToothPath(104, 118, 16, 80.5, 62, 0);
const PINION_GEAR_10T = buildGearToothPath(196.2, 190, 10, 53.5, 35, 29);
const REAR_SPROCKET_20T = buildGearToothPath(150, 150, 20, 138, 123, 0);

const TIRE_TREAD_ANGLES = Array.from({ length: 24 }, (_, idx) => idx * 15);
const VERNIER_TICK_ANGLES = Array.from({ length: 24 }, (_, idx) => idx * 15);
const Y_SPOKE_ANGLES = [0, 72, 144, 216, 288];
const ROTOR_BOBBIN_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
const HUB_BOLT_ANGLES = [0, 60, 120, 180, 240, 300];
const GEAR_SPOKE_ANGLES = [0, 60, 120, 180, 240, 300];
const PINION_CUTOUT_ANGLES = [0, 90, 180, 270];

/**
 * Route-aware, low-opacity luxury automotive backdrop ornaments mounted globally.
 * Combines carbon-weave micro-texture, engineering blueprint coordinate grid, ambient
 * studio glows, floating vented brake rotor, aerodynamic sportbike silhouette,
 * interlocking gears, caliper/piston line-art, and tachometer telemetry arcs.
 * Strictly pointer-events-none behind page content across both Light Mode & Dark Mode.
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
      {/* 0. Slow-flowing multi-stop ambient gradient mesh (Light & Dark calibrated) */}
      <div className="mc-backdrop-aurora mc-gradient-flow absolute -inset-[14%]" />

      {/* 1. Ultra-subtle diagonal carbon-fiber micro-weave */}
      <div className="mc-backdrop-carbon absolute inset-0" />

      {/* 2. Precision workshop blueprint coordinate grid */}
      <div className="mc-backdrop-grid absolute inset-0" />

      {/* 3. Morphing ambient studio glows with layered depth & gradual pulse */}
      <div className="mc-backdrop-glow-top mc-morph-blob absolute -top-28 -right-24 w-[620px] h-[620px]" />
      <div className="mc-backdrop-glow-bottom mc-morph-blob-rev absolute -bottom-32 -left-24 w-[580px] h-[580px]" />
      <div className="mc-backdrop-glow-mid mc-mid-glow-anim mc-morph-blob absolute top-[34%] left-[28%] w-[540px] h-[440px]" />

      {/* 4. UPPER-RIGHT PRIMARY MOTIF: Vented Floating Brake Rotor with Subtle Scroll Parallax */}
      <div className="mc-parallax-rev absolute -top-24 -right-20">
        <svg
          width="440"
          height="440"
          viewBox="0 0 360 360"
          fill="none"
          className={`mc-backdrop-motif mc-rotor-float w-[260px] h-[260px] sm:w-[410px] sm:h-[410px] ${
            variant === "auth" ? "opacity-95" : ""
          }`}
        >
          <circle
            cx="180"
            cy="180"
            r="164"
            stroke="currentColor"
            strokeWidth="1.25"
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
          <circle cx="180" cy="180" r="64" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="180" cy="180" r="28" stroke="currentColor" strokeWidth="1.5" />
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 180 180)`}>
              <line x1="180" y1="46" x2="180" y2="78" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="180" cy="96" r="3" stroke="currentColor" strokeWidth="1" />
            </g>
          ))}
        </svg>
      </div>

      {/* 5. LOWER-LEFT MOTIF: Aerodynamic Telemetry & Speed Lines with SVG Line-Draw Flow + Mid Parallax */}
      <div className="mc-parallax-mid absolute bottom-6 -left-14">
        <svg
          width="420"
          height="260"
          viewBox="0 0 420 260"
          fill="none"
          className="mc-backdrop-motif w-[240px] sm:w-[390px]"
        >
          <path
            d="M0 192 L118 192 L176 134 L388 134"
            stroke="currentColor"
            strokeWidth="1.25"
            className="mc-telemetry-draw"
          />
          <path
            d="M0 214 L134 214 L192 156 L352 156"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeDasharray="6 6"
            className="mc-telemetry-flow-dash"
          />
          <path
            d="M0 236 L148 236 L204 180 L292 180"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeDasharray="2 6"
            className="mc-telemetry-flow-dash"
          />
          <circle cx="176" cy="134" r="4.5" stroke="currentColor" strokeWidth="1.2" className="mc-pulse-glow" />
          <circle cx="388" cy="134" r="3" fill="currentColor" className="mc-pulse-glow" />
          <circle cx="352" cy="156" r="2.5" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      {/* 6. LOWER-RIGHT MOTIF: Minimalist Sportbike Aerodynamic Silhouette Line-Art with Scroll Parallax */}
      <div
        className={`mc-parallax-slow absolute bottom-4 right-4 ${
          variant === "catalog" ? "hidden sm:block" : ""
        }`}
      >
        <svg
          width="460"
          height="220"
          viewBox="0 0 460 220"
          fill="none"
          className="mc-backdrop-silhouette mc-silhouette-glide w-[260px] sm:w-[400px] lg:w-[460px]"
        >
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

        <path
          d="M52 104 L112 96 L154 114 L214 94 C244 84 274 86 298 96 L338 78 L368 96 L396 116 L356 154"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
      </div>

      {/* 7. ROUTE-SPECIFIC SECONDARY MOTIF (Upper Left — gently floating across all page variants) */}
      {variant === "auth" ? (
        /* Auth (/masuk): Precision Interlocking Workshop Gears + Blueprint Corner Brackets */
        <svg
          width="300"
          height="300"
          viewBox="0 0 280 280"
          fill="none"
          className="mc-backdrop-motif mc-motif-float absolute top-20 left-4 hidden sm:block w-[220px] h-[220px]"
        >
          <path d="M16 54 L16 16 L54 16" stroke="currentColor" strokeWidth="1.5" />
          <g className="mc-gear-spin-slow">
            <circle cx="110" cy="116" r="46" stroke="currentColor" strokeWidth="1.35" strokeDasharray="8 6" />
            <circle cx="110" cy="116" r="24" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="110" cy="116" r="7" stroke="currentColor" strokeWidth="1.4" />
          </g>
          <g className="mc-gear-spin-reverse">
            <circle cx="182" cy="176" r="30" stroke="currentColor" strokeWidth="1.25" strokeDasharray="6 5" />
            <circle cx="182" cy="176" r="13" stroke="currentColor" strokeWidth="1.1" />
          </g>
          <line x1="110" y1="116" x2="182" y2="176" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" />
        </svg>
      ) : variant === "catalog" ? (
        /* Catalog & Detailing (/katalog, /layanan): Mechanical Engine Piston & Measurement Crosshair */
        <svg
          width="280"
          height="280"
          viewBox="0 0 240 240"
          fill="none"
          className="mc-backdrop-motif mc-motif-float absolute top-20 left-4 hidden md:block w-[210px] h-[210px]"
        >
          <g className="mc-piston-stroke">
            <rect x="64" y="34" width="76" height="58" rx="6" stroke="currentColor" strokeWidth="1.3" />
            <line x1="64" y1="50" x2="140" y2="50" stroke="currentColor" strokeWidth="1" />
            <line x1="64" y1="60" x2="140" y2="60" stroke="currentColor" strokeWidth="1" />
            <circle cx="102" cy="76" r="8" stroke="currentColor" strokeWidth="1.2" />
            <path d="M95 84 L89 156 L115 156 L109 84" stroke="currentColor" strokeWidth="1.2" />
          </g>
          <g className="mc-gear-spin-slow">
            <circle cx="102" cy="172" r="22" stroke="currentColor" strokeWidth="1.35" strokeDasharray="6 5" />
            <circle cx="102" cy="172" r="9" stroke="currentColor" strokeWidth="1.2" />
          </g>
          <path d="M24 34 L48 34 M36 22 L36 46" stroke="currentColor" strokeWidth="1" />
          <path d="M168 188 L196 188 M182 174 L182 202" stroke="currentColor" strokeWidth="1" />
        </svg>
      ) : variant === "dashboard" ? (
        /* Dashboards (/portal, /admin, /mekanik, /kepala-mekanik, /kasir, /owner): Precision Tachometer Arc */
        <svg
          width="280"
          height="280"
          viewBox="0 0 240 240"
          fill="none"
          className="mc-backdrop-motif mc-motif-float absolute top-16 left-6 hidden md:block w-[205px] h-[205px]"
        >
          <path
            d="M40 162 A90 90 0 1 1 200 162"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeDasharray="6 6"
          />
          <path d="M62 154 A68 68 0 1 1 178 154" stroke="currentColor" strokeWidth="1" />
          <path d="M158 58 A90 90 0 0 1 200 130" stroke="currentColor" strokeWidth="2.2" />
          <line
            x1="120"
            y1="120"
            x2="174"
            y2="82"
            stroke="currentColor"
            strokeWidth="1.3"
            className="mc-tacho-sweep"
          />
          <circle cx="120" cy="120" r="6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ) : (
        /* Public Pages (/, /kendaraan, /tim-ahli, /panduan): Subtle Precision Corner Blueprint Frame */
        <svg
          width="240"
          height="240"
          viewBox="0 0 220 220"
          fill="none"
          className="mc-backdrop-motif mc-motif-float absolute top-20 left-5 hidden lg:block w-[180px] h-[180px]"
        >
          <path d="M18 74 L18 18 L74 18" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="44" cy="44" r="14" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
          <line x1="18" y1="98" x2="58" y2="98" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 4" />
        </svg>
      )}

      {/* 8. MID-LEFT EDGE ORNAMENT: Interlocking CNC Spur Gear (16T CW) & Meshed Pinion (10T CCW) */}
      <div
        data-ornament-rotator="meshing-gears"
        className="absolute top-[41%] -left-24 lg:-left-20 hidden md:block"
      >
        <div className="mc-wheel-aura absolute inset-6 rounded-full blur-2xl" />
        <svg
          width="285"
          height="285"
          viewBox="0 0 275 275"
          fill="none"
          className="mc-backdrop-wheel relative w-[225px] h-[225px] lg:w-[270px] lg:h-[270px]"
        >
          {/* 16-Tooth Primary Drive Gear — Clockwise (52s) */}
          <g className="mc-rot-gear-cw" style={{ transformOrigin: "104px 118px" }}>
            <path
              d={MAIN_DRIVE_GEAR_16T}
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <circle cx="104" cy="118" r="53" stroke="currentColor" strokeWidth="1.15" />
            <circle
              cx="104"
              cy="118"
              r="45"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeDasharray="4 5"
            />
            <circle cx="104" cy="118" r="22" stroke="currentColor" strokeWidth="1.35" />
            <circle cx="104" cy="118" r="9.5" stroke="currentColor" strokeWidth="1.3" />
            {GEAR_SPOKE_ANGLES.map((deg) => (
              <g key={deg} transform={`rotate(${deg} 104 118)`}>
                <line x1="104" y1="73" x2="104" y2="96" stroke="currentColor" strokeWidth="2.1" />
                <circle cx="104" cy="84" r="3" stroke="currentColor" strokeWidth="1" />
              </g>
            ))}
          </g>

          {/* 10-Tooth Companion Pinion Gear — Counter-Clockwise (32.5s = exact 10/16 mesh ratio) */}
          <g
            className="mc-rot-pinion-ccw mc-backdrop-wheel-accent"
            style={{ transformOrigin: "196.2px 190px" }}
          >
            <path
              d={PINION_GEAR_10T}
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="196.2" cy="190" r="27" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="196.2" cy="190" r="11" stroke="currentColor" strokeWidth="1.35" />
            {PINION_CUTOUT_ANGLES.map((deg) => (
              <circle
                key={deg}
                cx="196.2"
                cy="171"
                r="3.2"
                stroke="currentColor"
                strokeWidth="1.05"
                transform={`rotate(${deg} 196.2 190)`}
              />
            ))}
          </g>
        </svg>
      </div>

      {/* 9. MID-RIGHT EDGE ORNAMENT: Forged Y-Spoke Motorcycle Wheel & Grooved Sport Tire */}
      <div
        data-ornament-rotator="forged-wheel"
        className="absolute top-[37%] -right-32 sm:-right-36 lg:-right-32"
      >
        <div className="mc-wheel-aura absolute inset-8 rounded-full blur-3xl" />
        <svg
          width="360"
          height="360"
          viewBox="0 0 360 360"
          fill="none"
          className="mc-backdrop-wheel relative w-[210px] h-[210px] sm:w-[290px] sm:h-[290px] lg:w-[345px] lg:h-[345px]"
        >
          <g className="mc-rot-wheel-ccw" style={{ transformOrigin: "180px 180px" }}>
            {/* Outer Sport Tire Profile + Directional Grooved Tread Sipes */}
            <circle cx="180" cy="180" r="168" stroke="currentColor" strokeWidth="1.5" />
            <circle
              cx="180"
              cy="180"
              r="161"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeDasharray="10 6"
            />
            <circle cx="180" cy="180" r="146" stroke="currentColor" strokeWidth="1.25" />
            {TIRE_TREAD_ANGLES.map((deg) => (
              <g key={deg} transform={`rotate(${deg} 180 180)`}>
                <path
                  d="M176 14 L183 32"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                />
                <path
                  d="M185 18 L188 28"
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Forged Superbike Rim Barrel */}
            <circle cx="180" cy="180" r="139" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="180" cy="180" r="131" stroke="currentColor" strokeWidth="1.15" />

            {/* 5 Forged Y-Spokes */}
            {Y_SPOKE_ANGLES.map((deg) => (
              <g key={deg} transform={`rotate(${deg} 180 180)`}>
                <path
                  d="M174 146 L168 92 L149 52"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M186 146 L192 92 L211 52"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M178 96 L180 51 L182 96"
                  stroke="currentColor"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Inner Floating Brake Rotor Carrier & Bobbins */}
            <circle
              cx="180"
              cy="180"
              r="98"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeDasharray="6 4"
            />
            <circle cx="180" cy="180" r="76" stroke="currentColor" strokeWidth="1.1" />
            {ROTOR_BOBBIN_ANGLES.map((deg) => (
              <circle
                key={deg}
                cx="180"
                cy="93"
                r="3.2"
                stroke="currentColor"
                strokeWidth="1.1"
                transform={`rotate(${deg} 180 180)`}
              />
            ))}

            {/* Central Wheel Hub & Axle Bolts */}
            <circle cx="180" cy="180" r="38" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="180" cy="180" r="15" stroke="currentColor" strokeWidth="1.5" />
            {HUB_BOLT_ANGLES.map((deg) => (
              <circle
                key={deg}
                cx="180"
                cy="154"
                r="2.4"
                stroke="currentColor"
                strokeWidth="1.1"
                transform={`rotate(${deg} 180 180)`}
              />
            ))}
          </g>
        </svg>
      </div>

      {/* 10. LOWER-LEFT CORNER ORNAMENT: Counter-Rotating Rear Chain Sprocket & Vernier Ring */}
      <div
        data-ornament-rotator="sprocket-ring"
        className="absolute -bottom-24 -left-24 hidden sm:block"
      >
        <svg
          width="300"
          height="300"
          viewBox="0 0 300 300"
          fill="none"
          className="mc-backdrop-wheel w-[220px] h-[220px] lg:w-[275px] lg:h-[275px]"
        >
          {/* Outer 20-Tooth Chain Sprocket — Slow Clockwise (88s) */}
          <g className="mc-rot-sprocket-cw" style={{ transformOrigin: "150px 150px" }}>
            <path
              d={REAR_SPROCKET_20T}
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <circle cx="150" cy="150" r="114" stroke="currentColor" strokeWidth="1.1" />
            <circle
              cx="150"
              cy="150"
              r="82"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="16 10"
            />
            {HUB_BOLT_ANGLES.map((deg) => (
              <circle
                key={deg}
                cx="150"
                cy="52"
                r="10"
                stroke="currentColor"
                strokeWidth="1.1"
                transform={`rotate(${deg} 150 150)`}
              />
            ))}
          </g>

          {/* Inner Precision Automotive Timing / Vernier Ring — Counter-Clockwise (58s) */}
          <g
            className="mc-rot-vernier-ccw mc-backdrop-wheel-accent"
            style={{ transformOrigin: "150px 150px" }}
          >
            <circle cx="150" cy="150" r="68" stroke="currentColor" strokeWidth="1.2" />
            <circle
              cx="150"
              cy="150"
              r="55"
              stroke="currentColor"
              strokeWidth="0.95"
              strokeDasharray="3 5"
            />
            <circle cx="150" cy="150" r="24" stroke="currentColor" strokeWidth="1.2" />
            {VERNIER_TICK_ANGLES.map((deg) => (
              <line
                key={deg}
                x1="150"
                y1="82"
                x2="150"
                y2={deg % 45 === 0 ? "93" : "88"}
                stroke="currentColor"
                strokeWidth={deg % 45 === 0 ? "1.35" : "0.95"}
                transform={`rotate(${deg} 150 150)`}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
