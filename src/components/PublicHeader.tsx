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
  { href: "/katalog", label: "Katalog & Kompatibilitas" },
  { href: "/kendaraan", label: "Model Kendaraan" },
  { href: "/panduan", label: "Artikel & Panduan" },
  { href: "/tim-ahli", label: "Tim Ahli" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, currentUser } = useMotocraft();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = currentUser ? getRoleHomePath(currentUser.role) : "/masuk";
  const isStaff = currentUser ? hasPermission(currentUser.role, "mgmt.portal") : false;

  return (
    <header className="no-print mc-header">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-4">
        <Link href="/" aria-label="MOTOCRAFT — Jati Motor Atelier Beranda" className="shrink-0">
          <BrandLogo size={28} />
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden xl:flex items-center gap-6">
          {PUBLIC_NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[13px] transition-colors py-1 border-b-2 ${
                  active
                    ? "text-ivory font-bold border-bronze"
                    : "text-muted hover:text-ivory border-transparent font-medium"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={dashboardHref}
            aria-current={
              pathname.startsWith("/portal") ||
              pathname.startsWith("/admin") ||
              pathname.startsWith("/mekanik") ||
              pathname.startsWith("/kepala-mekanik") ||
              pathname.startsWith("/kasir") ||
              pathname.startsWith("/owner")
                ? "page"
                : undefined
            }
            className={`text-[13px] transition-colors py-1 border-b-2 ${
              pathname.startsWith("/portal") ||
              pathname.startsWith("/admin") ||
              pathname.startsWith("/mekanik") ||
              pathname.startsWith("/kepala-mekanik") ||
              pathname.startsWith("/kasir") ||
              pathname.startsWith("/owner")
                ? "text-ivory font-bold border-bronze"
                : "text-muted hover:text-ivory border-transparent font-medium"
            }`}
          >
            {isStaff ? `Ruang ${getRoleLabel(currentUser!.role)}` : "Portal Pelanggan"}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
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
              <span className="max-w-[120px] truncate">{currentUser.displayName}</span>
              <span className="text-[10.5px] text-muted hidden 2xl:inline">
                ({getRoleLabel(currentUser.role)})
              </span>
            </Link>
          ) : (
            <Link href="/masuk" className="hidden sm:inline-flex mc-btn-secondary h-9 px-3.5 text-xs">
              Masuk / Daftar
            </Link>
          )}

          <Link
            href={currentUser && isStaff ? "/masuk" : "/portal?tab=booking"}
            className="mc-btn-primary h-9 px-3.5 text-xs"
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

      {mobileOpen ? (
        <nav
          aria-label="Navigasi Mobile"
          className="xl:hidden border-b border-[color:var(--mc-header-border)] bg-surface px-4 py-3 flex flex-col gap-1 shadow-lg"
        >
          {PUBLIC_NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-md text-sm ${
                  active ? "bg-bronze/15 text-ivory font-bold" : "text-muted hover:text-ivory"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={dashboardHref}
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2.5 rounded-md text-sm text-ivory font-semibold bg-graphite/60"
          >
            {isStaff
              ? `Buka Dashboard ${getRoleLabel(currentUser!.role)}`
              : "Buka Portal Pelanggan"}
          </Link>
          <Link
            href="/masuk"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2.5 rounded-md text-sm text-bronze font-semibold"
          >
            Masuk / Ganti Akun ({currentUser ? currentUser.displayName : "Tamu"})
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
