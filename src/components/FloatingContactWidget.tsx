"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, MessageSquare, Settings, X } from "lucide-react";
import { LiveChatPanel } from "@/components/LiveChatPanel";
import { useMotocraft } from "@/lib/store";
import { hasPermission } from "@/lib/rbac";

function normalizeWaDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function FloatingContactWidget() {
  const pathname = usePathname();
  const { workshopSettings, currentUser, activeConversation } = useMotocraft();
  const mechName = activeConversation?.mechanicName || "Andi Kusnadi";
  const mechAvatar = activeConversation?.mechanicAvatarUrl || "/images/team/mech_ducati_1.jpg";
  const aiAutopilotOn = activeConversation ? activeConversation.aiAutopilotEnabled !== false : true;
  const [chatOpen, setChatOpen] = useState(false);
  const [waNoticeOpen, setWaNoticeOpen] = useState(false);

  // Hide floating widget on print/invoice pages and staff operational dashboards
  const hiddenRoutes = [
    "/invoice",
    "/admin",
    "/mekanik",
    "/kepala-mekanik",
    "/kasir",
    "/owner",
    "/403",
  ];
  if (hiddenRoutes.some((r) => pathname.startsWith(r))) {
    return null;
  }

  const digits = normalizeWaDigits(workshopSettings.whatsappNumber || "");
  const isWaConfigured = digits.length >= 9;
  const waHref = isWaConfigured
    ? `https://wa.me/${digits}?text=${encodeURIComponent(
        workshopSettings.whatsappDefaultMessage ||
          "Halo Jati Motor Atelier (MOTOCRAFT), saya ingin berkonsultasi mengenai servis atau booking motor."
      )}`
    : undefined;

  const canConfigureWa = currentUser ? hasPermission(currentUser.role, "admin.services") : false;

  return (
    <div className="no-print">
      {/* Unconfigured WhatsApp Honest Info Popover (never uses fake/dead WhatsApp numbers) */}
      {waNoticeOpen && !isWaConfigured ? (
        <div
          role="dialog"
          aria-label="Informasi Konfigurasi WhatsApp Bengkel"
          className="fixed bottom-36 right-4 sm:right-6 z-50 w-[min(340px,calc(100vw-2rem))] mc-panel p-4 shadow-2xl border-bronze/50 space-y-2.5 mc-fade-in"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="mc-eyebrow">WhatsApp Resmi Bengkel</div>
              <h2 className="font-display font-bold text-sm text-ivory mt-0.5">
                Nomor WhatsApp Belum Dikonfigurasi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setWaNoticeOpen(false)}
              aria-label="Tutup informasi WhatsApp"
              className="text-muted hover:text-ivory p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Nomor WhatsApp resmi <strong className="text-ivory">Jati Motor Atelier (MOTOCRAFT)</strong>{" "}
            belum diatur oleh administrator. Demi keamanan, sistem tidak menampilkan nomor fiktif.
            Anda dapat berkonsultasi langsung melalui <strong className="text-ivory">Live Chat internal</strong> kami.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setWaNoticeOpen(false);
                setChatOpen(true);
              }}
              className="mc-btn-primary h-9 px-3 text-xs flex-1"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Buka Live Chat
            </button>
            {canConfigureWa ? (
              <Link
                href="/admin?tab=settings"
                onClick={() => setWaNoticeOpen(false)}
                className="mc-btn-secondary h-9 px-3 text-xs"
              >
                <Settings className="w-3.5 h-3.5 text-bronze" /> Atur di Admin
              </Link>
            ) : (
              <Link
                href="/masuk"
                onClick={() => setWaNoticeOpen(false)}
                className="mc-btn-secondary h-9 px-3 text-xs"
              >
                Panel Admin
              </Link>
            )}
          </div>
        </div>
      ) : null}

      {/* Floating Slide-Over Live Chat Drawer (persists across all pages!) */}
      {chatOpen ? (
        <div
          aria-label="Jendela Live Chat MOTOCRAFT"
          className="fixed bottom-4 right-4 sm:right-6 z-50 w-[min(460px,calc(100vw-1.5rem))] shadow-2xl rounded-xl overflow-hidden border border-bronze/50 bg-surface mc-chat-pop"
        >
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-surface border-b border-[color:var(--mc-line)]">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={mechAvatar}
                alt={mechName}
                className="w-6 h-6 rounded-full object-cover object-top border border-bronze/60 shrink-0"
              />
              <span className="font-display text-xs font-bold text-ivory truncate">
                {mechName} • {aiAutopilotOn ? "Asisten AI Mekanik" : "Balasan Langsung"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href="/portal?tab=chat"
                onClick={() => setChatOpen(false)}
                className="text-[11px] font-semibold text-bronze hover:underline px-2 py-1"
              >
                Layar Penuh
              </Link>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Tutup jendela Live Chat"
                className="mc-btn-secondary h-7 w-7 p-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <LiveChatPanel mode="customer" compact />
        </div>
      ) : null}

      {/* Stacked Floating Action Buttons (Bottom-Right: sleek circular icons on mobile, labeled pills on desktop) */}
      {!chatOpen ? (
        <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2.5">
          {/* WhatsApp Floating Button */}
          {isWaConfigured && waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Hubungi Jati Motor Atelier (MOTOCRAFT) via WhatsApp Resmi"
              title="Chat WhatsApp Resmi Bengkel"
              className="group inline-flex items-center justify-center sm:justify-start gap-2 h-11 w-11 sm:w-auto sm:px-4 rounded-full bg-[#15803d] hover:bg-[#166534] text-white shadow-xl border border-white/20 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span className="hidden sm:inline text-xs font-bold tracking-wide">WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setWaNoticeOpen((v) => !v)}
              aria-label="WhatsApp Resmi Bengkel (Belum Dikonfigurasi)"
              title="WhatsApp Resmi Bengkel"
              className="group inline-flex items-center justify-center sm:justify-start gap-2 h-11 w-11 sm:w-auto sm:px-4 rounded-full bg-[#15803d] hover:bg-[#166534] text-white shadow-xl border border-white/20 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span className="hidden sm:inline text-xs font-bold tracking-wide">WhatsApp</span>
            </button>
          )}

          {/* Internal Live Chat Floating Button */}
          <button
            type="button"
            onClick={() => {
              setWaNoticeOpen(false);
              setChatOpen(true);
            }}
            aria-label="Buka Live Chat AI & Staf Jati Motor Atelier (MOTOCRAFT)"
            className="group relative inline-flex items-center justify-center sm:justify-start gap-2 h-11 w-11 sm:w-auto sm:px-4 rounded-full bg-bronze hover:bg-[color:var(--mc-bronze-hi)] text-[color:var(--mc-bronze-fg)] shadow-xl border border-white/20 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span className="relative flex items-center justify-center">
              <MessageSquare className="w-5 h-5 shrink-0" />
              <span
                aria-hidden="true"
                className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ring-2 ring-[color:var(--mc-bronze)] ${
                  workshopSettings.staffChatOnline ? "bg-[#2ea397]" : "bg-[#f6c675]"
                }`}
              />
            </span>
            <span className="hidden sm:inline text-xs font-extrabold tracking-wide">
              {aiAutopilotOn ? "Live Chat Mekanik" : "Mekanik Aktif"}
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
