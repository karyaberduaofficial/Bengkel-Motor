"use client";

import { useEffect } from "react";

/**
 * Lightweight, zero-layout-shift global pointer enhancer for `.mc-card-interactive`.
 * Updates compositor-friendly CSS variables (`--mc-tilt-x`, `--mc-tilt-y`, `--mc-glow-x`, `--mc-glow-y`)
 * to create subtle 3D perspective tilt (±3.2deg) and cursor-following bronze light sheen on desktop hover.
 * Automatically disabled on touch-only devices and when `prefers-reduced-motion: reduce` is active.
 */
export function InteractiveMotionEnhancer() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduceQuery.matches || !hoverQuery.matches) return;

    let activeCard: HTMLElement | null = null;
    let rafId = 0;
    let latestEvent: PointerEvent | null = null;

    const resetCard = (card: HTMLElement | null) => {
      if (!card) return;
      card.style.removeProperty("--mc-tilt-x");
      card.style.removeProperty("--mc-tilt-y");
      card.style.removeProperty("--mc-glow-x");
      card.style.removeProperty("--mc-glow-y");
    };

    const applyTilt = () => {
      rafId = 0;
      if (!latestEvent || !activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = Math.max(0, Math.min(1, (latestEvent.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (latestEvent.clientY - rect.top) / rect.height));

      // Gentle luxury 3D perspective tilt (max ±3.2 degrees — crisp depth without wobbling text)
      const tiltY = (relX - 0.5) * 6.4;
      const tiltX = (0.5 - relY) * 5.6;

      activeCard.style.setProperty("--mc-tilt-x", `${tiltX.toFixed(2)}deg`);
      activeCard.style.setProperty("--mc-tilt-y", `${tiltY.toFixed(2)}deg`);
      activeCard.style.setProperty("--mc-glow-x", `${(relX * 100).toFixed(1)}%`);
      activeCard.style.setProperty("--mc-glow-y", `${(relY * 100).toFixed(1)}%`);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const target = e.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>(".mc-card-interactive") ?? null;

      if (card !== activeCard) {
        resetCard(activeCard);
        activeCard = card;
      }
      if (!activeCard) return;

      latestEvent = e;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTilt);
      }
    };

    const onPointerLeaveWindow = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resetCard(activeCard);
      activeCard = null;
      latestEvent = null;
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeaveWindow, { passive: true });
    window.addEventListener("blur", onPointerLeaveWindow, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resetCard(activeCard);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeaveWindow);
      window.removeEventListener("blur", onPointerLeaveWindow);
    };
  }, []);

  return null;
}
