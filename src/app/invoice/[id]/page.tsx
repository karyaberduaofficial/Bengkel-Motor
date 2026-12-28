"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { useMotocraft } from "@/lib/store";
import { APPENDIX_A_COMPLETION_MESSAGE } from "@/data/motocraft-data";
import { formatIdr, formatNumber } from "@/lib/format";

export default function InvoicePdfPage() {
  const params = useParams();
  const invParam = String(params?.id || "");
  const { workOrders } = useMotocraft();

  const matchedWo =
    workOrders.find((w) => w.invoice?.invoiceNumber === invParam) ??
    workOrders.find((w) => w.invoice) ??
    workOrders[0];

  const inv = matchedWo?.invoice;

  if (!inv) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-display text-xl font-bold">Invoice Belum Diterbitkan</h1>
        <p className="text-xs text-muted max-w-md">
          Invoice resmi diterbitkan setelah Work Order lulus inspeksi Quality Assurance 2-Lapis oleh Kepala Mekanik.
        </p>
        <Link href="/portal" className="mc-btn-primary text-xs">
          Kembali ke Portal Pelanggan
        </Link>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian py-6 px-4">
      <div className="no-print max-w-[820px] mx-auto mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/portal?tab=passport" className="mc-btn-secondary text-xs">
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Digital Service Passport
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted font-mono">{inv.invoiceNumber}.pdf (A4)</span>
          <button
            type="button"
            onClick={() => window.print()}
            className="mc-btn-primary text-xs"
          >
            <Printer className="w-4 h-4" /> Cetak / Simpan PDF (A4)
          </button>
        </div>
      </div>

      {/* A4 Official Document Sheet (PRD 6.9 & Appendix A) */}
      <article className="print-sheet max-w-[820px] mx-auto bg-[#FAF8F4] text-[#14171C] rounded-lg shadow-2xl p-6 sm:p-10 space-y-6 border border-[#D8D3C9]">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b-2 border-[#14171C]">
          <div>
            <BrandLogo size={32} variant="mono" />
            <div className="text-[11px] text-[#525760] mt-2">
              MOTOCRAFT Premium Motorcycle Workshop Ecosystem • Jakarta Selatan
            </div>
          </div>
          <div className="text-left sm:text-right">
            <h1 className="font-display text-xl font-bold tracking-wider uppercase">
              Invoice &amp; Laporan Servis
            </h1>
            <div className="font-mono text-xs text-[#41464D] mt-1">
              No: <strong>{inv.invoiceNumber}</strong> • {inv.issuedDate}
            </div>
            <div className="font-mono text-[11px] text-[#1E7E74] font-bold">
              Ref WO: {inv.workOrderNumber} • Metode: {inv.paymentMethod || "Menunggu Pembayaran"}
            </div>
          </div>
        </header>

        {/* Customer & Vehicle Identity */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#D8D3C9] text-xs">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6C7078]">
              Pelanggan
            </div>
            <div className="font-bold text-sm mt-0.5">{inv.customerName}</div>
            <div className="text-[#525760]">Akun Pelanggan Terverifikasi MOTOCRAFT</div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6C7078]">
              Kendaraan &amp; Penanggung Jawab Teknis
            </div>
            <div className="font-bold text-sm mt-0.5">
              {inv.bikeLabel} • <span className="font-mono">{inv.plateNumber}</span>
            </div>
            <div className="text-[#525760]">
              Odometer: <span className="font-mono">{formatNumber(inv.odometerKm)} KM</span> •
              Mekanik: {inv.mechanicName} • QA: {inv.qaReviewerName} (LULUS)
            </div>
          </div>
        </section>

        {/* Itemized Table with repeating thead on multi-page print */}
        <section>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-[#EAE6DD] border-y border-[#BDB8AD]">
                <th scope="col" className="py-2.5 px-3 font-bold">
                  Deskripsi Jasa / Sparepart (SKU)
                </th>
                <th scope="col" className="py-2.5 px-2 text-center font-bold">
                  Tipe
                </th>
                <th scope="col" className="py-2.5 px-2 text-center font-bold">
                  Qty
                </th>
                <th scope="col" className="py-2.5 px-3 text-right font-bold">
                  Harga Satuan
                </th>
                <th scope="col" className="py-2.5 px-3 text-right font-bold">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {inv.lines.map((line) => (
                <tr key={line.id} className="border-b border-[#E5E1D8]">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold">{line.description}</div>
                    {line.sku ? (
                      <div className="font-mono text-[10.5px] text-[#6C7078]">{line.sku}</div>
                    ) : null}
                  </td>
                  <td className="py-2.5 px-2 text-center">{line.type}</td>
                  <td className="py-2.5 px-2 text-center font-mono">{line.qty}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {formatIdr(line.unitPrice)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                    {formatIdr(line.qty * line.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals + Non-overlapping Official PAID/LUNAS Stamp (PRD 6.9) */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-6">
            <div>
              {inv.paymentStatus === "Paid" ? (
                <div className="inline-block -rotate-6 border-[3px] border-[#1E7E74] text-[#1E7E74] rounded-md px-5 py-2 bg-[#1E7E74]/10">
                  <div className="font-display font-extrabold text-xl tracking-[0.14em]">
                    LUNAS / PAID
                  </div>
                  <div className="font-mono text-[10px] font-bold text-center">
                    TERVERIFIKASI • {inv.paidAt || inv.issuedDate}
                  </div>
                </div>
              ) : (
                <div className="inline-block border-2 border-[#B57C25] text-[#8C5C12] rounded-md px-4 py-1.5 text-xs font-bold">
                  MENUNGGU PEMBAYARAN ({inv.paymentStatus.toUpperCase()})
                </div>
              )}
            </div>

            <div className="w-full sm:w-72 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatIdr(inv.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#1E7E74]">
                <span>Diskon Member</span>
                <span className="font-mono">-{formatIdr(inv.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>PPN 11%</span>
                <span className="font-mono">{formatIdr(inv.tax)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-[#14171C] text-base font-extrabold">
                <span>TOTAL {inv.paymentStatus === "Paid" ? "LUNAS" : "TAGIHAN"}</span>
                <span className="font-mono tabular-nums">{formatIdr(inv.total)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Repair Photo Documentation + QA Summary */}
        <section className="pt-4 border-t border-[#D8D3C9] space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#525760]">
            <span>Dokumentasi Foto Perbaikan &amp; Ringkasan QA</span>
            <span className="inline-flex items-center gap-1 text-[#1E7E74]">
              <ShieldCheck className="w-3.5 h-3.5" /> QA Disetujui: {inv.qaReviewerName}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {inv.repairPhotos.map((ph) => (
              <figure key={ph.label} className="border border-[#D8D3C9] rounded overflow-hidden bg-white">
                <img src={ph.url} alt={ph.label} className="h-28 w-full object-cover" />
                <figcaption className="px-2 py-1 text-[10px] text-[#41464D]">
                  <strong>{ph.label}</strong> • {ph.timestamp}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Verification QR + Warranty Terms + Appendix A Message */}
        <footer className="pt-4 border-t border-[#D8D3C9] flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-1.5 border border-[#BDB8AD] rounded bg-white shrink-0">
            <QrCodeSvg value={`${inv.invoiceNumber}-${inv.paymentStatus}`} size={76} />
          </div>
          <div className="text-[11px] text-[#41464D] space-y-1.5 leading-relaxed">
            <div className="font-bold text-[#14171C]">
              Garansi Pengerjaan 3×24 Jam ({inv.warrantyUntil || "Aktif sejak serah terima kendaraan"}) • Scan QR untuk Verifikasi Keaslian Dokumen
            </div>
            {inv.paymentStatus === "Paid" ? (
              <p className="italic text-[#292C30]">&ldquo;{APPENDIX_A_COMPLETION_MESSAGE}&rdquo;</p>
            ) : null}
          </div>
        </footer>
      </article>
    </div>
  );
}
