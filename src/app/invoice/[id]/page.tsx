"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Moon, Printer, ShieldCheck, Sun } from "lucide-react";
import { BrandEmblem } from "@/components/BrandLogo";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { useMotocraft } from "@/lib/store";
import { APPENDIX_A_COMPLETION_MESSAGE } from "@/data/motocraft-data";
import { formatIdr, formatNumber } from "@/lib/format";
import { buildInvoiceVerifyUrl } from "@/lib/qr-url";

export default function InvoicePdfPage() {
  const params = useParams();
  const invParam = String(params?.id || "");
  const { workOrders, theme, toggleTheme } = useMotocraft();

  const matchedWo =
    workOrders.find((w) => w.invoice?.invoiceNumber === invParam) ??
    workOrders.find((w) => w.invoice) ??
    workOrders[0];

  const inv = matchedWo?.invoice;

  if (!inv) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4 bg-transparent text-ivory">
        <h1 className="font-display text-xl font-bold">Invoice Belum Diterbitkan</h1>
        <p className="text-xs text-muted max-w-md">
          Invoice resmi diterbitkan setelah Work Order lulus inspeksi Quality Assurance 2-Lapis oleh
          Kepala Mekanik.
        </p>
        <Link href="/portal" className="mc-btn-primary text-xs">
          Kembali ke Portal Pelanggan
        </Link>
      </main>
    );
  }

  const verifyUrl = buildInvoiceVerifyUrl(inv.invoiceNumber, inv.workOrderNumber);
  const isDetailingInvoice =
    inv.invoiceCategory === "Layanan Detailing & Treatment" ||
    inv.invoiceNumber.startsWith("INV-DET-");

  return (
    <div className="min-h-screen bg-transparent py-6 px-4 print:bg-white print:p-0">
      {/* Screen-only Action Toolbar (adapts cleanly to Light & Dark Mode) */}
      <div className="no-print max-w-[820px] mx-auto mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/portal?tab=passport" className="mc-btn-secondary h-9 text-xs">
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Digital Service Passport
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted font-mono hidden sm:inline">
            {inv.invoiceNumber}.pdf (A4 • 1 Halaman)
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ubah Tema Pratinjau"
            className="mc-btn-secondary h-9 w-9 p-0"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="mc-btn-primary h-9 px-4 text-xs"
          >
            <Printer className="w-4 h-4" /> Cetak / Simpan PDF (A4)
          </button>
        </div>
      </div>

      {/*
        Single-Page Calibrated A4 Official Invoice Sheet
        Total vertical rhythm tuned to ~195mm so Header, Customer/Bike, Table, Totals,
        Documentation Photos, AND Scannable Verification QR Code always fit cleanly on Page 1.
      */}
      <article className="print-sheet max-w-[820px] mx-auto bg-[#FFFFFF] text-[#14171C] rounded-xl shadow-2xl p-6 sm:p-8 print:p-0 print:rounded-none print:shadow-none space-y-4 print:space-y-2.5 border border-[#D4CEC2] print:border-0">
        {/* 1. Executive Official Document Header */}
        <header className="space-y-3 print:space-y-2.5 pb-3.5 print:pb-3 border-b-[1.5px] border-[#14171C]">
          {/* Dual-tone precision workshop letterhead rule */}
          <div className="flex h-1 w-full rounded-full overflow-hidden">
            <div className="w-[34%] bg-[#875E25]" />
            <div className="flex-1 bg-[#14171C]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-4 items-stretch">
            {/* Left: Official Workshop Identity */}
            <div className="sm:col-span-7 print:col-span-7 flex flex-col justify-center gap-2.5">
              <div className="flex items-center gap-3">
                <div className="shrink-0 p-1 rounded-md border border-[#D8D1C4] bg-[#FAF8F4]">
                  <BrandEmblem size={42} mono />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[17px] font-extrabold tracking-[0.13em] leading-tight text-[#14171C]">
                    JATI MOTOR ATELIER
                  </div>
                  <div className="text-[8.5px] font-bold uppercase tracking-[0.17em] text-[#875E25] mt-0.5">
                    Premium Motorcycle Workshop &amp; Detailing Studio
                  </div>
                </div>
              </div>

              <div className="border-l-2 border-[#C79A5B] pl-2.5 space-y-0.5 text-[10px] leading-[1.4] text-[#3F4650]">
                <div className="font-medium text-[#1F242C]">
                  Jl. Kemang Selatan Raya No. 88, Jakarta Selatan 12560
                </div>
                <div>
                  Telp: <span className="font-mono">+62 21-7190-4400</span> • Email:{" "}
                  <span className="font-mono">layanan@jatimotoratelier.id</span>
                </div>
                <div className="text-[9.5px] text-[#5A616E]">
                  Spesialis Ducati • BMW Motorrad • Kawasaki • Aprilia
                </div>
              </div>
            </div>

            {/* Right: Official Document Identity Panel */}
            <div className="sm:col-span-5 print:col-span-5 rounded-md border border-[#D8D1C4] bg-[#FAF8F4] px-3.5 py-2.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[8.5px] font-bold uppercase tracking-[0.15em] text-[#7A5724]">
                    Dokumen Resmi • A4
                  </span>
                  {inv.paymentStatus === "Paid" ? (
                    <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.1em] bg-[#0F5C54]/12 border border-[#0F5C54]/35 text-[#0F5C54]">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Lunas
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.1em] bg-[#9E6714]/12 border border-[#9E6714]/40 text-[#7A4D09]">
                      {inv.paymentStatus === "Unpaid" ? "Belum Lunas" : inv.paymentStatus}
                    </span>
                  )}
                </div>

                <h1 className="font-display text-[13.5px] font-extrabold tracking-[0.05em] uppercase leading-snug text-[#14171C] mt-1 pb-1.5 border-b border-[#E3DDD2]">
                  {isDetailingInvoice
                    ? "Invoice Layanan Detailing & Treatment"
                    : "Invoice & Laporan Servis"}
                </h1>
              </div>

              <dl className="mt-1.5 space-y-0.5 text-[10px] leading-snug">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#5A616E]">No. Dokumen</dt>
                  <dd className="font-mono font-bold text-[#14171C] text-right">
                    {inv.invoiceNumber}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#5A616E]">Tanggal Terbit</dt>
                  <dd className="font-mono text-[#2E343D] text-right">{inv.issuedDate}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#5A616E]">Ref. Work Order</dt>
                  <dd className="font-mono font-semibold text-[#0F5C54] text-right">
                    {inv.workOrderNumber}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#5A616E]">Metode Bayar</dt>
                  <dd className="font-medium text-[#2E343D] text-right">
                    {inv.paymentMethod || "Menunggu Pembayaran"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        {/* 2. Customer & Vehicle Identity */}
        <section className="grid grid-cols-2 gap-4 pb-3 border-b border-[#D8D3C9] text-[11.5px]">
          <div className="space-y-0.5">
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#5A616E]">
              Pelanggan
            </div>
            <div className="font-bold text-xs text-[#14171C]">{inv.customerName}</div>
            <div className="text-[11px] text-[#4A505A]">
              Akun Pelanggan Terverifikasi Jati Motor Atelier
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#5A616E]">
              {isDetailingInvoice
                ? "Kendaraan & Spesialis Detailing"
                : "Kendaraan & Penanggung Jawab Teknis"}
            </div>
            <div className="font-bold text-xs text-[#14171C]">
              {inv.bikeLabel} • <span className="font-mono">{inv.plateNumber}</span>
            </div>
            <div className="text-[11px] text-[#4A505A]">
              Odometer: <span className="font-mono">{formatNumber(inv.odometerKm)} KM</span> •{" "}
              {isDetailingInvoice ? "Spesialis Detailing" : "Mekanik"}: {inv.mechanicName} • QA:{" "}
              {inv.qaReviewerName}
            </div>
            {isDetailingInvoice && (inv.estimatedDurationLabel || inv.actualDurationLabel) ? (
              <div className="text-[10.5px] text-[#6B4A1C] font-semibold">
                Durasi: {inv.estimatedDurationLabel || "-"}
                {inv.actualDurationLabel ? ` • Aktual: ${inv.actualDurationLabel}` : ""}
              </div>
            ) : null}
          </div>
        </section>

        {isDetailingInvoice && inv.treatmentDetails && inv.treatmentDetails.length > 0 ? (
          <section className="rounded-md bg-[#FAF8F4] border border-[#D8D3C9] px-3 py-2 text-[10.5px] space-y-1">
            <div className="font-bold text-[#14171C] uppercase tracking-wider text-[9.5px]">
              Klasifikasi Layanan: {inv.serviceName || "Detailing & Treatment"} (Terpisah dari Transaksi Spare Part)
            </div>
            <div className="text-[#353B45] leading-snug">
              {inv.treatmentDetails.join(" • ")}
            </div>
          </section>
        ) : null}

        {/* 3. Itemized Service & Spare Part Table */}
        <section className="space-y-3">
          <table className="w-full text-[11.5px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F2EEE5] border-y border-[#B8B0A2] text-[#14171C]">
                <th scope="col" className="py-2 px-2.5 font-bold">
                  Deskripsi Jasa / Spare Part (SKU)
                </th>
                <th scope="col" className="py-2 px-2 text-center font-bold">
                  Tipe
                </th>
                <th scope="col" className="py-2 px-2 text-center font-bold">
                  Qty
                </th>
                <th scope="col" className="py-2 px-2.5 text-right font-bold">
                  Harga Satuan
                </th>
                <th scope="col" className="py-2 px-2.5 text-right font-bold">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {inv.lines.map((line) => (
                <tr key={line.id} className="border-b border-[#E5E1D8]">
                  <td className="py-2 px-2.5">
                    <div className="font-semibold text-[#14171C] leading-snug">
                      {line.description}
                    </div>
                    {line.sku ? (
                      <div className="font-mono text-[10px] text-[#5A616E]">{line.sku}</div>
                    ) : null}
                  </td>
                  <td className="py-2 px-2 text-center text-[#353B45]">{line.type}</td>
                  <td className="py-2 px-2 text-center font-mono text-[#14171C]">{line.qty}</td>
                  <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#353B45]">
                    {formatIdr(line.unitPrice)}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono font-bold tabular-nums text-[#14171C]">
                    {formatIdr(line.qty * line.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals + Official PAID Stamp */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              {inv.paymentStatus === "Paid" ? (
                <div className="inline-block -rotate-3 border-2 border-[#0F5C54] text-[#0F5C54] rounded-md px-4 py-1.5 bg-[#0F5C54]/10">
                  <div className="font-display font-extrabold text-base tracking-[0.14em] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> LUNAS / PAID
                  </div>
                  <div className="font-mono text-[9.5px] font-bold">
                    TERVERIFIKASI • {inv.paidAt || inv.issuedDate}
                  </div>
                </div>
              ) : (
                <div className="inline-block border-2 border-[#9E6714] text-[#7A4D09] rounded-md px-3.5 py-1 text-[11px] font-bold">
                  STATUS: {inv.paymentStatus.toUpperCase()}
                </div>
              )}
            </div>

            <div className="w-64 text-[11.5px] space-y-1">
              <div className="flex justify-between text-[#353B45]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatIdr(inv.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#0F5C54]">
                <span>Diskon Member</span>
                <span className="font-mono tabular-nums">-{formatIdr(inv.discount)}</span>
              </div>
              <div className="flex justify-between text-[#353B45]">
                <span>PPN 11%</span>
                <span className="font-mono tabular-nums">{formatIdr(inv.tax)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t-2 border-[#14171C] text-sm font-extrabold text-[#14171C]">
                <span>TOTAL {inv.paymentStatus === "Paid" ? "LUNAS" : "TAGIHAN"}</span>
                <span className="font-mono tabular-nums">{formatIdr(inv.total)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Compact Repair Photo Documentation (fits harmoniously inside 1 A4 page) */}
        <section className="pt-3 border-t border-[#D8D3C9] space-y-2 break-inside-avoid">
          <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-[#4A505A]">
            <span>Dokumentasi Foto Pengerjaan &amp; Ringkasan QA</span>
            <span className="inline-flex items-center gap-1 text-[#0F5C54]">
              <ShieldCheck className="w-3.5 h-3.5" /> QA 2-Lapis Lulus ({inv.qaReviewerName})
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {inv.repairPhotos.slice(0, 3).map((ph) => (
              <figure
                key={ph.label}
                className="border border-[#D8D3C9] rounded overflow-hidden bg-[#FAF8F4]"
              >
                <img
                  src={ph.url}
                  alt={ph.label}
                  className="h-24 print:h-20 w-full object-cover object-center"
                />
                <figcaption className="px-2 py-1 text-[9.5px] text-[#353B45] truncate">
                  <strong>{ph.label}</strong> • {ph.timestamp}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 5. Unified Single-Page Verification Footer with Real Scannable QR Code */}
        <footer className="pt-3 border-t-2 border-[#14171C] flex items-center gap-4 break-inside-avoid">
          <div className="p-1.5 border border-[#14171C]/25 rounded-md bg-white shrink-0">
            <QrCodeSvg
              value={verifyUrl}
              size={86}
              label={`Verifikasi Invoice ${inv.invoiceNumber}`}
              level="M"
            />
          </div>
          <div className="text-[10.5px] text-[#353B45] space-y-1 leading-snug flex-1 min-w-0">
            <div className="font-bold text-[#14171C]">
              {isDetailingInvoice
                ? `Verifikasi Keaslian Invoice Detailing & Garansi (${
                    inv.warrantyUntil || "Sesuai ketentuan treatment"
                  })`
                : `Verifikasi Keaslian Invoice & Garansi Pengerjaan 3×24 Jam (${
                    inv.warrantyUntil || "Berlaku sejak serah terima"
                  })`}
            </div>
            <div className="text-[10px] text-[#4A505A]">
              Pindai QR Code dengan kamera smartphone untuk memverifikasi status invoice ini secara
              langsung melalui sistem resmi{" "}
              <strong className="text-[#14171C]">Jati Motor Atelier</strong>.
            </div>
            <div className="font-mono text-[9.5px] text-[#5A616E] break-all">{verifyUrl}</div>
            {inv.paymentStatus === "Paid" ? (
              <p className="italic text-[#14171C] pt-0.5">
                &ldquo;{APPENDIX_A_COMPLETION_MESSAGE}&rdquo;
              </p>
            ) : null}
          </div>
        </footer>
      </article>
    </div>
  );
}
