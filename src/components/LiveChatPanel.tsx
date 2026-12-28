"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  Send,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { ProductVisual } from "@/components/ProductVisual";
import { useMotocraft } from "@/lib/store";
import { formatIdr } from "@/lib/format";
import type { ChatAttachment } from "@/lib/types";

interface LiveChatPanelProps {
  mode: "customer" | "staff";
  onNavigateBooking?: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MAX_IMAGE_PDF_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 15 * 1024 * 1024;
const ACCEPTED_TYPES =
  "image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm,.txt";

export function LiveChatPanel({ mode, onNavigateBooking }: LiveChatPanelProps) {
  const {
    currentUser,
    chatMessages,
    chatStatus,
    chatAssignedStaff,
    sendCustomerChat,
    requestStaffHandover,
    claimStaffChat,
    resolveStaffChat,
    sendStaffReply,
    pushToast,
  } = useMotocraft();

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [stagedAttachments, setStagedAttachments] = useState<ChatAttachment[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chatMessages.length, sending]);

  const unreadCustomerCount = chatMessages.filter(
    (m) => m.senderType === "customer" && !m.read
  ).length;

  const statusMeta = {
    bot: {
      label: "Asisten Aktif • Staf Siaga",
      bg: "var(--mc-teal-bg)",
      color: "var(--mc-teal-text)",
    },
    waiting_staff: {
      label: "Menunggu Staf (Antrean Aktif)",
      bg: "var(--mc-amber-bg)",
      color: "var(--mc-amber-text)",
    },
    in_progress: {
      label: chatAssignedStaff
        ? `Sedang Ditangani • ${chatAssignedStaff}`
        : "Sedang Ditangani Staf",
      bg: "var(--mc-teal-bg)",
      color: "var(--mc-teal-text)",
    },
    resolved: {
      label: "Sesi Staf Selesai",
      bg: "var(--mc-bronze-dim)",
      color: "var(--mc-bronze)",
    },
  }[chatStatus];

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
      sendStaffReply(textToSend, filesToSend);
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
    <section
      aria-label={mode === "staff" ? "Inbox Live Chat Staf" : "Live Chat Jati Motor Atelier"}
      className="mc-panel overflow-hidden flex flex-col h-[700px]"
    >
      {/* Header Bar */}
      <div className="p-4 border-b border-[color:var(--mc-line)] bg-surface flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display font-bold text-base text-ivory">
              {mode === "staff"
                ? "Inbox Live Chat Pelanggan — Bagas Pratama"
                : "Live Chat Jati Motor Atelier (MOTOCRAFT)"}
            </h2>
            <span
              className="px-2.5 py-0.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1"
              style={{ backgroundColor: statusMeta.bg, color: statusMeta.color }}
            >
              <Clock className="w-3 h-3" />
              {statusMeta.label}
            </span>
            {mode === "staff" && unreadCustomerCount > 0 ? (
              <span
                className="px-2 py-0.5 rounded-md text-[11px] font-bold"
                style={{
                  backgroundColor: "var(--mc-red-bg)",
                  color: "var(--mc-red-text)",
                }}
              >
                {unreadCustomerCount} Belum Dibalas
              </span>
            ) : null}
          </div>
          <div className="font-mono text-[11px] text-muted mt-0.5 truncate">
            Konteks Kendaraan: Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "customer" ? (
            chatStatus === "waiting_staff" || chatStatus === "in_progress" ? (
              <span className="text-[11px] font-semibold text-bronze px-2.5 py-1 rounded border border-bronze/40 bg-bronze/10">
                {chatStatus === "waiting_staff"
                  ? "Terhubung ke Antrean Staf ✓"
                  : "Terhubung dengan Staf ✓"}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => requestStaffHandover()}
                className="mc-btn-primary h-9 px-3.5 text-xs"
              >
                <Users className="w-3.5 h-3.5" /> Hubungi Staf
              </button>
            )
          ) : (
            <>
              {chatStatus !== "in_progress" ? (
                <button
                  type="button"
                  onClick={claimStaffChat}
                  className="mc-btn-primary h-9 px-3.5 text-xs"
                >
                  <UserCheck className="w-3.5 h-3.5" /> Tangani Percakapan
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resolveStaffChat}
                  className="mc-btn-secondary h-9 px-3.5 text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)]" /> Tandai
                  Selesai
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Transparent Waiting Queue Banner for Customer */}
      {mode === "customer" && chatStatus === "waiting_staff" ? (
        <div
          className="px-4 py-2.5 border-b border-[color:var(--mc-line)] text-xs flex items-center justify-between gap-2"
          style={{
            backgroundColor: "var(--mc-amber-bg)",
            color: "var(--mc-amber-text)",
          }}
        >
          <span className="font-semibold">
            Status Antrean: Menunggu respons staf Jati Motor Atelier (MOTOCRAFT). Seluruh riwayat
            chat &amp; lampiran Anda tersimpan aman.
          </span>
          <span className="font-mono text-[11px] shrink-0">Antrean #1</span>
        </div>
      ) : null}

      {/* Conversation Timeline */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-obsidian/70">
        {chatMessages.map((m) => {
          if (m.senderType === "system") {
            return (
              <div
                key={m.id}
                className="mx-auto max-w-2xl text-center text-[11.5px] px-3.5 py-2 rounded-lg border border-[color:var(--mc-line)] bg-surface text-muted"
              >
                <span className="font-semibold text-bronze">Info Sistem ({m.timestamp}):</span>{" "}
                {m.text}
              </div>
            );
          }

          const isOwnBubble =
            (mode === "customer" && m.senderType === "customer") ||
            (mode === "staff" && m.senderType === "staff");

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isOwnBubble ? "items-end" : "items-start"} mc-fade-in`}
            >
              <div className="flex items-center gap-1.5 text-[11px] text-muted mb-1">
                {m.senderType === "ai" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-bronze/15 text-bronze font-semibold">
                    <Sparkles className="w-3 h-3" /> {m.senderName}
                  </span>
                ) : m.senderType === "staff" ? (
                  <span
                    className="px-2 py-0.5 rounded font-semibold"
                    style={{
                      backgroundColor: "var(--mc-teal-bg)",
                      color: "var(--mc-teal-text)",
                    }}
                  >
                    {m.senderName}
                  </span>
                ) : (
                  <span className="font-semibold text-ivory">{m.senderName}</span>
                )}
                <span className="font-mono">{m.timestamp}</span>
              </div>

              <div
                className={`max-w-2xl rounded-xl p-3.5 sm:p-4 text-xs sm:text-[13px] leading-relaxed border space-y-3 ${
                  isOwnBubble
                    ? "bg-bronze/15 border-bronze/50 text-ivory"
                    : m.senderType === "staff"
                    ? "bg-[color:var(--mc-teal-bg)] border-[color:var(--mc-teal)]/45 text-ivory"
                    : "bg-surface border-[color:var(--mc-line)] text-ivory"
                }`}
              >
                {/* Safety-Critical Warning Alert */}
                {m.safetyWarning ? (
                  <div
                    className="p-3 rounded-lg border-l-4 text-xs flex items-start gap-2"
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

                {/* Text Body (supports newlines cleanly) */}
                <div className="whitespace-pre-line">{m.text}</div>

                {/* Rich Visual Product Cards inside Chat Bubble */}
                {m.products && m.products.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {m.products.map((prod) => (
                      <div
                        key={prod.id}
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
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#0f1115]/90 text-[#f2efe9]">
                            {prod.type}
                          </span>
                        </div>
                        <div className="p-2.5 flex-1 flex flex-col gap-1 text-[11px]">
                          <div className="text-[10px] text-muted truncate">
                            {prod.category} • {prod.brand}
                          </div>
                          <div className="font-bold text-ivory line-clamp-2 leading-snug">
                            {prod.name}
                          </div>
                          <div className="text-[10.5px] text-muted line-clamp-2">
                            {prod.specSummary}
                          </div>
                          <div className="text-[10px] text-[color:var(--mc-teal-text)] font-medium truncate">
                            Cocok: {prod.compatibleSummary}
                          </div>
                          <div className="mt-auto pt-2 border-t border-[color:var(--mc-line)] flex items-center justify-between gap-1">
                            <div>
                              <div className="font-mono font-bold text-xs text-ivory tabular-nums">
                                {formatIdr(prod.price)}
                              </div>
                              <div className="text-[10px] text-muted font-mono">
                                Stok: {prod.availableStock}
                              </div>
                            </div>
                            <Link
                              href={`/katalog?q=${encodeURIComponent(prod.sku)}`}
                              className="mc-btn-primary h-7 px-2 text-[10.5px]"
                            >
                              Detail <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* Attachments (Image / Video / Document) */}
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
                              className="max-h-56 w-full object-contain bg-black/20"
                            />
                          </a>
                        ) : att.kind === "video" ? (
                          <video
                            controls
                            preload="metadata"
                            src={att.url}
                            className="max-h-56 w-full rounded-md bg-black"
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

                {/* Interactive Action Buttons & Quick Replies */}
                {mode === "customer" && m.actions && m.actions.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.actions.map((act, idx) => {
                      if (act.actionType === "handover") {
                        return (
                          <button
                            key={`${act.label}-${idx}`}
                            type="button"
                            onClick={() => requestStaffHandover()}
                            className="mc-btn-primary h-8 px-3 text-[11px]"
                          >
                            <Users className="w-3.5 h-3.5" /> {act.label}
                          </button>
                        );
                      }
                      if (act.actionType === "quick_reply" && act.prompt) {
                        return (
                          <button
                            key={`${act.label}-${idx}`}
                            type="button"
                            onClick={() => handleQuickPrompt(act.prompt!)}
                            className="mc-btn-secondary h-8 px-3 text-[11px]"
                          >
                            {act.label}
                          </button>
                        );
                      }
                      if (act.actionType === "booking" && onNavigateBooking && act.href === "/portal?tab=booking") {
                        return (
                          <button
                            key={`${act.label}-${idx}`}
                            type="button"
                            onClick={onNavigateBooking}
                            className="mc-btn-secondary h-8 px-3 text-[11px]"
                          >
                            {act.label}
                          </button>
                        );
                      }
                      return (
                        <Link
                          key={`${act.label}-${idx}`}
                          href={act.href || "/katalog"}
                          className="mc-btn-secondary h-8 px-3 text-[11px]"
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

        {/* Typing Feedback Indicator */}
        {sending ? (
          <div className="flex items-center gap-2 text-xs text-muted px-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-bronze" />
            <span>Asisten Jati Motor Atelier (MOTOCRAFT) sedang menyiapkan jawaban...</span>
          </div>
        ) : null}
        <div ref={scrollEndRef} />
      </div>

      {/* Composer + Staged Attachments Preview + Quick Replies */}
      <div className="p-3.5 border-t border-[color:var(--mc-line)] bg-surface space-y-2.5">
        {mode === "customer" && chatStatus === "bot" ? (
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              "Haloo",
              "Rekomendasi kampas rem Brembo Ducati Panigale V4",
              "Rekomendasi oli mesin dan filter Kawasaki ZX-10R",
              "Motor saya rem depan berdecit parah, aman dipakai?",
              "Bagaimana aturan garansi 3x24 jam?",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleQuickPrompt(prompt)}
                className="px-2.5 py-1 rounded-md border border-[color:var(--mc-slate)] bg-obsidian text-muted hover:text-ivory hover:border-bronze transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        ) : null}

        {/* Upload Validation Error */}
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

        {/* Staged Attachments Preview Strip (before sending) */}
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
                    {formatBytes(att.sizeBytes)} • Siap dikirim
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

        {/* Input Form + Upload Button */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            onChange={handleFileChange}
            className="hidden"
            aria-label="Pilih file foto, video, atau dokumen PDF"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            title="Lampirkan Foto (JPG/PNG/WEBP), PDF (maks 5MB), atau Video MP4 (maks 15MB)"
            aria-label="Unggah lampiran foto, video, atau dokumen"
            className="mc-btn-secondary h-[42px] px-3 shrink-0"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin text-bronze" />
            ) : (
              <Paperclip className="w-4 h-4 text-bronze" />
            )}
            <span className="hidden sm:inline text-xs">
              {uploading ? "Mengunggah..." : "Lampiran"}
            </span>
          </button>

          <label htmlFor={`chat-input-${mode}`} className="sr-only">
            Tulis pesan chat
          </label>
          <input
            id={`chat-input-${mode}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "staff"
                ? "Tulis balasan staf atau kirim foto hasil pemeriksaan / dokumen..."
                : "Sapa kami ('Halo'), tanya spare part, keluhan motor, atau lampirkan foto/video..."
            }
            className="mc-input flex-1 text-xs"
          />

          <button
            type="submit"
            disabled={sending || uploading || (!input.trim() && stagedAttachments.length === 0)}
            className="mc-btn-primary h-[42px] px-4 text-xs shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim</span>
          </button>
        </form>

        <div className="text-[10.5px] text-muted flex flex-wrap justify-between gap-1">
          <span>
            Format didukung: JPG, PNG, WEBP, PDF (maks 5 MB), MP4/WEBM (maks 15 MB) — tervalidasi
            keamanan server.
          </span>
        </div>
      </div>
    </section>
  );
}
