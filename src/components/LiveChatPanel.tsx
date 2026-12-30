"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  PackageCheck,
  Paperclip,
  RefreshCw,
  Send,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { ProductVisual } from "@/components/ProductVisual";
import { useMotocraft } from "@/lib/store";
import { formatIdr, getAvailableStock } from "@/lib/format";
import type { ChatAttachment, ChatDetailingCard, ChatProductCard } from "@/lib/types";

interface LiveChatPanelProps {
  mode: "customer" | "staff";
  compact?: boolean;
  onNavigateBooking?: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Safely renders **bold** and *italic* emphasis inside chat messages as pure React nodes
 * without innerHTML or raw markdown symbols leaking to users.
 */
function renderFormattedChatText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((segment, idx) => {
    if (segment.startsWith("**") && segment.endsWith("**") && segment.length > 4) {
      return (
        <strong key={idx} className="font-bold text-ivory">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    if (segment.startsWith("*") && segment.endsWith("*") && segment.length > 2) {
      return (
        <em key={idx} className="italic text-muted">
          {segment.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{segment}</React.Fragment>;
  });
}

const MAX_IMAGE_PDF_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 15 * 1024 * 1024;
const ACCEPTED_TYPES =
  "image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm,.txt";

export function LiveChatPanel({ mode, compact = false, onNavigateBooking }: LiveChatPanelProps) {
  const {
    currentUser,
    accounts,
    products,
    detailingServices,
    motorcycles,
    workshopSettings,
    chatConversations,
    activeConversationId,
    activeConversation,
    selectedMechanicId,
    chatDbBacked,
    setActiveConversationId,
    connectMechanicChannel,
    chatMessages,
    chatStatus,
    chatAssignedStaff,
    sendCustomerChat,
    retryCustomerChatMessage,
    requestStaffHandover,
    claimStaffChat,
    resumeAiAutopilot,
    escalateStaffChat,
    resolveStaffChat,
    sendStaffReply,
    reserveProduct,
    createDetailingBooking,
    pushToast,
  } = useMotocraft();

  const [escalateTargetId, setEscalateTargetId] = useState<string>("");
  const activeMechanics = accounts.filter(
    (a) =>
      (a.role === "mechanic" || a.role === "head_mechanic" || a.role === "admin") &&
      a.id !== currentUser?.id
  );
  const specialistMechanics = accounts.filter(
    (a) => a.role === "mechanic" || a.role === "head_mechanic"
  );
  const connectedMechanic =
    specialistMechanics.find(
      (m) => m.id === (activeConversation?.mechanicId || selectedMechanicId)
    ) ?? specialistMechanics[0];
  const mechanicDisplayName =
    activeConversation?.mechanicName || connectedMechanic?.fullName || "Andi Kusnadi";
  const mechanicAvatar =
    activeConversation?.mechanicAvatarUrl ||
    connectedMechanic?.avatarUrl ||
    "/images/team/mech_ducati_1.jpg";
  const mechanicSpecialty =
    activeConversation?.mechanicSpecialty ||
    connectedMechanic?.specialtyMake ||
    "Big Bike & Sport";
  const aiAutopilotOn = activeConversation ? activeConversation.aiAutopilotEnabled !== false : true;

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [stagedAttachments, setStagedAttachments] = useState<ChatAttachment[]>([]);

  // In-Chat Modal State (Requirement 10C: inspect product/detailing & reserve WITHOUT leaving Live Chat!)
  const [modalProduct, setModalProduct] = useState<ChatProductCard | null>(null);
  const [modalDetailing, setModalDetailing] = useState<ChatDetailingCard | null>(null);
  const [detailingMotoId, setDetailingMotoId] = useState<string>(motorcycles[0]?.id || "moto-1");
  const [detailingDate, setDetailingDate] = useState<string>("2026-12-30");
  const [detailingSlot, setDetailingSlot] = useState<string>("10:00 WIB");

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chatMessages.length, sending]);

  const openInChatProductModal = (prod: ChatProductCard) => {
    setModalDetailing(null);
    setModalProduct(prod);
    dialogRef.current?.showModal();
  };

  const openInChatDetailingModal = (svc: ChatDetailingCard) => {
    setModalProduct(null);
    setModalDetailing(svc);
    dialogRef.current?.showModal();
  };

  const closeInChatModal = () => {
    dialogRef.current?.close();
    setModalProduct(null);
    setModalDetailing(null);
  };

  const fullMatchedProduct = modalProduct
    ? products.find((p) => p.id === modalProduct.id || p.sku === modalProduct.sku) ?? null
    : null;
  const fullMatchedDetailing = modalDetailing
    ? detailingServices.find((s) => s.id === modalDetailing.id) ?? null
    : null;

  const unreadCustomerCount = chatMessages.filter(
    (m) => m.senderType === "customer" && !m.read
  ).length;

  const statusMeta = !aiAutopilotOn
    ? {
        label: `Balasan Langsung • ${chatAssignedStaff || mechanicDisplayName}`,
        bg: "var(--mc-teal-bg)",
        color: "var(--mc-teal-text)",
      }
    : chatStatus === "waiting_staff"
    ? {
        label: "Asisten AI Mekanik Aktif • Notifikasi Mekanik Terkirim",
        bg: "var(--mc-amber-bg)",
        color: "var(--mc-amber-text)",
      }
    : {
        label: `Asisten AI Mekanik Aktif • ${mechanicDisplayName}`,
        bg: "var(--mc-bronze-dim)",
        color: "var(--mc-bronze)",
      };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    const mime = file.type.toLowerCase();
    const isVideo = mime === "video/mp4" || mime === "video/webm";
    const isAllowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
      "text/plain",
      "video/mp4",
      "video/webm",
    ].includes(mime);

    if (!isAllowed) {
      const msg =
        "Format file tidak didukung. Gunakan foto (JPG, JPEG, PNG, WEBP), dokumen (PDF, TXT), atau video (MP4, WEBM).";
      setUploadError(msg);
      pushToast("error", "Format lampiran ditolak", msg);
      return;
    }

    const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_PDF_BYTES;
    if (file.size > limit) {
      const msg = `Ukuran file ${formatBytes(file.size)} melebihi batas maksimal ${
        isVideo ? "15 MB" : "5 MB"
      }.`;
      setUploadError(msg);
      pushToast("error", "File terlalu besar", msg);
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append(
        "conversationOwnerId",
        mode === "customer" ? currentUser?.id || "usr-cust-1" : "usr-cust-1"
      );

      const res = await fetch("/api/chat/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        const errText = data.error || "Gagal mengunggah file lampiran.";
        setUploadError(errText);
        pushToast("error", "Unggahan gagal", errText);
        return;
      }

      setStagedAttachments((prev) => [...prev, data.attachment as ChatAttachment]);
      pushToast("success", "Lampiran siap dikirim", `${file.name} (${formatBytes(file.size)})`);
    } catch {
      const msg = "Koneksi terganggu saat mengunggah lampiran.";
      setUploadError(msg);
      pushToast("error", "Unggahan gagal", msg);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && stagedAttachments.length === 0) || sending || uploading) return;
    const textToSend = input;
    const filesToSend = stagedAttachments;
    setInput("");
    setStagedAttachments([]);
    setUploadError(null);

    if (mode === "staff") {
      setSending(true);
      await sendStaffReply(textToSend, filesToSend, activeConversationId);
      setSending(false);
    } else {
      setSending(true);
      await sendCustomerChat(textToSend, filesToSend);
      setSending(false);
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (sending) return;
    setSending(true);
    await sendCustomerChat(prompt);
    setSending(false);
  };

  return (
    <>
      <section
        aria-label={mode === "staff" ? "Inbox Live Chat Staf" : "Live Chat Jati Motor Atelier"}
        className={`${
          compact ? "h-[520px] flex flex-col bg-surface" : "mc-panel overflow-hidden flex flex-col h-[700px]"
        }`}
      >
        {/* Header Bar — Displays Connected Mechanic Profile Identity & AI-via-Mechanic Channel Status */}
        <div className="p-3.5 sm:p-4 border-b border-[color:var(--mc-line)] bg-surface flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={mechanicAvatar}
                alt={`Foto profil ${mechanicDisplayName}`}
                className="w-11 h-11 rounded-full object-cover object-top border-2 border-bronze/60 bg-obsidian"
              />
              <span
                aria-hidden="true"
                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-[color:var(--mc-surface)] ${
                  !aiAutopilotOn ? "bg-[#2ea397]" : "bg-[#c79a5b]"
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display font-bold text-sm sm:text-[15px] text-ivory truncate">
                  {mode === "staff"
                    ? `${activeConversation?.customerName || "Bagas Pratama"} → Kanal ${mechanicDisplayName}`
                    : `${mechanicDisplayName} – Mekanik MOTOCRAFT`}
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-graphite text-ivory border border-[color:var(--mc-line)]">
                  Spesialis {mechanicSpecialty}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1"
                  style={{ backgroundColor: statusMeta.bg, color: statusMeta.color }}
                >
                  {aiAutopilotOn ? (
                    <Sparkles className="w-3 h-3" />
                  ) : (
                    <UserCheck className="w-3 h-3" />
                  )}
                  {statusMeta.label}
                </span>
                {chatDbBacked ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-graphite text-[color:var(--mc-teal-text)] border border-[color:var(--mc-teal)]/30">
                    DB Live Sync ✓
                  </span>
                ) : null}
                {mode === "staff" && unreadCustomerCount > 0 ? (
                  <span
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold"
                    style={{
                      backgroundColor: "var(--mc-red-bg)",
                      color: "var(--mc-red-text)",
                    }}
                  >
                    {unreadCustomerCount} Pesan Baru
                  </span>
                ) : null}
              </div>
              {!compact ? (
                <div className="font-mono text-[10.5px] text-muted mt-1 truncate">
                  Konteks Kendaraan:{" "}
                  {activeConversation?.vehicleContext ||
                    "Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392"}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === "customer" ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  aria-label="Pilih kanal akun mekanik"
                  value={activeConversation?.mechanicId || selectedMechanicId}
                  onChange={(e) => void connectMechanicChannel(e.target.value)}
                  className="mc-input h-8 min-h-0 py-0.5 px-2 text-[11px] w-44 sm:w-48"
                >
                  {specialistMechanics.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.specialtyMake || "Kepala QA"})
                    </option>
                  ))}
                </select>
                {aiAutopilotOn ? (
                  <button
                    type="button"
                    onClick={() =>
                      void requestStaffHandover(
                        `Pelanggan meminta ${mechanicDisplayName} menangani langsung.`,
                        activeConversation?.mechanicId || selectedMechanicId
                      )
                    }
                    className="mc-btn-secondary h-8 px-2.5 text-[11px]"
                    title="Kirim notifikasi prioritas agar mekanik mengambil alih langsung"
                  >
                    <Users className="w-3.5 h-3.5 text-bronze" /> Panggil Langsung
                  </button>
                ) : (
                  <span className="text-[10.5px] font-semibold text-[color:var(--mc-teal-text)] px-2.5 py-1 rounded border border-[color:var(--mc-teal)]/40 bg-[color:var(--mc-teal-bg)]">
                    Mekanik Aktif Menjawab
                  </span>
                )}
              </div>
            ) : aiAutopilotOn ? (
              <button
                type="button"
                onClick={() => void claimStaffChat(activeConversationId)}
                className="mc-btn-primary h-9 px-3.5 text-xs"
              >
                <UserCheck className="w-3.5 h-3.5" /> Ambil Alih Percakapan
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void resumeAiAutopilot(activeConversationId)}
                  className="mc-btn-secondary h-9 px-3 text-[11px]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-bronze" /> Aktifkan Kembali AI
                </button>
                {activeMechanics.length > 0 ? (
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="Pilih mekanik atau staf aktif untuk eskalasi"
                      value={escalateTargetId}
                      onChange={(e) => setEscalateTargetId(e.target.value)}
                      className="mc-input h-9 min-h-0 py-1 px-2.5 text-[11px] w-40 sm:w-48"
                    >
                      <option value="">Alihkan ke Mekanik...</option>
                      {activeMechanics.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName} ({m.specialtyMake || m.department || m.role})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!escalateTargetId}
                      onClick={() => {
                        if (!escalateTargetId) return;
                        void escalateStaffChat(escalateTargetId, activeConversationId);
                        setEscalateTargetId("");
                      }}
                      className="mc-btn-secondary h-9 px-2.5 text-[11px]"
                    >
                      Eskalasi
                    </button>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => void resolveStaffChat(activeConversationId)}
                  className="mc-btn-secondary h-9 px-3 text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)]" /> Selesai
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Staff Multi-Customer Queue Selector (strict per-customer x mechanic thread isolation!) */}
        {mode === "staff" && chatConversations.length > 0 ? (
          <div className="px-3.5 py-2 border-b border-[color:var(--mc-line)] bg-obsidian/50 flex items-center gap-2 overflow-x-auto">
            <span className="text-[10.5px] font-bold uppercase text-muted shrink-0">
              Kanal Percakapan ({chatConversations.length}):
            </span>
            {chatConversations.map((conv) => {
              const isSelected = conv.id === activeConversationId;
              const needsReply = Boolean(conv.unansweredSince);
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConversationId(conv.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap border transition-colors inline-flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-bronze/20 border-bronze text-ivory"
                      : "bg-surface border-[color:var(--mc-line)] text-muted hover:text-ivory"
                  }`}
                >
                  <span>
                    {conv.customerName} • {conv.mechanicName.split(" ")[0]}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9.5px] font-mono ${
                      conv.aiAutopilotEnabled
                        ? "bg-bronze/15 text-bronze"
                        : "bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)]"
                    }`}
                  >
                    {conv.aiAutopilotEnabled ? "AI" : "Manual"}
                  </span>
                  {conv.unreadForStaff > 0 || needsReply ? (
                    <span className="px-1.5 py-0.2 rounded-full bg-[color:var(--mc-red)] text-white font-mono text-[9.5px]">
                      {conv.unreadForStaff || "!"}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Transparent AI-via-Mechanic Mode Notice Banner */}
        <div
          className="px-3.5 py-2 border-b border-[color:var(--mc-line)] text-[11px] flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: aiAutopilotOn ? "var(--mc-bronze-dim)" : "var(--mc-teal-bg)",
            color: aiAutopilotOn ? "var(--mc-ivory)" : "var(--mc-teal-text)",
          }}
        >
          <span>
            {aiAutopilotOn ? (
              <>
                <strong className="text-bronze">Mode Asisten AI Mekanik:</strong> Pertanyaan
                dijawab otomatis &amp; instan melalui akun{" "}
                <strong>{mechanicDisplayName}</strong>. Mekanik tetap menerima notifikasi dan
                dapat mengambil alih percakapan kapan saja tanpa kehilangan konteks.
              </>
            ) : (
              <>
                <strong>Mode Balasan Langsung Mekanik:</strong> Percakapan sedang ditangani
                secara manual oleh <strong>{chatAssignedStaff || mechanicDisplayName}</strong>.
                Asisten AI dijeda otomatis agar tidak terjadi balasan ganda.
              </>
            )}
          </span>
        </div>

        {/* Conversation Timeline */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 bg-obsidian/70">
          {chatMessages.map((m) => {
            if (m.senderType === "system") {
              return (
                <div
                  key={m.id}
                  className="mx-auto max-w-2xl text-center text-[11px] px-3 py-1.5 rounded-lg border border-[color:var(--mc-line)] bg-surface text-muted"
                >
                  <span className="font-semibold text-bronze">Info ({m.timestamp}):</span> {m.text}
                </div>
              );
            }

            const isOwnBubble =
              (mode === "customer" && m.senderType === "customer") ||
              (mode === "staff" && m.senderType === "staff");
            const isAiViaMechanic =
              m.senderSource === "ai_via_mechanic" || m.senderType === "ai";
            const isManualMechanic =
              m.senderSource === "mechanic_manual" || m.senderType === "staff";
            const bubbleAvatar =
              m.senderAvatarUrl || mechanicAvatar || "/images/team/mech_ducati_1.jpg";

            return (
              <div
                key={m.id}
                data-sender-source={
                  m.senderSource || (isAiViaMechanic ? "ai_via_mechanic" : m.senderType)
                }
                className={`flex flex-col ${isOwnBubble ? "items-end mc-bubble-right" : "items-start mc-bubble-left"}`}
              >
                <div
                  className={`flex items-center gap-2 text-[10.5px] text-muted mb-1.5 ${
                    isOwnBubble ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {isAiViaMechanic || isManualMechanic ? (
                    <img
                      src={bubbleAvatar}
                      alt={m.senderName}
                      className="w-7 h-7 rounded-full object-cover object-top border border-bronze/50 shrink-0"
                    />
                  ) : null}
                  <div className={`flex flex-wrap items-center gap-1.5 ${isOwnBubble ? "justify-end" : ""}`}>
                    {isAiViaMechanic ? (
                      <>
                        <span className="font-bold text-ivory text-[11.5px]">
                          {m.senderName}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-bronze/15 text-bronze font-bold text-[10px] border border-bronze/35"
                          data-caption="asisten-ai-mekanik"
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          {m.senderRoleLabel || "Asisten AI Mekanik"}
                        </span>
                      </>
                    ) : isManualMechanic ? (
                      <>
                        <span className="font-bold text-ivory text-[11.5px]">
                          {m.senderName}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[10px] border border-[color:var(--mc-teal)]/45"
                          style={{
                            backgroundColor: "var(--mc-teal-bg)",
                            color: "var(--mc-teal-text)",
                          }}
                          data-caption="balasan-langsung-mekanik"
                        >
                          <UserCheck className="w-2.5 h-2.5" />
                          {m.senderRoleLabel || "Balasan Langsung Mekanik"}
                        </span>
                      </>
                    ) : (
                      <span className="font-semibold text-ivory">{m.senderName}</span>
                    )}
                    <span className="font-mono text-[10px]">{m.timestamp}</span>
                    {isOwnBubble ? (
                      <span className="inline-flex items-center gap-0.5 font-mono text-[10px]">
                        {m.deliveryStatus === "sending" ? (
                          <Loader2 className="w-3 h-3 animate-spin text-bronze" />
                        ) : m.deliveryStatus === "failed" ? (
                          <span className="text-[color:var(--mc-red-text)] font-bold">Gagal</span>
                        ) : m.deliveryStatus === "read" || m.read ? (
                          <CheckCheck
                            className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)]"
                            aria-label="Dibaca"
                          />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-muted" aria-label="Terkirim" />
                        )}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div
                  className={`${
                    compact ? "max-w-[94%]" : "max-w-2xl"
                  } rounded-xl p-3 sm:p-3.5 text-xs sm:text-[13px] leading-relaxed border space-y-2.5 ${
                    isOwnBubble
                      ? "bg-bronze/15 border-bronze/50 text-ivory"
                      : m.senderType === "staff"
                      ? "bg-[color:var(--mc-teal-bg)] border-[color:var(--mc-teal)]/45 text-ivory"
                      : "bg-surface border-[color:var(--mc-line)] text-ivory"
                  }`}
                >
                  {/* Safety Warning */}
                  {m.safetyWarning ? (
                    <div
                      className="p-2.5 rounded-lg border-l-4 text-xs flex items-start gap-2"
                      style={{
                        backgroundColor: "var(--mc-red-bg)",
                        borderColor: "var(--mc-red)",
                        color: "var(--mc-red-text)",
                      }}
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{m.safetyWarning}</span>
                    </div>
                  ) : null}

                  <div className="whitespace-pre-line">{renderFormattedChatText(m.text)}</div>

                  {/* Safe Retry Action on Connection Failure */}
                  {m.deliveryStatus === "failed" ? (
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => retryCustomerChatMessage(m.id)}
                        className="mc-btn-danger h-7 px-2.5 text-[11px]"
                      >
                        <RefreshCw className="w-3 h-3" /> Coba Kirim Ulang
                      </button>
                    </div>
                  ) : null}

                  {/* TWO-OPTION STRUCTURED PRODUCT RECOMMENDATIONS INSIDE LIVE CHAT: OPSI 1 OEM & OPSI 2 AFTERMARKET */}
                  {(m.oemProducts && m.oemProducts.length > 0) ||
                  (m.aftermarketProducts && m.aftermarketProducts.length > 0) ||
                  m.oemEmptyNote ||
                  m.aftermarketEmptyNote ? (
                    <div className="space-y-3 pt-1.5">
                      {m.recommendationTitle ? (
                        <div className="text-xs font-display font-bold text-ivory border-b border-[color:var(--mc-line)] pb-1.5">
                          {m.recommendationTitle}
                        </div>
                      ) : null}

                      {/* OPSI 1 — GENUINE OEM */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)] border border-[color:var(--mc-teal)]/35">
                            Opsi 1 — Genuine OEM
                          </span>
                          <span className="font-mono text-[10px] text-muted">
                            {m.oemProducts?.length ?? 0} pilihan tersedia
                          </span>
                        </div>

                        {m.oemProducts && m.oemProducts.length > 0 ? (
                          <div
                            className={`grid grid-cols-1 ${
                              compact ? "gap-2.5" : "sm:grid-cols-2 gap-2.5"
                            }`}
                          >
                            {Array.from(
                              new Map(m.oemProducts.map((item) => [item.id, item])).values()
                            ).map((prod) => (
                              <div
                                key={`oem-${prod.id}`}
                                data-chat-product-id={prod.id}
                                data-chat-group="oem"
                                className="rounded-lg border border-[color:var(--mc-line)] bg-obsidian overflow-hidden flex flex-col"
                              >
                                <div className="relative aspect-[4/3] w-full bg-surface overflow-hidden">
                                  <ProductVisual
                                    product={{
                                      ...prod,
                                      featuredForMake: prod.compatibleSummary.startsWith("Ducati")
                                        ? "Ducati"
                                        : prod.compatibleSummary.startsWith("BMW")
                                        ? "BMW Motorrad"
                                        : prod.compatibleSummary.startsWith("Aprilia")
                                        ? "Aprilia"
                                        : "Kawasaki",
                                    }}
                                    compact
                                  />
                                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#0d1016]/90 text-[#6ee0d4]">
                                    Genuine OEM
                                  </span>
                                </div>
                                <div className="p-2.5 flex-1 flex flex-col gap-1 text-[11px]">
                                  <div className="text-[10px] text-muted truncate">
                                    {prod.brand} • {prod.category}
                                  </div>
                                  <div className="font-bold text-ivory line-clamp-2 leading-snug">
                                    {prod.name}
                                  </div>
                                  <div className="text-[10px] text-[color:var(--mc-teal-text)] font-medium truncate">
                                    Cocok: {prod.compatibleSummary}
                                  </div>
                                  <div className="mt-auto pt-2 border-t border-[color:var(--mc-line)] flex items-center justify-between gap-1.5">
                                    <div className="min-w-0">
                                      <div className="font-mono font-bold text-xs text-ivory tabular-nums">
                                        {formatIdr(prod.price)}
                                      </div>
                                      <div className="text-[10px] text-muted font-mono">
                                        Stok: {prod.availableStock} unit
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => openInChatProductModal(prod)}
                                      className="mc-btn-primary h-7 px-2.5 text-[10.5px] shrink-0"
                                    >
                                      Detail / Reservasi
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-lg border border-dashed border-[color:var(--mc-line)] bg-obsidian/60 px-3 py-2 text-[11px] text-muted">
                            {m.oemEmptyNote || "Belum tersedia pilihan Genuine OEM untuk kombinasi ini."}
                          </div>
                        )}
                      </div>

                      {/* OPSI 2 — AFTERMARKET & PERFORMA */}
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-bronze/15 text-bronze border border-bronze/40">
                            Opsi 2 — Aftermarket &amp; Performa
                          </span>
                          <span className="font-mono text-[10px] text-muted">
                            {m.aftermarketProducts?.length ?? 0} pilihan merek
                          </span>
                        </div>

                        {m.aftermarketProducts && m.aftermarketProducts.length > 0 ? (
                          <div
                            className={`grid grid-cols-1 ${
                              compact ? "gap-2.5" : "sm:grid-cols-2 gap-2.5"
                            }`}
                          >
                            {Array.from(
                              new Map(m.aftermarketProducts.map((item) => [item.id, item])).values()
                            ).map((prod) => (
                              <div
                                key={`aft-${prod.id}`}
                                data-chat-product-id={prod.id}
                                data-chat-group="aftermarket"
                                className="rounded-lg border border-[color:var(--mc-line)] bg-obsidian overflow-hidden flex flex-col"
                              >
                                <div className="relative aspect-[4/3] w-full bg-surface overflow-hidden">
                                  <ProductVisual
                                    product={{
                                      ...prod,
                                      featuredForMake: prod.compatibleSummary.startsWith("Ducati")
                                        ? "Ducati"
                                        : prod.compatibleSummary.startsWith("BMW")
                                        ? "BMW Motorrad"
                                        : prod.compatibleSummary.startsWith("Aprilia")
                                        ? "Aprilia"
                                        : "Kawasaki",
                                    }}
                                    compact
                                  />
                                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#0d1016]/90 text-[#f4f1eb]">
                                    {prod.type}
                                  </span>
                                </div>
                                <div className="p-2.5 flex-1 flex flex-col gap-1 text-[11px]">
                                  <div className="text-[10px] text-muted truncate">
                                    {prod.brand} • {prod.category}
                                  </div>
                                  <div className="font-bold text-ivory line-clamp-2 leading-snug">
                                    {prod.name}
                                  </div>
                                  <div className="text-[10px] text-[color:var(--mc-teal-text)] font-medium truncate">
                                    Cocok: {prod.compatibleSummary}
                                  </div>
                                  <div className="mt-auto pt-2 border-t border-[color:var(--mc-line)] flex items-center justify-between gap-1.5">
                                    <div className="min-w-0">
                                      <div className="font-mono font-bold text-xs text-ivory tabular-nums">
                                        {formatIdr(prod.price)}
                                      </div>
                                      <div className="text-[10px] text-muted font-mono">
                                        Stok: {prod.availableStock} unit
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => openInChatProductModal(prod)}
                                      className="mc-btn-primary h-7 px-2.5 text-[10.5px] shrink-0"
                                    >
                                      Detail / Reservasi
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-lg border border-dashed border-[color:var(--mc-line)] bg-obsidian/60 px-3 py-2 text-[11px] text-muted">
                            {m.aftermarketEmptyNote ||
                              "Belum tersedia pilihan Aftermarket terverifikasi untuk kombinasi ini."}
                          </div>
                        )}
                      </div>

                      {/* Step 4 of Consultative AI Flow: Post-Card Selection Rationale & Next Guidance */}
                      {m.recommendationRationale ? (
                        <div className="rounded-lg border border-bronze/35 bg-bronze/5 px-3 py-2.5 text-[11.5px] leading-relaxed text-ivory whitespace-pre-line">
                          {renderFormattedChatText(m.recommendationRationale)}
                        </div>
                      ) : null}
                    </div>
                  ) : m.products && m.products.length > 0 ? (
                    <div
                      className={`grid grid-cols-1 ${
                        compact ? "gap-2.5" : "sm:grid-cols-3 gap-2.5"
                      } pt-1`}
                    >
                      {Array.from(
                        new Map(m.products.map((item) => [item.id, item])).values()
                      ).map((prod) => (
                        <div
                          key={prod.id}
                          data-chat-product-id={prod.id}
                          className="rounded-lg border border-[color:var(--mc-line)] bg-obsidian overflow-hidden flex flex-col"
                        >
                          <div className="relative aspect-[4/3] w-full bg-surface overflow-hidden">
                            <ProductVisual
                              product={{
                                ...prod,
                                featuredForMake: prod.compatibleSummary.startsWith("Ducati")
                                  ? "Ducati"
                                  : prod.compatibleSummary.startsWith("BMW")
                                  ? "BMW Motorrad"
                                  : prod.compatibleSummary.startsWith("Aprilia")
                                  ? "Aprilia"
                                  : "Kawasaki",
                              }}
                              compact
                            />
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#0d1016]/90 text-[#f4f1eb]">
                              {prod.type}
                            </span>
                          </div>
                          <div className="p-2.5 flex-1 flex flex-col gap-1 text-[11px]">
                            <div className="text-[10px] text-muted truncate">
                              {prod.brand} • {prod.category}
                            </div>
                            <div className="font-bold text-ivory line-clamp-2 leading-snug">
                              {prod.name}
                            </div>
                            <div className="text-[10px] text-[color:var(--mc-teal-text)] font-medium truncate">
                              Cocok: {prod.compatibleSummary}
                            </div>
                            <div className="mt-auto pt-2 border-t border-[color:var(--mc-line)] flex items-center justify-between gap-1.5">
                              <div>
                                <div className="font-mono font-bold text-xs text-ivory tabular-nums">
                                  {formatIdr(prod.price)}
                                </div>
                                <div className="text-[10px] text-muted font-mono">
                                  Stok: {prod.availableStock}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => openInChatProductModal(prod)}
                                className="mc-btn-primary h-7 px-2.5 text-[10.5px]"
                              >
                                Detail / Reservasi
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Interactive Detailing & Treatment Service Cards INSIDE Chat (opens In-Chat Booking Modal!) */}
                  {m.detailingServices && m.detailingServices.length > 0 ? (
                    <div
                      className={`grid grid-cols-1 ${
                        compact ? "gap-2.5" : "sm:grid-cols-3 gap-2.5"
                      } pt-1`}
                    >
                      {m.detailingServices.map((svc) => (
                        <div
                          key={svc.id}
                          className="rounded-lg border border-[color:var(--mc-line)] bg-obsidian overflow-hidden flex flex-col"
                        >
                          <div className="relative aspect-[4/3] w-full bg-surface overflow-hidden">
                            <img
                              src={svc.imageUrl}
                              alt={svc.name}
                              loading="lazy"
                              className="w-full h-full object-cover object-center"
                            />
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#0d1016]/90 text-[#f4f1eb]">
                              {svc.category}
                            </span>
                          </div>
                          <div className="p-2.5 flex-1 flex flex-col gap-1 text-[11px]">
                            <div className="font-bold text-ivory line-clamp-2 leading-snug">
                              {svc.name}
                            </div>
                            <div className="text-[10px] text-muted line-clamp-2">{svc.summary}</div>
                            <div className="text-[10px] text-bronze font-mono">
                              Est. {svc.estimatedDuration}
                            </div>
                            <div className="mt-auto pt-2 border-t border-[color:var(--mc-line)] flex items-center justify-between gap-1.5">
                              <div className="font-mono font-bold text-[11px] text-ivory tabular-nums">
                                {svc.priceMode === "starting_from"
                                  ? `Mulai ${formatIdr(svc.priceMin)}`
                                  : formatIdr(svc.priceMin)}
                              </div>
                              <button
                                type="button"
                                onClick={() => openInChatDetailingModal(svc)}
                                className="mc-btn-primary h-7 px-2.5 text-[10.5px]"
                              >
                                Detail / Booking
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Attachments */}
                  {m.attachments && m.attachments.length > 0 ? (
                    <div className="space-y-2 pt-1">
                      {m.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="rounded-lg border border-[color:var(--mc-line)] bg-obsidian p-2.5 space-y-2"
                        >
                          {att.kind === "image" ? (
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="block overflow-hidden rounded-md border border-[color:var(--mc-line)]"
                            >
                              <img
                                src={att.previewDataUrl || att.url}
                                alt={att.fileName}
                                className="max-h-52 w-full object-contain bg-black/20"
                              />
                            </a>
                          ) : att.kind === "video" ? (
                            <video
                              controls
                              preload="metadata"
                              src={att.url}
                              className="max-h-52 w-full rounded-md bg-black"
                            />
                          ) : null}

                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <div className="flex items-center gap-2 min-w-0">
                              {att.kind === "image" ? (
                                <ImageIcon className="w-4 h-4 text-bronze shrink-0" />
                              ) : att.kind === "video" ? (
                                <Film className="w-4 h-4 text-bronze shrink-0" />
                              ) : (
                                <FileText className="w-4 h-4 text-bronze shrink-0" />
                              )}
                              <span className="font-semibold text-ivory truncate">
                                {att.fileName}
                              </span>
                              <span className="font-mono text-muted shrink-0">
                                ({formatBytes(att.sizeBytes)})
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <a
                                href={att.url}
                                target="_blank"
                                rel="noreferrer"
                                className="mc-btn-secondary h-7 px-2 text-[10.5px]"
                              >
                                <ExternalLink className="w-3 h-3" /> Buka
                              </a>
                              <a
                                href={`${att.url}?download=1`}
                                download={att.fileName}
                                className="mc-btn-secondary h-7 px-2 text-[10.5px]"
                              >
                                <Download className="w-3 h-3" /> Unduh
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Interactive Action Links & Quick Replies */}
                  {mode === "customer" && m.actions && m.actions.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.actions.map((act, idx) => {
                        if (act.actionType === "handover") {
                          return (
                            <button
                              key={`${act.label}-${idx}`}
                              type="button"
                              onClick={() => requestStaffHandover()}
                              className="mc-btn-primary h-7 px-2.5 text-[10.5px]"
                            >
                              <Users className="w-3 h-3" /> {act.label}
                            </button>
                          );
                        }
                        if (act.actionType === "quick_reply" && act.prompt) {
                          return (
                            <button
                              key={`${act.label}-${idx}`}
                              type="button"
                              onClick={() => handleQuickPrompt(act.prompt!)}
                              className="mc-btn-secondary h-7 px-2.5 text-[10.5px]"
                            >
                              {act.label}
                            </button>
                          );
                        }
                        if (
                          act.actionType === "booking" &&
                          onNavigateBooking &&
                          act.href === "/portal?tab=booking"
                        ) {
                          return (
                            <button
                              key={`${act.label}-${idx}`}
                              type="button"
                              onClick={onNavigateBooking}
                              className="mc-btn-secondary h-7 px-2.5 text-[10.5px]"
                            >
                              {act.label}
                            </button>
                          );
                        }
                        return (
                          <Link
                            key={`${act.label}-${idx}`}
                            href={act.href || "/katalog"}
                            className="mc-btn-secondary h-7 px-2.5 text-[10.5px]"
                          >
                            {act.label} <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}

          {sending ? (
            <div className="flex items-center gap-2 text-xs text-muted px-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-bronze" />
              <span>
                {mode === "staff"
                  ? "Mengirim balasan langsung mekanik..."
                  : aiAutopilotOn
                  ? `${mechanicDisplayName} (Asisten AI Mekanik) sedang menyiapkan penjelasan & cek katalog...`
                  : `Mengirim pesan ke ${mechanicDisplayName}...`}
              </span>
            </div>
          ) : null}
          <div ref={scrollEndRef} />
        </div>

        {/* Composer */}
        <div className="p-3 border-t border-[color:var(--mc-line)] bg-surface space-y-2">
          {mode === "customer" && aiAutopilotOn ? (
            <div className="flex flex-wrap gap-1.5 text-[10.5px]">
              {(compact
                ? [
                    "Motor terasa bergetar di RPM tinggi, kenapa ya?",
                    "Apa perbedaan servis ringan dan servis besar?",
                    "Info layanan Detailing & Ceramic Coating",
                  ]
                : [
                    "Motor saya terasa bergetar ketika RPM tinggi. Kira-kira kenapa ya?",
                    "Apa perbedaan servis ringan dan servis besar?",
                    "Kapan sebaiknya mengganti oli mesin?",
                    "Saya ingin mengganti knalpot Ninja ZX-4RR, ada rekomendasi?",
                    "Info layanan Ceramic Coating dan PPF",
                  ]
              ).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleQuickPrompt(prompt)}
                  className="px-2.5 py-1 rounded-md border border-[color:var(--mc-slate)] bg-obsidian text-muted hover:text-ivory hover:border-bronze transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          ) : null}

          {uploadError ? (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2"
              style={{
                backgroundColor: "var(--mc-red-bg)",
                borderColor: "var(--mc-red)",
                color: "var(--mc-red-text)",
              }}
            >
              <span>{uploadError}</span>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                aria-label="Tutup pesan kesalahan unggah"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}

          {stagedAttachments.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {stagedAttachments.map((att) => (
                <div
                  key={att.id}
                  className="mc-panel-subtle px-2.5 py-1.5 flex items-center gap-2 text-xs max-w-xs"
                >
                  {att.kind === "image" && (att.previewDataUrl || att.url) ? (
                    <img
                      src={att.previewDataUrl || att.url}
                      alt={att.fileName}
                      className="w-8 h-8 rounded object-cover shrink-0 border border-[color:var(--mc-line)]"
                    />
                  ) : att.kind === "video" ? (
                    <Film className="w-4 h-4 text-bronze shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-bronze shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-ivory truncate text-[11px]">
                      {att.fileName}
                    </div>
                    <div className="font-mono text-[10px] text-muted">
                      {formatBytes(att.sizeBytes)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setStagedAttachments((prev) => prev.filter((x) => x.id !== att.id))
                    }
                    aria-label={`Hapus lampiran ${att.fileName}`}
                    className="text-muted hover:text-ivory p-0.5 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_TYPES}
              onChange={handleFileChange}
              className="hidden"
              aria-label="Unggah lampiran foto, video, atau dokumen"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Lampirkan foto, video, atau dokumen PDF"
              aria-label="Unggah file lampiran"
              className="mc-btn-secondary h-[42px] w-[42px] p-0 shrink-0"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin text-bronze" />
              ) : (
                <Paperclip className="w-4 h-4" />
              )}
            </button>

            <input
              aria-label={
                mode === "staff"
                  ? "Tulis balasan staf untuk pelanggan"
                  : "Tulis pesan untuk Jati Motor Atelier (MOTOCRAFT)"
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === "staff"
                  ? "Tulis balasan teknis atau kirim dokumentasi..."
                  : "Tanya keluhan motor, servis berkala, detailing, atau spare part..."
              }
              className="mc-input flex-1"
            />

            <button
              type="submit"
              disabled={sending || uploading || (!input.trim() && stagedAttachments.length === 0)}
              className="mc-btn-primary h-[42px] px-4 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </div>
      </section>

      {/* Native Accessible In-Chat Modal for Product & Detailing Details (Requirement 10C) */}
      <dialog
        ref={dialogRef}
        className="mc-dialog"
        aria-labelledby="inchat-modal-title"
        onCancel={closeInChatModal}
      >
        {modalProduct ? (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mc-eyebrow">
                  {modalProduct.type} • {modalProduct.brand} • {modalProduct.sku}
                </div>
                <h1 id="inchat-modal-title" className="font-display text-lg font-bold text-ivory mt-1">
                  {modalProduct.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeInChatModal}
                aria-label="Tutup detail produk"
                className="mc-btn-secondary h-8 w-8 p-0 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-[color:var(--mc-line)] bg-obsidian">
              <ProductVisual
                product={{
                  ...modalProduct,
                  featuredForMake: fullMatchedProduct?.featuredForMake ?? "Kawasaki",
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="mc-panel-subtle p-3">
                <div className="text-[10.5px] text-muted uppercase font-bold">Harga Resmi</div>
                <div className="font-mono font-bold text-base text-ivory mt-0.5 tabular-nums">
                  {formatIdr(fullMatchedProduct?.price ?? modalProduct.price)}
                </div>
              </div>
              <div className="mc-panel-subtle p-3">
                <div className="text-[10.5px] text-muted uppercase font-bold">Stok Tersedia</div>
                <div className="font-mono font-bold text-base text-[color:var(--mc-teal-text)] mt-0.5 tabular-nums">
                  {fullMatchedProduct ? getAvailableStock(fullMatchedProduct) : modalProduct.availableStock} Unit
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-ivory">Kompatibilitas Terverifikasi</div>
              <div className="inline-flex items-center gap-1.5 text-[color:var(--mc-teal-text)] font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{modalProduct.compatibleSummary}</span>
              </div>
              <p className="text-muted leading-relaxed pt-1">
                {fullMatchedProduct?.description || modalProduct.specSummary}
              </p>
              {fullMatchedProduct?.specs ? (
                <ul className="list-disc pl-4 space-y-1 text-muted pt-1">
                  {fullMatchedProduct.specs.map((sp) => (
                    <li key={sp}>{sp}</li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[color:var(--mc-line)]">
              <button
                type="button"
                disabled={(fullMatchedProduct ? getAvailableStock(fullMatchedProduct) : modalProduct.availableStock) <= 0}
                onClick={() => {
                  reserveProduct(fullMatchedProduct?.id ?? modalProduct.id, 1);
                  closeInChatModal();
                }}
                className="mc-btn-primary h-10 px-4 text-xs flex-1"
              >
                <PackageCheck className="w-4 h-4" /> Reservasi Stok Sekarang
              </button>
              <Link
                href={`/katalog?q=${encodeURIComponent(modalProduct.sku)}`}
                onClick={closeInChatModal}
                className="mc-btn-secondary h-10 px-4 text-xs"
              >
                Cek Kompatibilitas Penuh
              </Link>
            </div>
          </div>
        ) : modalDetailing ? (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mc-eyebrow">Detailing &amp; Treatment • {modalDetailing.category}</div>
                <h1 id="inchat-modal-title" className="font-display text-lg font-bold text-ivory mt-1">
                  {modalDetailing.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeInChatModal}
                aria-label="Tutup detail layanan"
                className="mc-btn-secondary h-8 w-8 p-0 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-[color:var(--mc-line)]">
              <img
                src={modalDetailing.imageUrl}
                alt={modalDetailing.name}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="mc-panel-subtle p-3">
                <div className="text-[10.5px] text-muted uppercase font-bold">Estimasi Tarif</div>
                <div className="font-mono font-bold text-sm text-ivory mt-0.5 tabular-nums">
                  {modalDetailing.priceMode === "starting_from"
                    ? `Mulai ${formatIdr(modalDetailing.priceMin)}`
                    : `${formatIdr(modalDetailing.priceMin)}–${formatIdr(
                        modalDetailing.priceMax || modalDetailing.priceMin
                      )}`}
                </div>
              </div>
              <div className="mc-panel-subtle p-3">
                <div className="text-[10.5px] text-muted uppercase font-bold">Estimasi Durasi</div>
                <div className="font-mono font-bold text-sm text-bronze mt-0.5">
                  {modalDetailing.estimatedDuration}
                </div>
              </div>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              {fullMatchedDetailing?.description || modalDetailing.summary}
            </p>

            {/* Direct In-Chat Quick Booking Form */}
            <div className="mc-panel-subtle p-3.5 space-y-2.5 text-xs">
              <div className="font-bold text-ivory">Booking Cepat Langsung dari Live Chat</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  aria-label="Pilih kendaraan"
                  value={detailingMotoId}
                  onChange={(e) => setDetailingMotoId(e.target.value)}
                  className="mc-input text-xs"
                >
                  {motorcycles.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.make} {m.model} ({m.plateNumber})
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  aria-label="Tanggal booking detailing"
                  value={detailingDate}
                  onChange={(e) => setDetailingDate(e.target.value)}
                  className="mc-input text-xs"
                />
                <select
                  aria-label="Jam kedatangan"
                  value={detailingSlot}
                  onChange={(e) => setDetailingSlot(e.target.value)}
                  className="mc-input text-xs"
                >
                  <option value="09:00 WIB">09:00 WIB</option>
                  <option value="10:00 WIB">10:00 WIB</option>
                  <option value="13:30 WIB">13:30 WIB</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[color:var(--mc-line)]">
              <button
                type="button"
                onClick={() => {
                  createDetailingBooking({
                    serviceId: modalDetailing.id,
                    motorcycleId: detailingMotoId,
                    scheduledDate: detailingDate,
                    slotTime: detailingSlot,
                    notes: `Booking via Live Chat: ${modalDetailing.name}`,
                  });
                  closeInChatModal();
                }}
                className="mc-btn-primary h-10 px-4 text-xs flex-1"
              >
                <Calendar className="w-4 h-4" /> Ajukan Booking Treatment
              </button>
              <Link
                href="/layanan"
                onClick={closeInChatModal}
                className="mc-btn-secondary h-10 px-4 text-xs"
              >
                Lihat Semua Layanan
              </Link>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
