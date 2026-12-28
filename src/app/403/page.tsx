"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useMotocraft } from "@/lib/store";
import { getRoleHomePath, getRoleLabel } from "@/lib/rbac";

export default function ForbiddenPage() {
  const { currentUser } = useMotocraft();
  const homePath = currentUser ? getRoleHomePath(currentUser.role) : "/";

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="mc-panel p-8 max-w-lg w-full text-center space-y-4 border-[color:var(--mc-red)]">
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
          <div className="font-mono text-xs font-bold uppercase tracking-widest" style={{ color: "var(--mc-red-text)" }}>
            HTTP 403 • Forbidden
          </div>
          <h1 className="font-display text-2xl font-bold text-ivory">
            Akses Ditolak — Kewenangan Tidak Mencukupi
          </h1>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Halaman atau endpoint yang Anda tuju dibatasi berdasarkan kebijakan Role-Based Access
            Control (RBAC) Jati Motor Atelier (MOTOCRAFT).
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Link href={homePath} className="mc-btn-primary h-10 px-5 text-xs">
              {currentUser
                ? `Ke Dashboard ${getRoleLabel(currentUser.role)}`
                : "Kembali ke Beranda"}{" "}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/masuk" className="mc-btn-secondary h-10 px-5 text-xs">
              Ganti Akun
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
