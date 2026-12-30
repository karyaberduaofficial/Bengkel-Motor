"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "fade-up" | "slide-left" | "slide-right" | "scale" | "blur-focus" | "clip-reveal";
}

/**
 * Lightweight IntersectionObserver scroll-reveal wrapper.
 * Supports varied motion characters (fade-up, slide, scale, optical blur-to-focus, editorial clip-reveal)
 * while respecting prefers-reduced-motion and causing zero layout shift.
 */
export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "fade-up",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const baseClass =
    variant === "slide-left"
      ? "mc-reveal-left"
      : variant === "slide-right"
      ? "mc-reveal-right"
      : variant === "scale"
      ? "mc-reveal-scale"
      : variant === "blur-focus"
      ? "mc-reveal-blur"
      : variant === "clip-reveal"
      ? "mc-reveal-clip"
      : "mc-reveal";

  return (
    <div
      ref={ref}
      className={`${baseClass} ${visible ? "mc-reveal-visible" : ""} ${className}`}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
