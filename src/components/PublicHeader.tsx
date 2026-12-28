"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Menu, Moon, ShieldCheck, Sun, User, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useMotocraft } from "@/lib/store";
import { getRoleLabel, hasPermission } from "@/lib/rbac";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog & Kompatibilitas" },
  { href: "/panduan", label: "Panduan Berkendara" },
  { href: "/tim-ahli", label: "Tim Ahli & Fasilitas" },
  { href: "/portal", label: "Portal Pelanggan" },
  { href: "/manajemen", label: "Portal Manajemen" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, currentUser } = useMotocraft();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate/60 bg-obsidian/95 backdrop-blur">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" aria-label="MOTOCRAFT Beranda" className="shrink-0">
          <BrandLogo size={30} />
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[13px] transition-colors pb-1 border-b-2 ${
                  active
                    ? "text-ivory font-bold border-bronze"
                    : "text-muted hover:text-ivory border-transparent font-medium"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
            className="mc-btn-secondary px-2.5 py-2"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {currentUser ? (
            <Link
              href={hasPermission(currentUser.role, "mgmt.portal") ? "/manajemen" : "/portal"}
              className="hidden sm:inline-flex mc-btn-secondary py-2 px-3 text-xs"
            >
              {hasPermission(currentUser.role, "mgmt.portal") ? (
                <ShieldCheck className="w-3.5 h-3.5 text-bronze" />
              ) : (
                <User className="w-3.5 h-3.5 text-bronze" />
              )}
              <span className="max-w-[130px] truncate">{currentUser.displayName}</span>
              <span className="text-[10px] text-muted hidden xl:inline">
                ({getRoleLabel(currentUser.role)})
              </span>
            </Link>
          ) : (
            <Link href="/masuk" className="hidden sm:inline-flex mc-btn-secondary py-2 px-3.5 text-xs">
              Masuk / Daftar
            </Link>
          )}

          <Link href="/portal?tab=booking" className="mc-btn-primary py-2 px-3.5 text-xs">
            <Calendar className="w-3.5 h-3.5" />
            <span>Booking Servis</span>
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden mc-btn-secondary p-2"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Navigasi Mobile"
          className="lg:hidden border-t border-slate/60 bg-surface px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => {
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
            href="/masuk"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2.5 rounded-md text-sm text-bronze font-semibold"
          >
            Ganti Akun / Masuk ({currentUser ? currentUser.displayName : "Tamu"})
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
