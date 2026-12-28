"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Lock, ShieldAlert } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useMotocraft } from "@/lib/store";
import { getRoleHomePath, getRoleLabel } from "@/lib/rbac";
import type { RoleCode } from "@/lib/types";

interface RoleGuardProps {
  allowedRoles: RoleCode[];
  resourceName: string;
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, resourceName, children }: RoleGuardProps) {
  const { currentUser } = useMotocraft();

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-14">
          <div className="mc-panel p-8 max-w-lg w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-bronze/15 border border-bronze/40 text-bronze flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="mc-eyebrow">HTTP 401 • Autentikasi Diperlukan</div>
            <h1 className="font-display text-2xl font-bold text-ivory">
              Silakan Masuk untuk Mengakses {resourceName}
            </h1>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              Halaman ini dilindungi oleh autentikasi dan kontrol akses berbasis peran (RBAC). Masuk
              menggunakan akun yang memiliki hak akses untuk melanjutkan.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <Link href="/masuk" className="mc-btn-primary h-10 px-5 text-xs">
                Masuk ke Akun <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/" className="mc-btn-secondary h-10 px-5 text-xs">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (!allowedRoles.includes(currentUser.role)) {
    const allowedLabels = allowedRoles.map((r) => getRoleLabel(r)).join(" atau ");
    const homeHref = getRoleHomePath(currentUser.role);

    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-14">
          <div
            role="alert"
            className="mc-panel p-8 max-w-xl w-full text-center space-y-5 border-[color:var(--mc-red)]"
          >
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto border"
              style={{
                backgroundColor: "var(--mc-red-bg)",
                borderColor: "var(--mc-red)",
                color: "var(--mc-red-text)",
              }}
            >
              <ShieldAlert className="w-7 h-7" />
            </div>

            <div>
              <div
                className="font-mono text-xs font-bold tracking-widest uppercase"
                style={{ color: "var(--mc-red-text)" }}
              >
                403 Forbidden • Akses Ditolak (RBAC)
              </div>
              <h1 className="font-display text-2xl font-bold text-ivory mt-1">
                Anda Tidak Memiliki Izin Mengakses {resourceName}
              </h1>
            </div>

            <div className="mc-panel-subtle p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Akun Aktif:</span>
                <strong className="text-ivory">{currentUser.fullName}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Peran Anda:</span>
                <strong className="text-bronze">{getRoleLabel(currentUser.role)}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Peran yang Diizinkan:</span>
                <strong className="text-ivory text-right">{allowedLabels}</strong>
              </div>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              Sistem menerapkan pembatasan hak akses ketat pada frontend dan API backend. Silakan
              kembali ke dashboard sesuai peran Anda atau masuk dengan akun yang berwenang.
            </p>

            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <Link href={homeHref} className="mc-btn-primary h-10 px-5 text-xs">
                Buka Dashboard {getRoleLabel(currentUser.role)}{" "}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/masuk" className="mc-btn-secondary h-10 px-5 text-xs">
                Ganti Akun / Role
              </Link>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return <>{children}</>;
}
