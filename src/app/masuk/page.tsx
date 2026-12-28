"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useMotocraft } from "@/lib/store";
import { getRoleLabel, hasPermission } from "@/lib/rbac";

export default function MasukPage() {
  const router = useRouter();
  const { accounts, currentUser, signInAs, signOut, pushToast } = useMotocraft();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("bagas.pratama@rider.id");
  const [password, setPassword] = useState("••••••••••••");
  const [fullName, setFullName] = useState("");
  const [consent, setConsent] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "register" && !consent) {
      pushToast("warning", "Persetujuan diperlukan", "Anda wajib menyetujui Kebijakan Privasi (UU PDP) & Syarat Layanan.");
      return;
    }
    const matched =
      accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) ?? accounts[0];
    signInAs(matched.id);
    router.push(hasPermission(matched.role, "mgmt.portal") ? "/manajemen" : "/portal");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main id="main-content" className="max-w-5xl mx-auto px-4 sm:px-8 py-10 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-6 mc-panel p-6 sm:p-8 space-y-5">
          <div>
            <div className="mc-eyebrow">Akses Akun &amp; Keamanan Sesi</div>
            <h1 className="font-display text-2xl font-bold mt-1">
              {mode === "login" ? "Masuk ke Ekosistem MOTOCRAFT" : "Daftar Akun Pelanggan Baru"}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-obsidian border border-slate/60 text-xs">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2 rounded-md font-bold ${
                mode === "login" ? "bg-bronze text-[color:var(--mc-bronze-fg)]" : "text-muted"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2 rounded-md font-bold ${
                mode === "register" ? "bg-bronze text-[color:var(--mc-bronze-fg)]" : "text-muted"
              }`}
            >
              Daftar Baru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" ? (
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap sesuai identitas"
                  className="mc-input"
                />
              </div>
            ) : null}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold mb-1.5">
                Email Terverifikasi
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mc-input"
              />
            </div>

            <div>
              <label htmlFor="auth-pass" className="block text-xs font-semibold mb-1.5">
                Kata Sandi
              </label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={8}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mc-input"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#B38A52]"
              />
              <span>
                Saya menyetujui Kebijakan Privasi (sesuai ketentuan UU PDP) &amp; Syarat Layanan MOTOCRAFT.
              </span>
            </label>

            <button type="submit" className="mc-btn-primary w-full py-2.5">
              <Lock className="w-4 h-4" />
              <span>{mode === "login" ? "Masuk ke Portal" : "Buat Akun & Verifikasi"}</span>
            </button>
          </form>

          {currentUser ? (
            <div className="pt-4 border-t border-slate/60 flex items-center justify-between text-xs">
              <span className="text-muted">
                Sesi aktif: <strong className="text-ivory">{currentUser.fullName}</strong>
              </span>
              <button type="button" onClick={signOut} className="text-[color:var(--mc-red-text)] font-semibold hover:underline">
                Keluar &amp; Bersihkan Cache
              </button>
            </div>
          ) : null}
        </section>

        {/* RBAC Role Directory Switcher */}
        <section className="lg:col-span-6 mc-panel p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-bronze" />
            <div>
              <div className="mc-eyebrow">Role-Based Access Control (6 Peran Bengkel)</div>
              <h2 className="font-display text-lg font-bold">Pilih Profil Akses Portal</h2>
            </div>
          </div>
          <p className="text-xs text-muted">
            Setiap peran memiliki cakupan akses deny-by-default. Pilih salah satu akun terotorisasi di bawah untuk masuk langsung ke ruang kerja sesuai tanggung jawabnya:
          </p>

          <div className="space-y-2.5">
            {accounts.map((acc) => {
              const active = currentUser?.id === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    signInAs(acc.id);
                    router.push(hasPermission(acc.role, "mgmt.portal") ? "/manajemen" : "/portal");
                  }}
                  className={`w-full text-left mc-panel-subtle p-3.5 flex items-center justify-between gap-3 transition-colors ${
                    active ? "border-bronze bg-bronze/10" : "hover:border-bronze/60"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-ivory">{acc.fullName}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-bronze/15 text-bronze">
                        {getRoleLabel(acc.role)}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted font-mono mt-0.5">{acc.email}</div>
                  </div>
                  <span className="mc-btn-secondary py-1 px-2.5 text-[11px] shrink-0">
                    <UserCheck className="w-3.5 h-3.5" /> Masuk
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
