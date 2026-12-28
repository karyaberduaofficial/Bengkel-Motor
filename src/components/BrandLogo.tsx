import React from "react";

interface BrandLogoProps {
  size?: number;
  withTagline?: boolean;
  variant?: "auto" | "mono";
}

export function BrandEmblem({ size = 34, mono = false }: { size?: number; mono?: boolean }) {
  const stroke = mono ? "#14171C" : "var(--mc-bronze)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M32 5L55 18V46L32 59L9 46V18L32 5Z" stroke={stroke} strokeWidth="2.5" />
      <path
        d="M32 11L49.5 21V43L32 53L14.5 43V21L32 11Z"
        stroke={stroke}
        strokeOpacity="0.34"
        strokeWidth="1.2"
      />
      <path
        d="M18 42V23H25L32 33.5L39 23H46V42H40.5V31.5L33.5 41H30.5L23.5 31.5V42H18Z"
        fill={stroke}
      />
      <rect x="28" y="45" width="8" height="2.4" rx="1.2" fill={stroke} />
    </svg>
  );
}

export function BrandLogo({ size = 32, withTagline = false, variant = "auto" }: BrandLogoProps) {
  const isMono = variant === "mono";
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <BrandEmblem size={size} mono={isMono} />
      <div className="leading-none">
        <div
          className="font-display font-bold tracking-[0.16em]"
          style={{
            fontSize: `${Math.round(size * 0.54)}px`,
            color: isMono ? "#14171C" : "var(--mc-ivory)",
          }}
        >
          MOTOCRAFT
        </div>
        {withTagline ? (
          <div
            className="font-semibold tracking-[0.2em] mt-1"
            style={{
              fontSize: "8.5px",
              color: isMono ? "#41464D" : "var(--mc-muted)",
            }}
          >
            ENGINEERED FOR PERFORMANCE
          </div>
        ) : null}
      </div>
    </div>
  );
}
