"use client";

import React from "react";

/**
 * Lightweight, non-intrusive automotive technical backdrop ornaments mounted globally.
 * Automatically adapts opacity and color to Light Mode and Dark Mode via CSS tokens,
 * stays behind content (pointer-events-none), and never interferes with readability or buttons.
 */
export function PageBackdropOrnaments() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none select-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle precision blueprint grid */}
      <div className="mc-backdrop-grid absolute inset-0" />

      {/* Soft top-right warm bronze studio glow */}
      <div className="mc-backdrop-glow-top absolute -top-28 -right-24 w-[520px] h-[520px] rounded-full" />

      {/* Soft bottom-left cool atelier teal/slate glow */}
      <div className="mc-backdrop-glow-bottom absolute -bottom-32 -left-24 w-[460px] h-[460px] rounded-full" />

      {/* Faint technical brake-rotor / gear motif (upper right) */}
      <svg
        width="420"
        height="420"
        viewBox="0 0 360 360"
        fill="none"
        className="mc-backdrop-motif absolute -top-20 -right-20 w-[260px] h-[260px] sm:w-[380px] sm:h-[380px]"
      >
        <circle cx="180" cy="180" r="158" stroke="currentColor" strokeWidth="1.2" strokeDasharray="8 10" />
        <circle cx="180" cy="180" r="126" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="180" cy="180" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="180" cy="180" r="34" stroke="currentColor" strokeWidth="1.5" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="180"
            y1="54"
            x2="180"
            y2="92"
            stroke="currentColor"
            strokeWidth="1.2"
            transform={`rotate(${deg} 180 180)`}
          />
        ))}
      </svg>

      {/* Faint angular racing telemetry lines (lower left) */}
      <svg
        width="360"
        height="260"
        viewBox="0 0 360 260"
        fill="none"
        className="mc-backdrop-motif absolute bottom-8 -left-12 w-[220px] sm:w-[340px]"
      >
        <path d="M0 210 L110 210 L165 155 L340 155" stroke="currentColor" strokeWidth="1.2" />
        <path d="M0 232 L126 232 L182 176 L310 176" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 6" />
        <circle cx="165" cy="155" r="4" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="340" cy="155" r="3" fill="currentColor" />
      </svg>
    </div>
  );
}
