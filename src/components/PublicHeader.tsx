"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Menu, Moon, ShieldCheck, Sun, User, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useMotocraft } from "@/lib/store";
import { getRoleHomePath, getRoleLabel, hasPermission } from "@/lib/rbac";

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog Part" },
  { href: "/layanan", label: "Detailing & Treatment" },
  { href: "/kendaraan", label: "Model Motor" },
  { href: "/panduan", label: "Artikel" },
  { href: "/tim-ahli", label: "Tim Ahli" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, currentUser } = useMotocraft();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = currentUser ? getRoleHomePath(currentUser.role) : "/masuk";
  const isStaff = currentUser ? hasPermission(currentUser.role, "mgmt.portal") : false;
  const isPortalActive =
    pathname.startsWith("/portal") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/mekanik") ||
    pathname.startsWith("/kepala-mekanik") ||
    pathname.startsWith("/kasir") ||
    pathname.startsWith("/owner");

  return (
    <header className="no-print mc-header">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-full flex items-center justify-between gap-4 lg:gap-6">
        {/* Left Zone: Consistent Brand Lockup */}
        <Link
          href="/"
          aria-label="Jati Motor Atelier (MOTOCRAFT) — Beranda"
          className="shrink-0 flex items-center gap-3 group"
        >
          <BrandLogo size={28} />
          <span className="hidden 2xl:inline-block pl-3 border-l border-[color:var(--mc-line)] text-[11px] font-semibold tracking-wide text-muted group-hover:text-ivory transition-colors">
            Jati Motor Atelier
          </span>
        </Link>

        {/* Center Zone: Proportionally Spaced Navigation (zero crowding at 1280px & 1440px) */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden xl:flex items-center justify-center gap-4 2xl:gap-7 flex-1 min-w-0 px-2"
        >
          {PUBLIC_NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative text-[12.5px] 2xl:text-[13px] whitespace-nowrap py-1.5 transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 ${
                  active
                    ? "text-ivory font-bold after:bg-bronze after:scale-x-100"
                    : "text-muted hover:text-ivory font-medium after:bg-bronze/60 after:scale-x-0 hover:after:scale-x-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={dashboardHref}
            aria-current={isPortalActive ? "page" : undefined}
            className={`relative text-[12.5px] 2xl:text-[13px] whitespace-nowrap py-1.5 transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 ${
              isPortalActive
                ? "text-ivory font-bold after:bg-bronze after:scale-x-100"
                : "text-muted hover:text-ivory font-medium after:bg-bronze/60 after:scale-x-0 hover:after:scale-x-100"
            }`}
          >
            {isStaff ? `Ruang ${getRoleLabel(currentUser!.role)}` : "Portal Pelanggan"}
          </Link>
        </nav>

        {/* Right Zone: Balanced Action Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
            title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
            className="mc-btn-secondary h-9 w-9 p-0 shrink-0"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {currentUser ? (
            <Link
              href={dashboardHref}
              className="hidden sm:inline-flex mc-btn-secondary h-9 px-3 text-xs"
            >
              {isStaff ? (
                <ShieldCheck className="w-3.5 h-3.5 text-bronze shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 text-bronze shrink-0" />
              )}
              <span className="max-w-[118px] truncate">{currentUser.displayName}</span>
            </Link>
          ) : (
            <Link href="/masuk" className="hidden sm:inline-flex mc-btn-secondary h-9 px-3.5 text-xs">
              Masuk / Daftar
            </Link>
          )}

          <Link
            href={currentUser && isStaff ? "/masuk" : "/portal?tab=booking"}
            className="mc-btn-primary h-9 px-3.5 sm:px-4 text-xs"
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{currentUser && isStaff ? "Ganti Role" : "Booking Servis"}</span>
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden mc-btn-secondary h-9 w-9 p-0 shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Tablet & Mobile Drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Navigasi Mobile"
          className="xl:hidden border-b border-[color:var(--mc-header-border)] bg-surface px-4 py-3.5 flex flex-col gap-1.5 shadow-xl mc-slide-down"
        >
          {PUBLIC_NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-bronze/15 text-ivory font-bold border border-bronze/35"
                    : "text-muted hover:text-ivory hover:bg-graphite/50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={dashboardHref}
            onClick={() => setMobileOpen(false)}
            className="px-3.5 py-2.5 rounded-lg text-sm text-ivory font-semibold bg-graphite/60"
          >
            {isStaff
              ? `Buka Dashboard ${getRoleLabel(currentUser!.role)}`
              : "Buka Portal Pelanggan"}
          </Link>
          <Link
            href="/masuk"
            onClick={() => setMobileOpen(false)}
            className="px-3.5 py-2.5 rounded-lg text-sm text-bronze font-semibold"
          >
            Masuk / Ganti Akun ({currentUser ? currentUser.displayName : "Tamu"})
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
