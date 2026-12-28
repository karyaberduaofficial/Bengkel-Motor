"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  PackageCheck,
  Receipt,
} from "lucide-react";
import { RoleGuard } from "@/components/RoleGuard";
import { StaffShell, type StaffNavItem } from "@/components/StaffShell";
import { useMotocraft } from "@/lib/store";
import { formatIdr } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

type CashierTab = "checkout" | "invoices" | "reservations" | "reports";

const PAY_METHODS: PaymentMethod[] = [
  "QRIS Dinamis",
  "Virtual Account",
  "Transfer Bank",
  "Kartu Debit/Kredit",
  "Tunai (Kasir)",
];

function CashierDashboardInner() {
  const { workOrders, reservations, processPaymentAndHandover } = useMotocraft();
  const [activeTab, setActiveTab] = useState<CashierTab>("checkout");
  const [selectedPayMethod, setSelectedPayMethod] = useState<PaymentMethod>("QRIS Dinamis");

  const unpaidReadyWos = workOrders.filter(
    (w) => w.qa.status === "Approved" && w.invoice && w.invoice.paymentStatus !== "Paid"
  );
  const paidWos = workOrders.filter((w) => w.invoice?.paymentStatus === "Paid");
  const totalPaidAmount = paidWos.reduce((s, w) => s + (w.invoice?.total ?? 0), 0);
  const totalUnpaidAmount = unpaidReadyWos.reduce((s, w) => s + (w.invoice?.total ?? 0), 0);

  const navItems: StaffNavItem[] = [
    { id: "checkout", label: "Verifikasi Pembayaran", icon: <CreditCard className="w-4 h-4" />, badge: unpaidReadyWos.length },
    { id: "invoices", label: "Tagihan & Invoice LUNAS", icon: <FileText className="w-4 h-4" />, badge: paidWos.length },
    { id: "reservations", label: "Reservasi Sparepart QR", icon: <PackageCheck className="w-4 h-4" />, badge: reservations.length },
    { id: "reports", label: "Laporan Transaksi Kasir", icon: <Receipt className="w-4 h-4" /> },
  ];

  return (
    <StaffShell
      roleHeading="Dashboard Kasir & Transaksi POS"
      roleSubtitle="Verifikasi Pembayaran • Penerbitan Invoice LUNAS • Rekonsiliasi Part • Laporan Transaksi"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as CashierTab)}
    >
      {/* RBAC Scope Notice */}
      <div className="mc-panel-subtle p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 text-muted">
          <Lock className="w-4 h-4 text-bronze shrink-0" />
          <span>
            <strong className="text-ivory">Cakupan Kasir (RBAC):</strong> Kasir hanya memproses
            pembayaran Work Order yang telah <strong className="text-ivory">Lulus QA Kepala Mekanik</strong>.
            Perubahan hasil pemeriksaan teknis dan hak akses pengguna tidak diizinkan pada peran ini.
          </span>
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="mc-panel p-4">
          <div className="text-[11px] font-bold uppercase text-muted">Siap Bayar (QA Lulus)</div>
          <div className="font-mono text-2xl font-bold text-[color:var(--mc-amber-text)] mt-1 tabular-nums">
            {unpaidReadyWos.length} Tagihan
          </div>
          <div className="font-mono text-xs text-muted mt-0.5">{formatIdr(totalUnpaidAmount)}</div>
        </div>
        <div className="mc-panel p-4">
          <div className="text-[11px] font-bold uppercase text-muted">Transaksi Terverifikasi LUNAS</div>
          <div className="font-mono text-2xl font-bold text-[color:var(--mc-teal-text)] mt-1 tabular-nums">
            {formatIdr(totalPaidAmount)}
          </div>
          <div className="text-xs text-muted mt-0.5">{paidWos.length} invoice selesai</div>
        </div>
        <div className="mc-panel p-4">
          <div className="text-[11px] font-bold uppercase text-muted">Reservasi Part Aktif</div>
          <div className="font-mono text-2xl font-bold text-bronze mt-1 tabular-nums">
            {reservations.length} Kode
          </div>
          <div className="text-xs text-muted mt-0.5">Siap rekonsiliasi serah terima</div>
        </div>
      </div>

      {/* TAB 1: PAYMENT CHECKOUT QUEUE */}
      {activeTab === "checkout" ? (
        <div className="space-y-4">
          {unpaidReadyWos.length === 0 ? (
            <div className="mc-panel p-10 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[color:var(--mc-teal-text)] mx-auto" />
              <h2 className="font-display text-lg font-bold text-ivory">
                Seluruh Tagihan Lulus QA Telah Diselesaikan
              </h2>
              <p className="text-xs text-muted">
                Tagihan baru akan muncul otomatis segera setelah Kepala Mekanik menyetujui inspeksi QA.
              </p>
            </div>
          ) : (
            unpaidReadyWos.map((wo) => (
              <article key={wo.id} className="mc-panel p-6 border-bronze/45 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mc-eyebrow">
                      {wo.invoice?.invoiceNumber} • {wo.workOrderNumber}
                    </div>
                    <h2 className="font-display text-xl font-bold text-ivory mt-0.5">
                      {wo.customerName} — {wo.bikeLabel} ({wo.plateNumber})
                    </h2>
                    <div className="text-xs text-muted mt-0.5">
                      QA Lulus oleh <strong className="text-[color:var(--mc-teal-text)]">{wo.qa.reviewerName}</strong> ({wo.qa.reviewedAt})
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] text-muted uppercase font-bold">Total Tagihan</div>
                    <div className="font-mono text-2xl font-bold text-ivory tabular-nums">
                      {wo.invoice ? formatIdr(wo.invoice.total) : "-"}
                    </div>
                  </div>
                </div>

                {/* Line Items */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                        <th className="py-2 px-2">Item Jasa / Sparepart</th>
                        <th className="py-2 px-2">Tipe</th>
                        <th className="py-2 px-2 text-right">Qty</th>
                        <th className="py-2 px-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {wo.invoice?.lines.map((line) => (
                        <tr key={line.id} className="border-b border-[color:var(--mc-line)]/50">
                          <td className="py-2.5 px-2 font-semibold text-ivory">{line.description}</td>
                          <td className="py-2.5 px-2 text-muted">{line.type}</td>
                          <td className="py-2.5 px-2 text-right font-mono">{line.qty}</td>
                          <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums">
                            {formatIdr(line.qty * line.unitPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Payment Method Selector + Confirm */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[color:var(--mc-line)]">
                  <div className="flex flex-wrap gap-1.5">
                    {PAY_METHODS.map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setSelectedPayMethod(pm)}
                        className={`h-9 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                          selectedPayMethod === pm
                            ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze"
                            : "bg-obsidian text-muted border-[color:var(--mc-slate)] hover:text-ivory"
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => processPaymentAndHandover(wo.id, selectedPayMethod)}
                    className="mc-btn-primary h-10 px-5 text-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Verifikasi Pembayaran &amp; Terbitkan Invoice LUNAS
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      ) : null}

      {/* TAB 2: ISSUED & PAID INVOICES */}
      {activeTab === "invoices" ? (
        <section className="mc-panel p-5 space-y-3">
          <div className="mc-eyebrow">Riwayat Invoice LUNAS &amp; Cetak A4 PDF</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                  <th className="py-2.5 px-2">No. Invoice</th>
                  <th className="py-2.5 px-2">Pelanggan &amp; Motor</th>
                  <th className="py-2.5 px-2">Metode</th>
                  <th className="py-2.5 px-2 text-right">Total</th>
                  <th className="py-2.5 px-2 text-right">Dokumen</th>
                </tr>
              </thead>
              <tbody>
                {paidWos.map((w) =>
                  w.invoice ? (
                    <tr key={w.id} className="border-b border-[color:var(--mc-line)]/50">
                      <td className="py-3 px-2 font-mono font-bold text-ivory">
                        {w.invoice.invoiceNumber}
                      </td>
                      <td className="py-3 px-2">
                        <strong className="text-ivory">{w.invoice.customerName}</strong>
                        <div className="text-[11px] text-muted">{w.invoice.bikeLabel}</div>
                      </td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 rounded bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)] font-semibold">
                          {w.invoice.paymentMethod} • LUNAS
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold tabular-nums">
                        {formatIdr(w.invoice.total)}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <Link
                          href={`/invoice/${w.invoice.invoiceNumber}`}
                          className="mc-btn-secondary h-8 px-3 text-[11px]"
                        >
                          <FileText className="w-3.5 h-3.5" /> Buka PDF A4
                        </Link>
                      </td>
                    </tr>
                  ) : null
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* TAB 3: PART RESERVATIONS */}
      {activeTab === "reservations" ? (
        <section className="mc-panel p-5 space-y-3">
          <div className="mc-eyebrow">Rekonsiliasi Reservasi Sparepart Pelanggan</div>
          <div className="space-y-2.5">
            {reservations.map((r) => (
              <div
                key={r.id}
                className="mc-panel-subtle p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-ivory">
                    {r.code} • {r.sku}
                  </div>
                  <div className="font-semibold text-ivory mt-0.5">{r.productName}</div>
                  <div className="text-[11px] text-muted">
                    Qty: {r.qty} × {formatIdr(r.unitPrice)} • Dibuat: {r.createdAt}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)]">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* TAB 4: CASHIER TRANSACTION REPORT */}
      {activeTab === "reports" ? (
        <section className="mc-panel p-6 space-y-4">
          <div className="mc-eyebrow">Ringkasan Settlement Kasir Harian</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {PAY_METHODS.map((pm) => {
              const matched = paidWos.filter((w) => w.invoice?.paymentMethod === pm);
              const total = matched.reduce((s, w) => s + (w.invoice?.total ?? 0), 0);
              return (
                <div key={pm} className="mc-panel-subtle p-4 space-y-1">
                  <div className="text-muted font-semibold">{pm}</div>
                  <div className="font-mono text-lg font-bold text-ivory tabular-nums">
                    {formatIdr(total)}
                  </div>
                  <div className="text-[11px] text-muted">{matched.length} transaksi lunas</div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </StaffShell>
  );
}

export default function CashierPage() {
  return (
    <RoleGuard allowedRoles={["cashier", "owner"]} resourceName="Dashboard Kasir & POS">
      <CashierDashboardInner />
    </RoleGuard>
  );
}
