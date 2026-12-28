"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Download,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShieldCheck,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { LiveChatPanel } from "@/components/LiveChatPanel";
import { RoleGuard } from "@/components/RoleGuard";
import { StaffShell, type StaffNavItem } from "@/components/StaffShell";
import { useMotocraft } from "@/lib/store";
import { getRoleLabel, hasPermission, RBAC_MATRIX_ROWS } from "@/lib/rbac";
import { calcEstimateTotals, formatIdr, formatNumber } from "@/lib/format";
import { VEHICLE_MODELS } from "@/data/vehicle-models";
import type { RoleCode } from "@/lib/types";

type OwnerTab = "executive" | "revenue" | "team" | "catalog_stats" | "rbac_audit" | "chat";

const MONTHLY_REVENUE_SERIES = [
  { mo: "Jul", jasa: 72, part: 98 },
  { mo: "Agu", jasa: 78, part: 112 },
  { mo: "Sep", jasa: 85, part: 121 },
  { mo: "Okt", jasa: 83, part: 128 },
  { mo: "Nov", jasa: 96, part: 142 },
  { mo: "Des", jasa: 112, part: 164 },
];

const ALL_ROLES: RoleCode[] = ["customer", "admin", "mechanic", "head_mechanic", "cashier", "owner"];

