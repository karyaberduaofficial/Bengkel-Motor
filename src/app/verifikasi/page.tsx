"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FileText,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useMotocraft } from "@/lib/store";
import { formatIdr, formatNumber } from "@/lib/format";

function VerificationInner() {
  const searchParams = useSearchParams();
  const type = (searchParams.get("type") || "").toLowerCase();
  const code = (searchParams.get("code") || "").trim();
  const ref = (searchParams.get("ref") || "").trim();
  const token = (searchParams.get("token") || "").trim();

  const { workOrders, bookings, reservations } = useMotocraft();

  const matchedWo =
    type === "invoice"
      ? workOrders.find(
          (w) =>
            w.invoice?.invoiceNumber.toLowerCase() === code.toLowerCase() ||
            (ref && w.workOrderNumber.toLowerCase() === ref.toLowerCase())
        )
      : undefined;

  const matchedBooking =
    type === "booking"
      ? bookings.find(
          (b) =>
            b.bookingNumber.toLowerCase() === code.toLowerCase() ||
            (token && b.qrToken.toLowerCase() === token.toLowerCase())
        )
      : undefined;

  const matchedReservation =
    type === "reservation"
      ? reservations.find((r) => r.code.toLowerCase() === code.toLowerCase())
      : undefined;

  const isVerified = Boolean(matchedWo?.invoice || matchedBooking || matchedReservation);

  return (
    <main id="main-content" className="max-w-3xl mx-auto px-4 sm:px-8 py-12 flex-1 w-full">
      <div className="mc-panel p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[color:var(--mc-line)] pb-5">
          <div>
            <div className="mc-eyebrow">Sistem Verifikasi Resmi • Jati Motor Atelier (MOTOCRAFT)</div>
            <h1 className="font-display text-2xl font-bold text-ivory mt-1">
              Verifikasi Keaslian Dokumen &amp; QR Code
            </h1>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: isVerified ? "var(--mc-teal-bg)" : "var(--mc-amber-bg)",
              borderColor: isVerified ? "var(--mc-teal)" : "var(--mc-amber)",
              color: isVerified ? "var(--mc-teal-text)" : "var(--mc-amber-text)",
            }}
          >
            {isVerified ? <ShieldCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
          </div>
        </div>

        {/* Verified Invoice */}
        {matchedWo?.invoice ? (
          <div className="space-y-5">
            <div
              className="rounded-lg p-4 border flex items-start gap-3 text-xs sm:text-sm"
              style={{
                backgroundColor: "var(--mc-teal-bg)",
                borderColor: "var(--mc-teal)",
                color: "var(--mc-teal-text)",
              }}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <strong className="block">Invoice Terverifikasi Asli</strong>
                <span>
                  Dokumen <span className="font-mono font-bold">{matchedWo.invoice.invoiceNumber}</span>{" "}
                  tercatat resmi dalam sistem Jati Motor Atelier (MOTOCRAFT).
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="mc-panel-subtle p-3.5">
                <dt className="text-muted">Nomor Invoice / Work Order</dt>
                <dd className="font-mono font-bold text-ivory mt-0.5">
                  {matchedWo.invoice.invoiceNumber} • {matchedWo.invoice.workOrderNumber}
                </dd>
              </div>
              <div className="mc-panel-subtle p-3.5">
                <dt className="text-muted">Status Pembayaran</dt>
                <dd className="font-bold text-[color:var(--mc-teal-text)] mt-0.5">
                  {matchedWo.invoice.paymentStatus === "Paid" ? "LUNAS / PAID" : matchedWo.invoice.paymentStatus}
                  {matchedWo.invoice.paymentMethod ? ` (${matchedWo.invoice.paymentMethod})` : ""}
                </dd>
              </div>
              <div className="mc-panel-subtle p-3.5">
                <dt className="text-muted">Kendaraan &amp; Pelanggan</dt>
                <dd className="font-bold text-ivory mt-0.5">
                  {matchedWo.invoice.bikeLabel} ({matchedWo.invoice.plateNumber})
                </dd>
                <div className="text-[11px] text-muted mt-0.5">
                  Pemilik: {matchedWo.invoice.customerName} • {formatNumber(matchedWo.invoice.odometerKm)} KM
                </div>
              </div>
              <div className="mc-panel-subtle p-3.5">
                <dt className="text-muted">Total &amp; Penanggung Jawab QA</dt>
                <dd className="font-mono font-bold text-ivory mt-0.5">
                  {formatIdr(matchedWo.invoice.total)}
                </dd>
                <div className="text-[11px] text-muted mt-0.5">
                  QA Kepala Mekanik: {matchedWo.invoice.qaReviewerName} (Lulus)
                </div>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                href={`/invoice/${matchedWo.invoice.invoiceNumber}`}
                className="mc-btn-primary h-10 text-xs"
              >
                <FileText className="w-4 h-4" /> Buka Dokumen Invoice PDF
              </Link>
              <Link href="/portal?tab=passport" className="mc-btn-secondary h-10 text-xs">
                Lihat Digital Service Passport
              </Link>
            </div>
          </div>
        ) : null}

        {/* Verified Booking QR */}
        {matchedBooking ? (
          <div className="space-y-5">
            <div
              className="rounded-lg p-4 border flex items-start gap-3 text-xs sm:text-sm"
              style={{
                backgroundColor: "var(--mc-teal-bg)",
                borderColor: "var(--mc-teal)",
                color: "var(--mc-teal-text)",
              }}
            >
              <Calendar className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <strong className="block">Booking Check-In Terverifikasi</strong>
                <span>
                  Kode <span className="font-mono font-bold">{matchedBooking.bookingNumber}</span>{" "}
                  valid untuk proses serah terima kendaraan di service bay.
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="mc-panel-subtle p-3.5">
                <dt className="text-muted">Pelanggan &amp; Kendaraan</dt>
                <dd className="font-bold text-ivory mt-0.5">
                  {matchedBooking.customerName} — {matchedBooking.bikeLabel}
                </dd>
                <div className="font-mono text-muted mt-0.5">{matchedBooking.plateNumber}</div>
              </div>
              <div className="mc-panel-subtle p-3.5">
                <dt className="text-muted">Jadwal &amp; Status</dt>
                <dd className="font-mono font-bold text-bronze mt-0.5">
                  {matchedBooking.scheduledDate} • {matchedBooking.slotTime} ({matchedBooking.bayName})
                </dd>
                <div className="text-ivory font-semibold mt-0.5">Status: {matchedBooking.status}</div>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2.5">
              <Link href="/admin" className="mc-btn-primary h-10 text-xs">
                Proses Intake Custody (Admin)
              </Link>
              <Link href="/portal?tab=booking" className="mc-btn-secondary h-10 text-xs">
                Lihat Booking Pelanggan
              </Link>
            </div>
          </div>
        ) : null}

        {/* Verified Reservation QR */}
        {matchedReservation ? (
          <div className="space-y-4">
            <div
              className="rounded-lg p-4 border flex items-start gap-3 text-xs sm:text-sm"
              style={{
                backgroundColor: "var(--mc-teal-bg)",
                borderColor: "var(--mc-teal)",
                color: "var(--mc-teal-text)",
              }}
            >
              <PackageCheck className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <strong className="block">Reservasi Spare Part Terverifikasi</strong>
                <span>
                  Kode <span className="font-mono font-bold">{matchedReservation.code}</span> —{" "}
                  {matchedReservation.productName} (×{matchedReservation.qty}).
                </span>
              </div>
            </div>
            <Link href="/katalog" className="mc-btn-secondary h-10 text-xs">
              Kembali ke Katalog Sparepart
            </Link>
          </div>
        ) : null}

        {/* Not Found / Invalid Code */}
        {!isVerified ? (
          <div className="space-y-4 text-xs sm:text-sm">
            <div
              className="rounded-lg p-4 border"
              style={{
                backgroundColor: "var(--mc-amber-bg)",
                borderColor: "var(--mc-amber)",
                color: "var(--mc-amber-text)",
              }}
            >
              <strong>Kode Verifikasi Tidak Ditemukan atau Belum Dimasukkan</strong>
              <p className="mt-1">
                {code
                  ? `Nomor referensi "${code}" tidak cocok dengan catatan aktif. Pastikan Anda memindai QR Code resmi dari dokumen Jati Motor Atelier (MOTOCRAFT).`
                  : "Pindai QR Code resmi pada Invoice PDF atau Kartu Booking Check-In untuk melihat hasil verifikasi otomatis di halaman ini."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/" className="mc-btn-primary h-10 text-xs">
                Ke Beranda Jati Motor Atelier (MOTOCRAFT)
              </Link>
              <Link href="/portal" className="mc-btn-secondary h-10 text-xs">
                Buka Portal Pelanggan
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default function VerifikasiPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <Suspense fallback={<div className="p-10 text-xs text-muted">Memverifikasi kode QR...</div>}>
        <VerificationInner />
      </Suspense>
      <PublicFooter />
    </div>
  );
}
