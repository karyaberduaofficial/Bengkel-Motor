"use client";

import React, { useEffect, useState } from "react";
import { Download, RefreshCw, WifiOff, X, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { useMotocraft } from "@/lib/store";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaManager() {
  const { isOffline, lastSync, toasts, dismissToast } = useMotocraft();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);
  const [swUpdateReady, setSwUpdateReady] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("mc_pwa_dismissed") === "1") {
        setDismissedInstall(true);
      }
    } catch {
      // ignore
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          reg.addEventListener("updatefound", () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed" && navigator.serviceWorker.controller) {
                setSwUpdateReady(true);
              }
            });
          });
        })
        .catch(() => {
          // graceful fallback where SW unsupported
        });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const triggerInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  return (
    <>
      {/* Offline Read-Only Banner (PRD 8.2) */}
      {isOffline ? (
        <div
          role="status"
          aria-live="polite"
          className="no-print sticky top-0 z-50 border-b px-4 py-2 text-xs font-semibold flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--mc-amber-bg)",
            borderColor: "var(--mc-amber)",
            color: "var(--mc-amber-text)",
          }}
        >
          <span className="inline-flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            Mode Offline (Read-Only): Riwayat servis &amp; invoice tersimpan aman. Booking, pembayaran, stok &amp; QA memerlukan koneksi aktif.
          </span>
          <span className="font-mono text-[11px]">Sinkronisasi terakhir: {lastSync}</span>
        </div>
      ) : null}

      {/* SW Update Available Banner (PRD 8.1) */}
      {swUpdateReady ? (
        <div
          role="status"
          className="no-print fixed bottom-4 left-4 z-50 mc-panel px-4 py-3 shadow-2xl flex items-center gap-3 text-xs"
        >
          <RefreshCw className="w-4 h-4 text-bronze" />
          <span>Pembaruan aplikasi Jati Motor Atelier tersedia.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mc-btn-primary py-1 px-3 text-xs"
          >
            Muat Ulang
          </button>
        </div>
      ) : null}

      {/* Non-deceptive Install Prompt: top-anchored on mobile so bottom-right Floating Chat/WA stay 100% unobstructed */}
      {installPrompt && !dismissedInstall ? (
        <div className="no-print fixed top-[74px] left-3 right-3 sm:top-auto sm:bottom-5 sm:left-5 sm:right-auto z-40 mc-panel px-3.5 py-2.5 shadow-2xl flex items-center gap-3 text-xs sm:max-w-sm">
          <Download className="w-4 h-4 text-bronze shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="font-bold text-ivory">Pasang Jati Motor Atelier</div>
            <div className="text-[11px] text-muted">Akses cepat Garasi, QR Check-In &amp; Service Passport.</div>
          </div>
          <button type="button" onClick={triggerInstall} className="mc-btn-primary h-8 px-3 text-xs">
            Pasang
          </button>
          <button
            type="button"
            aria-label="Tutup banner pemasangan"
            onClick={() => {
              setDismissedInstall(true);
              try {
                sessionStorage.setItem("mc_pwa_dismissed", "1");
              } catch {
                // ignore
              }
            }}
            className="text-muted hover:text-ivory p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      {/* Accessible Live Toast Stack (Modern Web Guidance) */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md w-[calc(100%-2rem)] sm:w-96 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className="pointer-events-auto mc-panel px-4 py-3 shadow-2xl flex items-start gap-3 text-xs"
            style={{
              borderColor:
                t.tone === "success"
                  ? "var(--mc-teal)"
                  : t.tone === "warning"
                  ? "var(--mc-amber)"
                  : "var(--mc-red)",
            }}
          >
            {t.tone === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--mc-teal-text)" }} />
            ) : t.tone === "warning" ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--mc-amber-text)" }} />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--mc-red-text)" }} />
            )}
            <div className="flex-1 min-w-0">
              <div className="font-bold text-ivory">{t.title}</div>
              {t.detail ? <div className="text-muted mt-0.5 leading-snug">{t.detail}</div> : null}
            </div>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => dismissToast(t.id)}
              className="text-muted hover:text-ivory"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