function OwnerDashboardInner() {
  const {
    accounts,
    bookings,
    workOrders,
    products,
    auditLogs,
    staffNotifications,
    pushToast,
  } = useMotocraft();

  const [activeTab, setActiveTab] = useState<OwnerTab>("executive");

  const paidRevenue = workOrders
    .filter((w) => w.invoice?.paymentStatus === "Paid")
    .reduce((sum, w) => sum + (w.invoice?.total ?? 0), 0);

  const pipelineRevenue = workOrders.reduce(
    (sum, w) =>
      sum +
      (w.invoice?.total ??
        calcEstimateTotals(w.estimate.items, w.estimate.discountPercentLabor).total),
    0
  );

  const mechanics = accounts.filter((a) => a.role === "mechanic");

  const catalogBreakdown = useMemo(() => {
    return {
      oem: products.filter((p) => p.type === "Genuine OEM").length,
      aftermarket: products.filter((p) => p.type === "Aftermarket").length,
      modifikasi: products.filter((p) => p.type === "Modifikasi").length,
      inventoryValuation: products.reduce((sum, p) => sum + p.price * p.physicalStock, 0),
    };
  }, [products]);

  const exportCsv = () => {
    const headers = ["WorkOrder", "Customer", "Motor", "Mekanik", "QA", "StatusBayar", "TotalIDR"];
    const rows = workOrders.map((w) => [
      w.workOrderNumber,
      w.customerName,
      w.bikeLabel,
      w.assignedMechanicName ?? "-",
      w.qa.status,
      w.invoice?.paymentStatus ?? "Draft",
      String(
        w.invoice?.total ??
          calcEstimateTotals(w.estimate.items, w.estimate.discountPercentLabor).total
      ),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jati-motor-atelier-owner-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast("success", "Laporan Eksekutif CSV diunduh", "Data tervalidasi kewenangan Owner.");
  };

  const unreadNotifs = staffNotifications.filter((n) => !n.read).length;

  const navItems: StaffNavItem[] = [
    { id: "executive", label: "Ringkasan Eksekutif", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "revenue", label: "Pendapatan & Transaksi", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "team", label: "Kinerja Mekanik & Tim", icon: <Users className="w-4 h-4" /> },
    { id: "catalog_stats", label: "Performa Katalog & Motor", icon: <Package className="w-4 h-4" /> },
    { id: "rbac_audit", label: "Matriks RBAC & Audit Logs", icon: <ShieldCheck className="w-4 h-4" />, badge: auditLogs.length },
    { id: "chat", label: "Pantau Live Chat", icon: <MessageSquare className="w-4 h-4" />, badge: unreadNotifs || undefined },
  ];

  return (
    <StaffShell
      roleHeading="Dashboard Manajemen Eksekutif (Owner)"
      roleSubtitle="Ringkasan Operasional • Pendapatan & Margin • Kinerja Tim • Analitik Bisnis • RBAC"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as OwnerTab)}
      onOpenChatFromNotification={() => setActiveTab("chat")}
      headerActions={
        <button type="button" onClick={exportCsv} className="mc-btn-primary h-9 px-3 text-xs">
          <Download className="w-3.5 h-3.5" /> Ekspor CSV
        </button>
      }
    >
      {/* TAB 1: EXECUTIVE SUMMARY */}
      {activeTab === "executive" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Nilai Pipeline WO Aktif</div>
              <div className="font-mono text-xl font-bold text-ivory mt-1 tabular-nums">
                {formatIdr(pipelineRevenue)}
              </div>
              <div className="text-[11px] text-[color:var(--mc-teal-text)] mt-0.5">
                Lunas tercatat: {formatIdr(paidRevenue)}
              </div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">QA First-Pass Rate</div>
              <div className="font-mono text-2xl font-bold text-[color:var(--mc-teal-text)] mt-1">
                96,4%
              </div>
              <div className="text-[11px] text-muted mt-0.5">Standar QA 2-Lapis aktif</div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Valuasi Stok Katalog</div>
              <div className="font-mono text-lg font-bold text-bronze mt-1 tabular-nums">
                {formatIdr(catalogBreakdown.inventoryValuation)}
              </div>
              <div className="text-[11px] text-muted mt-0.5">{products.length} SKU terverifikasi</div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Booking &amp; Model Motor</div>
              <div className="font-mono text-2xl font-bold text-ivory mt-1">
                {bookings.length} / {VEHICLE_MODELS.length}
              </div>
              <div className="text-[11px] text-muted mt-0.5">Booking aktif / Model terdaftar</div>
            </div>
          </div>

          {/* Governance Oversight Shortcuts */}
          <section className="mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Pemantauan Lintas Divisi (Kewenangan Owner)</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <Link href="/admin" className="mc-panel-subtle p-4 hover:border-bronze transition-colors">
                <div className="font-bold text-ivory">Divisi Admin Operasional →</div>
                <div className="text-muted mt-1">Pantau booking, intake custody, katalog &amp; CMS.</div>
              </Link>
              <Link href="/kepala-mekanik" className="mc-panel-subtle p-4 hover:border-bronze transition-colors">
                <div className="font-bold text-ivory">Divisi Kepala Mekanik &amp; QA →</div>
                <div className="text-muted mt-1">Pantau beban kerja mekanik, QA 2-lapis &amp; garansi.</div>
              </Link>
              <Link href="/kasir" className="mc-panel-subtle p-4 hover:border-bronze transition-colors">
                <div className="font-bold text-ivory">Divisi Kasir &amp; Transaksi →</div>
                <div className="text-muted mt-1">Pantau invoice LUNAS &amp; rekonsiliasi pembayaran.</div>
              </Link>
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 2: REVENUE & TRANSACTIONS */}
      {activeTab === "revenue" ? (
        <div className="space-y-6">
          <section className="mc-panel p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="mc-eyebrow">Tren Pendapatan 6 Bulan (Juta IDR)</div>
                <h2 className="font-display text-lg font-bold text-ivory mt-0.5">
                  Perbandingan Jasa Bengkel vs Penjualan Spare Part
                </h2>
              </div>
              <BarChart3 className="w-5 h-5 text-bronze" />
            </div>

            <div className="grid grid-cols-6 gap-3 items-end h-56 pt-4">
              {MONTHLY_REVENUE_SERIES.map((d) => (
                <div key={d.mo} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1.5 flex-1">
                    <div
                      title={`Jasa ${d.mo}: Rp ${d.jasa} Jt`}
                      className="w-5 rounded-t bg-bronze transition-all"
                      style={{ height: `${Math.round((d.jasa / 170) * 100)}%` }}
                    />
                    <div
                      title={`Sparepart ${d.mo}: Rp ${d.part} Jt`}
                      className="w-5 rounded-t bg-[color:var(--mc-teal)] transition-all"
                      style={{ height: `${Math.round((d.part / 170) * 100)}%` }}
                    />
                  </div>
                  <div className="text-xs font-mono font-bold text-ivory">{d.mo}</div>
                  <div className="text-[10.5px] font-mono text-muted">{d.jasa + d.part}Jt</div>
                </div>
              ))}
            </div>
            <div className="flex gap-5 text-xs text-muted pt-2 border-t border-[color:var(--mc-line)]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-bronze" /> Jasa Bengkel
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[color:var(--mc-teal)]" /> Penjualan Spare Part
              </span>
            </div>
          </section>

          <section className="mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Daftar Transaksi &amp; Estimasi Work Order</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                    <th className="py-2 px-2">WO / Invoice</th>
                    <th className="py-2 px-2">Pelanggan &amp; Kendaraan</th>
                    <th className="py-2 px-2">QA</th>
                    <th className="py-2 px-2">Pembayaran</th>
                    <th className="py-2 px-2 text-right">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {workOrders.map((w) => {
                    const amount =
                      w.invoice?.total ??
                      calcEstimateTotals(w.estimate.items, w.estimate.discountPercentLabor).total;
                    return (
                      <tr key={w.id} className="border-b border-[color:var(--mc-line)]/50">
                        <td className="py-2.5 px-2 font-mono font-bold text-ivory">
                          {w.invoice?.invoiceNumber ?? w.workOrderNumber}
                        </td>
                        <td className="py-2.5 px-2">
                          <strong className="text-ivory">{w.customerName}</strong>
                          <div className="text-[11px] text-muted">{w.bikeLabel}</div>
                        </td>
                        <td className="py-2.5 px-2 text-muted">{w.qa.status}</td>
                        <td className="py-2.5 px-2">
                          <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-bronze/15 text-bronze">
                            {w.invoice?.paymentStatus ?? "Estimasi"}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums">
                          {formatIdr(amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 3: TEAM PERFORMANCE */}
      {activeTab === "team" ? (
        <section className="mc-panel p-5 space-y-4">
          <div className="mc-eyebrow">Kinerja Mekanik &amp; Produktivitas Karyawan</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mechanics.map((m) => (
              <div key={m.id} className="mc-panel-subtle p-4 space-y-3 text-xs">
                <div className="flex items-center gap-3">
                  {m.avatarUrl ? (
                    <img
                      src={m.avatarUrl}
                      alt={m.fullName}
                      className="w-12 h-12 rounded-lg object-cover object-top border border-bronze/40"
                    />
                  ) : null}
                  <div>
                    <div className="font-bold text-ivory">{m.fullName}</div>
                    <div className="text-[11px] text-bronze">{m.assignedBay}</div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted">Poin Mekanik:</span>
                    <strong className="font-mono text-[color:var(--mc-teal-text)]">
                      {formatNumber(m.mechanicPoints ?? 0)} pts
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Utilisasi Shift:</span>
                    <strong className="font-mono text-ivory">
                      {m.estimatedHoursBooked}/{m.maxShiftHours} jam
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* TAB 4: CATALOG & CUSTOMER STATS */}
      {activeTab === "catalog_stats" ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="mc-panel p-5 space-y-1">
            <div className="mc-eyebrow">Genuine OEM</div>
            <div className="font-mono text-3xl font-bold text-ivory">{catalogBreakdown.oem} SKU</div>
            <div className="text-xs text-muted">10 produk OEM pada setiap dari 12 kategori.</div>
          </div>
          <div className="mc-panel p-5 space-y-1">
            <div className="mc-eyebrow">Aftermarket Resmi</div>
            <div className="font-mono text-3xl font-bold text-bronze">
              {catalogBreakdown.aftermarket} SKU
            </div>
            <div className="text-xs text-muted">10 produk aftermarket terverifikasi per kategori.</div>
          </div>
          <div className="mc-panel p-5 space-y-1">
            <div className="mc-eyebrow">Modifikasi Spesifik Pabrikan</div>
            <div className="font-mono text-3xl font-bold text-[color:var(--mc-teal-text)]">
              {catalogBreakdown.modifikasi} SKU
            </div>
            <div className="text-xs text-muted">Khusus Ducati, BMW Motorrad, Kawasaki &amp; Aprilia.</div>
          </div>
        </div>
      ) : null}

      {/* TAB 5: RBAC MATRIX & IMMUTABLE AUDIT LOGS */}
      {activeTab === "rbac_audit" ? (
        <div className="space-y-6">
          <section className="mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Matriks Kontrol Akses RBAC (6 Role Bengkel)</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                    <th className="py-2.5 px-2">Kewenangan / Modul</th>
                    {ALL_ROLES.map((r) => (
                      <th key={r} className="py-2.5 px-2 text-center">
                        {getRoleLabel(r)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RBAC_MATRIX_ROWS.map((row) => (
                    <tr key={row.label} className="border-b border-[color:var(--mc-line)]/50">
                      <td className="py-2.5 px-2 font-medium text-ivory">{row.label}</td>
                      {ALL_ROLES.map((r) => {
                        const allowed = hasPermission(r, row.permission);
                        return (
                          <td key={r} className="py-2.5 px-2 text-center">
                            {allowed ? (
                              <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] mx-auto" />
                            ) : (
                              <XCircle className="w-4 h-4 text-muted/45 mx-auto" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Immutable Audit Logs ({auditLogs.length} Catatan)</div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {auditLogs.map((a) => (
                <div
                  key={a.id}
                  className="mc-panel-subtle p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-bronze">{a.action}</span>
                    <span className="text-muted"> • {a.targetCode} — </span>
                    <span className="text-ivory">{a.detail}</span>
                  </div>
                  <div className="text-[11px] font-mono text-muted">
                    {a.actorName} ({a.actorRole}) • {a.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 6: LIVE CHAT OVERSIGHT */}
      {activeTab === "chat" ? <LiveChatPanel mode="staff" /> : null}
    </StaffShell>
  );
}

export default function OwnerPage() {
  return (
    <RoleGuard allowedRoles={["owner"]} resourceName="Dashboard Eksekutif Owner">
      <OwnerDashboardInner />
    </RoleGuard>
  );
}
