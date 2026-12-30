import React from "react";

interface BrandLogoProps {
  size?: number;
  withTagline?: boolean;
  variant?: "auto" | "mono" | "mono-light";
  layout?: "horizontal" | "primary";
}

export function BrandEmblem({
  size = 34,
  mono = false,
  monoLight = false,
}: {
  size?: number;
  mono?: boolean;
  monoLight?: boolean;
}) {
  if (monoLight) {
    return (
      <img
        src="/brand/jma-emblem-mono-light.png"
        alt=""
        width={size}
        height={size}
        aria-hidden="true"
        className="shrink-0 object-contain select-none"
        style={{ width: size, height: size }}
      />
    );
  }

  if (mono) {
    return (
      <img
        src="/brand/jma-emblem-mono-dark.png"
        alt=""
        width={size}
        height={size}
        aria-hidden="true"
        className="shrink-0 object-contain select-none"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src="/brand/jma-emblem-dark.png"
        alt=""
        width={size}
        height={size}
        className="jma-logo-dark-only w-full h-full object-contain"
      />
      <img
        src="/brand/jma-emblem-light.png"
        alt=""
        width={size}
        height={size}
        className="jma-logo-light-only w-full h-full object-contain"
      />
    </span>
  );
}

export function BrandLogo({
  size = 32,
  withTagline = false,
  variant = "auto",
  layout = "horizontal",
}: BrandLogoProps) {
  const isMono = variant === "mono";
  const isMonoLight = variant === "mono-light";

  if (layout === "primary") {
    const primaryWidth = Math.round(size * 4.4);
    const primaryHeight = Math.round(primaryWidth * (660 / 900));
    if (isMono) {
      return (
        <img
          src="/brand/jma-logo-mono-dark.png"
          alt="Jati Motor Atelier"
          width={primaryWidth}
          height={primaryHeight}
          className="object-contain select-none"
          style={{ width: primaryWidth, height: "auto" }}
        />
      );
    }
    if (isMonoLight) {
      return (
        <img
          src="/brand/jma-logo-mono-light.png"
          alt="Jati Motor Atelier"
          width={primaryWidth}
          height={primaryHeight}
          className="object-contain select-none"
          style={{ width: primaryWidth, height: "auto" }}
        />
      );
    }
    return (
      <span className="inline-block select-none" style={{ width: primaryWidth }}>
        <img
          src="/brand/jma-logo-primary-dark.png"
          alt="Jati Motor Atelier"
          width={primaryWidth}
          height={primaryHeight}
          className="jma-logo-dark-only w-full h-auto object-contain"
        />
        <img
          src="/brand/jma-logo-primary-light.png"
          alt="Jati Motor Atelier"
          width={primaryWidth}
          height={primaryHeight}
          className="jma-logo-light-only w-full h-auto object-contain"
        />
      </span>
    );
  }

  const titlePx = Math.max(12, Math.round(size * 0.45));
  const subPx = Math.max(8, Math.round(size * 0.27));

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <BrandEmblem size={Math.round(size * 1.12)} mono={isMono} monoLight={isMonoLight} />
      <div className="leading-none">
        <div
          className="font-display font-bold tracking-[0.15em] whitespace-nowrap"
          style={{
            fontSize: `${titlePx}px`,
            color: isMono ? "#14171C" : isMonoLight ? "#F4F1EB" : "var(--mc-ivory)",
          }}
        >
          JATI MOTOR
        </div>
        <div
          className="font-display font-semibold tracking-[0.26em] mt-0.5 whitespace-nowrap"
          style={{
            fontSize: `${subPx}px`,
            color: isMono ? "#41464D" : isMonoLight ? "rgba(244,241,235,0.82)" : "var(--mc-bronze)",
          }}
        >
          ATELIER
        </div>
        {withTagline ? (
          <div
            className="font-semibold tracking-[0.16em] mt-1 whitespace-nowrap"
            style={{
              fontSize: "8px",
              color: isMono ? "#555B64" : isMonoLight ? "rgba(244,241,235,0.7)" : "var(--mc-muted)",
            }}
          >
            ENGINEERED FOR PERFORMANCE
          </div>
        ) : null}
      </div>
    </div>
  );
}
