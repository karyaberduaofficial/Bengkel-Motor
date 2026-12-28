"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Lock,
  MessageSquare,
  Moon,
  Package,
  Pause,
  Play,
  QrCode,
  Send,
  ShieldCheck,
  Sun,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { useMotocraft } from "@/lib/store";
import { getRoleLabel, hasPermission, RBAC_MATRIX_ROWS } from "@/lib/rbac";
import { SOP_TORQUE_REFERENCE } from "@/data/motocraft-data";
import { calcEstimateTotals, formatIdr, getAvailableStock } from "@/lib/format";
import type { PaymentMethod, RoleCode } from "@/lib/types";

type MgmtTab = "admin" | "head_mechanic" | "mechanic" | "inventory_pos" | "owner" | "inbox";

const REVENUE_DATA = [
  { mo: "Jul", jasa: 68, part: 92 },
  { mo: "Agu", jasa: 74, part: 105 },
  { mo: "Sep", jasa: 82, part: 114 },
  { mo: "Okt", jasa: 79, part: 122 },
  { mo: "Nov", jasa: 94, part: 136 },
  { mo: "Des", jasa: 108, part: 154 },
];

const ALL_STAFF_ROLES: RoleCode[] = ["admin", "mechanic", "head_mechanic", "cashier", "owner"];

export default function ManagementPortalPage() {
  const {
    currentUser,
    accounts,
    signInAs,
    theme,
    toggleTheme,
    bookings,
    workOrders,
    products,
    stockLedger,
    warrantyClaims,
    auditLogs,
    chatMessages,
    verifyBooking,
    checkInVehicleAndCreateWO,
    assignMechanic,
    toggleSopStep,
    toggleWorkTimer,
    submitWorkOrderToQa,
    reviewQa,
    processPaymentAndHandover,
    advanceWarrantyClaim,
    adjustStock,
    sendStaffReply,
    pushToast,
  } = useMotocraft();

  const [activeTab, setActiveTab] = useState<MgmtTab>("admin");
  const [intakeBookingId, setIntakeBookingId] = useState<string>(bookings[0]?.id || "");
  const [intakeOdo, setIntakeOdo] = useState(8342);
  const [intakeFuel, setIntakeFuel] = useState("3 / 4 (75%)");
  const [intakeScratches, setIntakeScratches] = useState(
    "Baret halus 1,5 cm pada bar-end kanan. Tidak ada retak fairing."
  );
  const [intakeAcc, setIntakeAcc] = useState("1 Keyless + STNK + Phone Mount QuadLock");
  const [reworkNote, setReworkNote] = useState("");
  const [selectedPayMethod, setSelectedPayMethod] = useState<PaymentMethod>("QRIS Dinamis");
  const [staffChatInput, setStaffChatInput] = useState("");

  const effectiveRole: RoleCode = currentUser?.role ?? "customer";
  const isStaff = hasPermission(effectiveRole, "mgmt.portal");

  const mechanics = accounts.filter((a) => a.role === "mechanic");
  const activeWoForQa =
    workOrders.find((w) => w.qa.status === "Submitted" || w.qa.status === "Pending") ??
    workOrders[0];
  const assignedWosForMechanic =
    effectiveRole === "mechanic" && currentUser
      ? workOrders.filter((w) => w.assignedMechanicId === currentUser.id)
      : workOrders;
  const activeMechanicWo = assignedWosForMechanic[0] ?? workOrders[0];
  const readyForPaymentWo =
    workOrders.find((w) => w.qa.status === "Approved" && w.invoice?.paymentStatus !== "Paid") ??
    workOrders.find((w) => w.invoice);

  const exportCsvReport = () => {
    const headers = ["WorkOrder", "Customer", "Motor", "Stage", "QA", "Total"];
    const rows = workOrders.map((w) => [
      w.workOrderNumber,
      w.customerName,
      w.bikeLabel,
      `${w.stageIndex}/10`,
      w.qa.status,
      String(w.invoice?.total ?? calcEstimateTotals(w.estimate.items, w.estimate.discountPercentLabor).total),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "motocraft-executive-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast("success", "Laporan CSV diunduh", "Data operasional & finansial tervalidasi RBAC.");
  };

  const TABS: { id: MgmtTab; label: string; icon: React.ReactNode }[] = [
    { id: "admin", label: "Admin: Kalender & Intake", icon: <Calendar className="w-4 h-4" /> },
    { id: "head_mechanic", label: "K. Mekanik: Assign & QA", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "mechanic", label: "Mekanik: Workbench & SOP", icon: <Wrench className="w-4 h-4" /> },
    { id: "inventory_pos", label: "Stok Ledger & Kasir POS", icon: <CreditCard className="w-4 h-4" /> },
    { id: "owner", label: "Owner: Analitik & RBAC", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "inbox", label: "Live Chat Inbox Staf", icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex bg-obsidian text-ivory">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-slate/60 bg-surface flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="space-y-4">
          <div className="pb-3 border-b border-slate/60 space-y-2">
            <Link href="/">
              <BrandLogo size={26} />
            </Link>
            <span className="inline-block px-2 py-0.5 rounded text-[9.5px] font-bold bg-bronze/15 border border-bronze/40 text-bronze uppercase">
              Manajemen • {getRoleLabel(effectiveRole)}
            </span>
          </div>

          <nav aria-label="Navigasi Portal Manajemen" className="space-y-1">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                    active
                      ? "bg-bronze/15 text-ivory font-bold border border-bronze/40"
                      : "text-muted hover:text-ivory hover:bg-graphite/60"
                  }`}
                >
                  <span className={active ? "text-bronze" : ""}>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate/60 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted px-2">
              Ganti Peran Staf (RBAC)
            </div>
            <select
              aria-label="Pilih akun peran staf"
              value={currentUser?.id || ""}
              onChange={(e) => signInAs(e.target.value)}
              className="mc-input text-xs py-1.5"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.fullName} ({getRoleLabel(a.role)})
                </option>
              ))}
            </select>
            <Link href="/portal" className="block px-2 py-1 text-xs text-bronze hover:underline">
              → Kembali ke Portal Pelanggan
            </Link>
          </div>
        </div>

        <div className="pt-3 border-t border-slate/60 text-xs">
          <div className="font-bold">{currentUser?.fullName || "Tamu"}</div>
          <div className="text-[11px] text-muted">{getRoleLabel(effectiveRole)} • RBAC Aktif</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 min-h-16 px-4 sm:px-7 py-2.5 border-b border-slate/60 bg-surface/95 backdrop-blur flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-base sm:text-lg">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <div className="text-[11px] text-muted">
              Setiap mutasi operasional diverifikasi RBAC dan dicatat otomatis ke Immutable Audit Logs
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Pilih peran aktif"
              value={currentUser?.id || ""}
              onChange={(e) => signInAs(e.target.value)}
              className="lg:hidden mc-input w-auto text-xs py-1.5"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.fullName} ({getRoleLabel(a.role)})
                </option>
              ))}
            </select>
            <button type="button" onClick={toggleTheme} aria-label="Ganti Tema" className="mc-btn-secondary p-2">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link href="/" className="mc-btn-secondary text-xs py-1.5 px-3">
              Website Publik
            </Link>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="lg:hidden flex gap-1.5 overflow-x-auto px-4 py-2 border-b border-slate/60 bg-surface">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                activeTab === t.id ? "bg-bronze text-[color:var(--mc-bronze-fg)]" : "bg-obsidian text-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <main id="main-content" className="p-4 sm:p-7 max-w-7xl w-full mx-auto space-y-6">
          {/* RBAC Permission Gate when logged in as Customer (PRD 2.3 & 8.4) */}
          {!isStaff ? (
            <div className="mc-panel p-8 max-w-xl mx-auto text-center space-y-4 border-crimson/50">
              <div className="w-12 h-12 rounded-xl bg-crimson/15 text-[color:var(--mc-red-text)] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-bold">
                Akses Portal Manajemen Dibatasi (RBAC Deny-by-Default)
              </h2>
              <p className="text-xs text-muted leading-relaxed">
                Akun aktif saat ini adalah <strong>{currentUser?.fullName || "Tamu"}</strong> (Peran:{" "}
                {getRoleLabel(effectiveRole)}). Pilih salah satu akun staf terotorisasi di bawah untuk masuk ke Portal Manajemen Bengkel:
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {accounts
                  .filter((a) => a.role !== "customer")
                  .map((staff) => (
                    <button
                      key={staff.id}
                      type="button"
                      onClick={() => signInAs(staff.id)}
                      className="mc-btn-secondary text-xs"
                    >
                      Masuk sebagai {getRoleLabel(staff.role)} ({staff.displayName})
                    </button>
                  ))}
              </div>
            </div>
          ) : null}

          {/* TAB 1: ADMIN — CALENDAR, BOOKING QUEUE & VEHICLE INTAKE CUSTODY (Screen 10) */}
          {isStaff && activeTab === "admin" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="mc-panel p-3.5">
                    <div className="text-[10px] text-muted font-bold">TOTAL BOOKING</div>
                    <div className="font-mono text-2xl font-bold mt-1">{bookings.length}</div>
                  </div>
                  <div className="mc-panel p-3.5">
                    <div className="text-[10px] text-muted font-bold">WORK ORDER AKTIF</div>
                    <div className="font-mono text-2xl font-bold mt-1">{workOrders.length}</div>
                  </div>
                  <div className="mc-panel p-3.5">
                    <div className="text-[10px] text-muted font-bold">MENUNGGU VERIFIKASI</div>
                    <div className="font-mono text-2xl font-bold text-[color:var(--mc-amber-text)] mt-1">
                      {bookings.filter((b) => b.status === "Pending Verifikasi").length}
                    </div>
                  </div>
                  <div className="mc-panel p-3.5">
                    <div className="text-[10px] text-muted font-bold">SERVICE BAY AKTIF</div>
                    <div className="font-mono text-2xl font-bold text-[color:var(--mc-teal-text)] mt-1">
                      4 Bay
                    </div>
                  </div>
                </div>

                {/* Booking Queue */}
                <section className="mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">Antrean Verifikasi Booking &amp; Jadwal Bay</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate/60 text-[10.5px] uppercase text-muted">
                          <th scope="col" className="py-2 px-2">Booking</th>
                          <th scope="col" className="py-2 px-2">Pelanggan &amp; Motor</th>
                          <th scope="col" className="py-2 px-2">Jadwal</th>
                          <th scope="col" className="py-2 px-2">Status</th>
                          <th scope="col" className="py-2 px-2 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b.id} className="border-b border-slate/30">
                            <td className="py-2.5 px-2 font-mono font-bold">{b.bookingNumber}</td>
                            <td className="py-2.5 px-2">
                              <strong>{b.customerName}</strong>
                              <div className="text-[11px] text-muted">
                                {b.bikeLabel} ({b.plateNumber})
                              </div>
                            </td>
                            <td className="py-2.5 px-2 font-mono text-[11px]">
                              {b.scheduledDate} {b.slotTime}
                            </td>
                            <td className="py-2.5 px-2">
                              <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-bronze/15 text-bronze">
                                {b.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-right space-x-1.5">
                              {b.status === "Pending Verifikasi" ? (
                                <button
                                  type="button"
                                  onClick={() => verifyBooking(b.id)}
                                  className="mc-btn-primary py-1 px-2.5 text-[11px]"
                                >
                                  Konfirmasi
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIntakeBookingId(b.id);
                                    setIntakeOdo(b.odometerAtBooking);
                                  }}
                                  className="mc-btn-secondary py-1 px-2.5 text-[11px]"
                                >
                                  Pilih Intake
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Vehicle Intake & Custody Form (PRD 6.2) */}
              <section className="lg:col-span-5 mc-panel p-5 border-bronze/45 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="mc-eyebrow">Vehicle Intake &amp; Custody Check-In</div>
                    <h2 className="font-display text-base font-bold mt-0.5">
                      Serah Terima Masuk &amp; Penerbitan Work Order
                    </h2>
                  </div>
                  <QrCode className="w-5 h-5 text-bronze" />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    checkInVehicleAndCreateWO(intakeBookingId, {
                      odometerCheckedIn: intakeOdo,
                      fuelLevel: intakeFuel,
                      existingScratches: intakeScratches,
                      accessoriesLeft: intakeAcc,
                    });
                  }}
                  className="space-y-3 text-xs"
                >
                  <div>
                    <label className="block font-semibold mb-1">Pilih Booking QR Terkonfirmasi</label>
                    <select
                      value={intakeBookingId}
                      onChange={(e) => setIntakeBookingId(e.target.value)}
                      className="mc-input text-xs font-mono"
                    >
                      {bookings.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.bookingNumber} — {b.plateNumber} ({b.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">Odometer Check-In (KM)</label>
                      <input
                        type="number"
                        value={intakeOdo}
                        onChange={(e) => setIntakeOdo(Number(e.target.value))}
                        className="mc-input font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Level Bahan Bakar</label>
                      <input
                        value={intakeFuel}
                        onChange={(e) => setIntakeFuel(e.target.value)}
                        className="mc-input font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { lbl: "Sisi Kanan ✓", url: "/images/motocraft/ducati_hero.jpg" },
                      { lbl: "Depan & Fairing ✓", url: "/images/motocraft/ducati_wing.jpg" },
                      { lbl: "Kaki-kaki / Rem ✓", url: "/images/motocraft/part_brembo.jpg" },
                      { lbl: "Belakang / Exhaust ✓", url: "/images/motocraft/part_exhaust.jpg" },
                    ].map((ph) => (
                      <div key={ph.lbl} className="relative h-20 rounded-md overflow-hidden border border-slate/60">
                        <img src={ph.url} alt={ph.lbl} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#101216]/90 text-[9.5px] text-[#E9E5DD]">
                          {ph.lbl}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Catatan Baret / Kondisi Awal</label>
                    <textarea
                      rows={2}
                      value={intakeScratches}
                      onChange={(e) => setIntakeScratches(e.target.value)}
                      className="mc-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Kunci &amp; Barang Ditinggal</label>
                    <input
                      value={intakeAcc}
                      onChange={(e) => setIntakeAcc(e.target.value)}
                      className="mc-input text-xs"
                    />
                  </div>

                  <button type="submit" className="mc-btn-primary w-full py-2.5">
                    Verifikasi QR &amp; Terbitkan Work Order →
                  </button>
                </form>
              </section>
            </div>
          ) : null}

          {/* TAB 2: HEAD MECHANIC — ASSIGNMENT MATRIX & 2-LAYER QA QUEUE (Screen 11) */}
          {isStaff && activeTab === "head_mechanic" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 space-y-5">
                <section className="mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">
                    Matriks Penugasan Mekanik (Berbasis Sertifikasi &amp; Beban Jam Kerja)
                  </div>
                  <p className="text-xs text-muted">
                    Work Order aktif:{" "}
                    <strong className="text-ivory">
                      {activeWoForQa.workOrderNumber} ({activeWoForQa.bikeLabel})
                    </strong>{" "}
                    • Ditugaskan ke:{" "}
                    <strong className="text-bronze">
                      {activeWoForQa.assignedMechanicName || "Belum ditugaskan"}
                    </strong>
                  </p>

                  <div className="space-y-2.5">
                    {mechanics.map((m) => {
                      const hrs = m.estimatedHoursBooked ?? 3;
                      const max = m.maxShiftHours ?? 8;
                      const pct = Math.round((hrs / max) * 100);
                      return (
                        <div
                          key={m.id}
                          className="mc-panel-subtle p-3.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-xs">{m.fullName}</div>
                            <div className="text-[11px] text-muted">
                              {m.certifications?.join(" • ")}
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                              <div className="flex-1 h-1.5 rounded bg-obsidian overflow-hidden">
                                <div
                                  className="h-full"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor:
                                      pct > 80 ? "var(--mc-amber)" : "var(--mc-teal)",
                                  }}
                                />
                              </div>
                              <span className="font-mono text-[10.5px]">
                                {hrs}/{max} jam ({pct}%)
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => assignMechanic(activeWoForQa.id, m.id)}
                            className="mc-btn-secondary py-1.5 px-3 text-xs shrink-0"
                          >
                            <Users className="w-3.5 h-3.5" /> Tugaskan
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Warranty Claim Technical Review */}
                <section className="mc-panel p-5 space-y-3 border-amber/40">
                  <div className="mc-eyebrow">Review Teknis Klaim Garansi 3×24 Jam</div>
                  {warrantyClaims.map((c) => (
                    <div key={c.id} className="mc-panel-subtle p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold">{c.claimNumber} • {c.plateNumber}</span>
                        <span className="px-2 py-0.5 rounded bg-amber/15 text-[color:var(--mc-amber-text)] font-bold text-[10.5px]">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-muted">{c.symptom}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => advanceWarrantyClaim(c.id, "Inspection Scheduled")}
                          className="mc-btn-secondary py-1 px-2.5 text-[11px]"
                        >
                          Jadwalkan Inspeksi
                        </button>
                        <button
                          type="button"
                          onClick={() => advanceWarrantyClaim(c.id, "Approved")}
                          className="mc-btn-primary py-1 px-2.5 text-[11px]"
                        >
                          Setujui Rework Garansi
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
              </div>

              {/* 2-Layer QA Queue (PRD 6.7) */}
              <section className="lg:col-span-6 mc-panel p-5 border-teal/45 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="mc-eyebrow">Quality Assurance 2-Lapis</div>
                    <h2 className="font-display text-lg font-bold mt-0.5">
                      {activeWoForQa.workOrderNumber} • {activeWoForQa.bikeLabel}
                    </h2>
                    <div className="text-xs text-muted">
                      Mekanik Pelaksana: {activeWoForQa.assignedMechanicName || "-"}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded text-xs font-bold bg-amber/15 text-[color:var(--mc-amber-text)]">
                    QA: {activeWoForQa.qa.status}
                  </span>
                </div>

                {/* Layer 1 */}
                <div className="mc-panel-subtle p-4 space-y-2 border-teal/35">
                  <div className="text-xs font-bold text-[color:var(--mc-teal-text)]">
                    LAPIS 1 — VALIDASI KELENGKAPAN OTOMATIS
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                    {activeWoForQa.qa.autoChecks.map((chk) => (
                      <div key={chk.label} className="flex items-center gap-1.5">
                        {chk.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)] shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-[color:var(--mc-amber-text)] shrink-0" />
                        )}
                        <span className={chk.passed ? "text-ivory" : "text-muted"}>{chk.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-[10.5px] text-muted pt-1">
                    *Validasi otomatis memeriksa kelengkapan dokumen, bukan pengganti inspeksi fisik mekanis.
                  </div>
                </div>

                {/* Layer 2 */}
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-bronze">
                    LAPIS 2 — INSPEKSI TEKNIS FISIK KEPALA MEKANIK
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {activeWoForQa.inspectionPhotos.map((ph) => (
                      <img
                        key={ph.label}
                        src={ph.url}
                        alt={ph.label}
                        className="h-24 w-full object-cover rounded border border-slate/60"
                      />
                    ))}
                  </div>
                  <input
                    value={reworkNote}
                    onChange={(e) => setReworkNote(e.target.value)}
                    placeholder="Catatan koreksi / rework (wajib jika menolak QA)..."
                    className="mc-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate/60">
                  <button
                    type="button"
                    onClick={() => reviewQa(activeWoForQa.id, false, reworkNote)}
                    className="mc-btn-danger py-2.5 text-xs"
                  >
                    <XCircle className="w-4 h-4" /> Tolak &amp; Kembalikan (Rework)
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewQa(activeWoForQa.id, true)}
                    className="mc-btn-primary py-2.5 text-xs"
                    style={{ backgroundColor: "var(--mc-teal)", color: "#101216" }}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Setujui QA → Kirim ke Kasir
                  </button>
                </div>
              </section>
            </div>
          ) : null}

          {/* TAB 3: MECHANIC WORKBENCH & DIGITAL SOP (Screen 12) */}
          {isStaff && activeTab === "mechanic" && activeMechanicWo ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-3 mc-panel p-4 space-y-3">
                <div className="mc-eyebrow">Antrean WO Ditugaskan</div>
                <div className="text-[11px] text-muted flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-bronze shrink-0" />
                  <span>Margin &amp; finansial disembunyikan (RBAC)</span>
                </div>
                {assignedWosForMechanic.map((w) => (
                  <div
                    key={w.id}
                    className="mc-panel-subtle p-3 border-bronze/50 space-y-1 text-xs"
                  >
                    <div className="flex justify-between font-mono font-bold">
                      <span>{w.workOrderNumber}</span>
                      <span className="text-bronze">{w.bayName}</span>
                    </div>
                    <div className="font-bold">{w.bikeLabel}</div>
                    <div className="text-[11px] text-muted font-mono">{w.plateNumber}</div>
                    {w.qa.status === "Rejected (Rework)" ? (
                      <div className="text-[10.5px] text-[color:var(--mc-red-text)] pt-1">
                        Rework QA: {w.qa.reworkReason}
                      </div>
                    ) : null}
                  </div>
                ))}
              </section>

              <section className="lg:col-span-5 mc-panel p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate/60">
                  <div>
                    <div className="mc-eyebrow">Work Order Aktif • {activeMechanicWo.workOrderNumber}</div>
                    <h2 className="font-display text-lg font-bold">{activeMechanicWo.bikeLabel}</h2>
                    <p className="text-xs text-muted mt-1">{activeMechanicWo.complaint}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWorkTimer(activeMechanicWo.id)}
                    className="mc-btn-secondary px-3 py-2 text-xs font-mono"
                  >
                    {activeMechanicWo.timerRunning ? (
                      <Pause className="w-3.5 h-3.5 text-bronze" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)]" />
                    )}
                    <span>{activeMechanicWo.elapsedMinutes} mnt</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  {activeMechanicWo.measurements.map((m) => (
                    <div key={m.label} className="mc-panel-subtle p-2.5">
                      <div className="text-[10px] text-muted">{m.label}</div>
                      <div className="font-mono font-bold text-[color:var(--mc-teal-text)] mt-0.5">
                        {m.value}
                      </div>
                      <div className="text-[10px] text-muted">Spec: {m.spec}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="text-xs font-bold mb-2">Checklist Langkah SOP Wajib</div>
                  <div className="space-y-2 text-xs">
                    {[
                      "Lepas & bersihkan piston kaliper Brembo",
                      "Pasang kampas baru & kencangkan baut 45 Nm",
                      "Ganti seal shock 43mm & ukur level oli fork",
                      "Bleeding rem DOT 4 & uji tekanan tuas statis",
                    ].map((step, i) => (
                      <label
                        key={step}
                        className="mc-panel-subtle p-2.5 flex items-center gap-2.5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={activeMechanicWo.sopStepsDone[i] ?? false}
                          onChange={() => toggleSopStep(activeMechanicWo.id, i)}
                          className="accent-[#2D9C91]"
                        />
                        <span>{step}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => submitWorkOrderToQa(activeMechanicWo.id)}
                  className="mc-btn-primary w-full py-2.5 text-xs"
                >
                  <ShieldCheck className="w-4 h-4" /> Selesai &amp; Kirim ke Antrean QA Kepala Mekanik
                </button>
              </section>

              <section className="lg:col-span-4 mc-panel p-5 border-bronze/40 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="mc-eyebrow">Digital SOP &amp; Torsi</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal/15 text-[color:var(--mc-teal-text)]">
                    Cached Offline ✓
                  </span>
                </div>
                <div>
                  <div className="font-mono font-bold text-sm">{activeMechanicWo.sopCode}</div>
                  <div className="text-[11px] text-muted">{activeMechanicWo.sopRevision}</div>
                </div>

                <div
                  className="p-3 rounded-lg border text-xs"
                  style={{
                    backgroundColor: "var(--mc-red-bg)",
                    borderColor: "var(--mc-red)",
                    color: "var(--mc-red-text)",
                  }}
                >
                  <strong>Peringatan Keselamatan:</strong> Gunakan brake cleaner non-residu. Hindari
                  tetesan DOT 4 pada permukaan cat dan serat karbon.
                </div>

                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate/60 text-[10px] uppercase text-muted">
                      <th scope="col" className="py-1.5">Komponen</th>
                      <th scope="col" className="py-1.5 text-right">Torsi</th>
                      <th scope="col" className="py-1.5 text-right">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SOP_TORQUE_REFERENCE.map((t) => (
                      <tr key={t.component} className="border-b border-slate/30">
                        <td className="py-2">{t.component}</td>
                        <td className="py-2 text-right font-mono font-bold text-bronze">
                          {t.torque}
                        </td>
                        <td className="py-2 text-right text-[10.5px] text-muted">{t.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          ) : null}

          {/* TAB 4: TRANSACTIONAL INVENTORY LEDGER & CASHIER / POS (Screen 13) */}
          {isStaff && activeTab === "inventory_pos" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-5">
                <section className="mc-panel p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="mc-eyebrow">Inventaris Transaksional (Anti-Overselling)</div>
                      <div className="font-mono text-[11px] text-bronze">
                        Tersedia Dijual = Fisik On-Hand − Reservasi Aktif − Dialokasikan
                      </div>
                    </div>
                    <Package className="w-4 h-4 text-bronze" />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate/60 text-[10px] uppercase text-muted">
                          <th scope="col" className="py-2 px-2">SKU &amp; Produk</th>
                          <th scope="col" className="py-2 px-2">Rak</th>
                          <th scope="col" className="py-2 px-2 text-right">Fisik</th>
                          <th scope="col" className="py-2 px-2 text-right">Res.</th>
                          <th scope="col" className="py-2 px-2 text-right">Tersedia</th>
                          <th scope="col" className="py-2 px-2 text-right">Restok PO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.slice(0, 6).map((p) => {
                          const avail = getAvailableStock(p);
                          const low = avail <= p.reorderLevel;
                          return (
                            <tr key={p.id} className="border-b border-slate/30">
                              <td className="py-2.5 px-2">
                                <div className="font-semibold">{p.name}</div>
                                <div className="font-mono text-[10px] text-muted">{p.sku}</div>
                              </td>
                              <td className="py-2.5 px-2 font-mono">{p.warehouseBin}</td>
                              <td className="py-2.5 px-2 text-right font-mono">{p.physicalStock}</td>
                              <td className="py-2.5 px-2 text-right font-mono text-[color:var(--mc-amber-text)]">
                                {p.reservedStock}
                              </td>
                              <td
                                className="py-2.5 px-2 text-right font-mono font-bold"
                                style={{ color: low ? "var(--mc-red-text)" : "var(--mc-teal-text)" }}
                              >
                                {avail}
                              </td>
                              <td className="py-2.5 px-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => adjustStock(p.id, 5, "PO-GOODS-RECEIPT")}
                                  className="mc-btn-secondary py-1 px-2 text-[10.5px]"
                                >
                                  +5 Terima PO
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="mc-panel p-5 space-y-2.5">
                  <div className="mc-eyebrow">Buku Besar Pergerakan Stok (Immutable Ledger)</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate/60 text-[10px] uppercase text-muted">
                          <th scope="col" className="py-1.5 px-2">Waktu</th>
                          <th scope="col" className="py-1.5 px-2">Tipe</th>
                          <th scope="col" className="py-1.5 px-2">SKU &amp; Ref</th>
                          <th scope="col" className="py-1.5 px-2 text-right">Delta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stockLedger.slice(0, 6).map((s) => (
                          <tr key={s.id} className="border-b border-slate/30">
                            <td className="py-2 px-2 font-mono text-[11px]">{s.timestamp}</td>
                            <td className="py-2 px-2 font-mono text-[10.5px] text-bronze">{s.type}</td>
                            <td className="py-2 px-2 font-mono text-[11px]">
                              {s.sku} ({s.reference})
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold">{s.deltaLabel}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Cashier / POS (PRD 6.8) */}
              <section className="lg:col-span-5 mc-panel p-5 border-bronze/45 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="mc-eyebrow">Kasir / POS (Hanya Setelah QA Lulus)</div>
                    <h2 className="font-display text-base font-bold mt-0.5">
                      {readyForPaymentWo?.invoice?.invoiceNumber || "Menunggu WO Lulus QA"}
                    </h2>
                  </div>
                  <span className="text-[10.5px] px-2 py-0.5 rounded bg-graphite text-muted">
                    Kasir tidak dapat edit QA
                  </span>
                </div>

                {readyForPaymentWo?.invoice ? (
                  <>
                    <div className="mc-panel-subtle p-3.5 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted">Pelanggan / Motor</span>
                        <strong>
                          {readyForPaymentWo.customerName} • {readyForPaymentWo.plateNumber}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Subtotal</span>
                        <span className="font-mono">
                          {formatIdr(readyForPaymentWo.invoice.subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[color:var(--mc-teal-text)]">
                        <span>Diskon Member</span>
                        <span className="font-mono">
                          -{formatIdr(readyForPaymentWo.invoice.discount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">PPN 11%</span>
                        <span className="font-mono">{formatIdr(readyForPaymentWo.invoice.tax)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate text-base font-bold">
                        <span className="text-bronze">TOTAL</span>
                        <span className="font-mono">
                          {formatIdr(readyForPaymentWo.invoice.total)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold">Metode Pembayaran Terintegrasi</div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {(
                          [
                            "QRIS Dinamis",
                            "Virtual Account",
                            "Transfer Bank",
                            "Kartu Debit/Kredit",
                            "Tunai (Kasir)",
                          ] as PaymentMethod[]
                        ).map((pm) => (
                          <button
                            key={pm}
                            type="button"
                            onClick={() => setSelectedPayMethod(pm)}
                            className={`p-2 rounded-md border font-semibold ${
                              selectedPayMethod === pm
                                ? "bg-bronze/15 border-bronze text-bronze"
                                : "bg-obsidian border-slate text-muted"
                            }`}
                          >
                            {pm}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mc-panel-subtle p-3 flex items-center gap-3 text-xs">
                      <div className="p-1 bg-white rounded shrink-0">
                        <QrCodeSvg value={readyForPaymentWo.invoice.invoiceNumber} size={62} />
                      </div>
                      <div>
                        <div className="font-bold">
                          Status: {readyForPaymentWo.invoice.paymentStatus.toUpperCase()}
                        </div>
                        <div className="text-[11px] text-muted">
                          Konfirmasi webhook menandai invoice LUNAS, menerbitkan poin loyalty, &amp; mengaktifkan garansi 3×24 jam.
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {readyForPaymentWo.invoice.paymentStatus !== "Paid" ? (
                        <button
                          type="button"
                          onClick={() =>
                            processPaymentAndHandover(readyForPaymentWo.id, selectedPayMethod)
                          }
                          className="mc-btn-primary w-full py-2.5 text-xs"
                        >
                          <CreditCard className="w-4 h-4" /> Konfirmasi Pembayaran &amp; Terbitkan LUNAS
                        </button>
                      ) : (
                        <Link
                          href={`/invoice/${readyForPaymentWo.invoice.invoiceNumber}`}
                          className="mc-btn-primary w-full py-2.5 text-xs"
                        >
                          <FileText className="w-4 h-4" /> Buka Invoice PDF Stamp LUNAS
                        </Link>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted">
                    Belum ada Work Order berstatus QA Approved yang menunggu pembayaran.
                  </p>
                )}
              </section>
            </div>
          ) : null}

          {/* TAB 5: OWNER EXECUTIVE ANALYTICS, RBAC MATRIX & AUDIT LOGS (Screen 14) */}
          {isStaff && activeTab === "owner" ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="mc-eyebrow">Owner Dashboard &amp; Executive Analytics</div>
                  <h2 className="font-display text-xl font-bold">
                    Finansial, Operasional, Inventaris, RBAC &amp; Audit Logs
                  </h2>
                </div>
                <button type="button" onClick={exportCsvReport} className="mc-btn-primary text-xs">
                  <Download className="w-3.5 h-3.5" /> Ekspor Laporan CSV
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { k: "Pendapatan Bulan Ini", v: "Rp 486,2 Jt", sub: "+14,2% vs Nov" },
                  { k: "Jasa vs Sparepart", v: "41% / 59%", sub: "Margin Terverifikasi" },
                  { k: "Utilisasi Bay", v: "86,5%", sub: "Turnaround 4,2 Jam" },
                  { k: "QA Pass / Rework", v: "96,4%", sub: "Rework 3,6%" },
                  { k: "Klaim Garansi", v: "1,1%", sub: `${warrantyClaims.length} Klaim Aktif` },
                  { k: "Valuasi Stok", v: "Rp 1,48 M", sub: `${products.length} SKU Aktif` },
                ].map((kpi) => (
                  <div key={kpi.k} className="mc-panel p-3.5">
                    <div className="text-[10px] text-muted font-bold uppercase">{kpi.k}</div>
                    <div className="font-mono text-lg font-bold mt-1">{kpi.v}</div>
                    <div className="text-[10.5px] text-[color:var(--mc-teal-text)]">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              {/* Revenue Chart */}
              <section className="mc-panel p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="mc-eyebrow">Tren Pendapatan 6 Bulan — Jasa vs Sparepart (Juta Rp)</div>
                  <div className="flex gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-bronze" /> Jasa
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-teal" /> Sparepart
                    </span>
                  </div>
                </div>
                <svg viewBox="0 0 600 180" className="w-full h-44" role="img" aria-label="Grafik pendapatan Jasa dan Sparepart">
                  <line x1="20" y1="150" x2="580" y2="150" stroke="var(--mc-slate)" />
                  {REVENUE_DATA.map((d, i) => {
                    const x = 44 + i * 88;
                    const hJ = d.jasa * 0.78;
                    const hP = d.part * 0.78;
                    return (
                      <g key={d.mo}>
                        <rect x={x} y={150 - hJ} width="24" height={hJ} rx="3" fill="var(--mc-bronze)" />
                        <rect x={x + 28} y={150 - hP} width="24" height={hP} rx="3" fill="var(--mc-teal)" />
                        <text x={x + 26} y="168" fill="var(--mc-muted)" fontSize="11" textAnchor="middle">
                          {d.mo}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* RBAC Matrix */}
                <section className="mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">Matriks RBAC (Deny-by-Default Permissions)</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate/60 text-[10px] uppercase text-muted">
                          <th scope="col" className="py-2 px-2">Hak Akses</th>
                          {ALL_STAFF_ROLES.map((r) => (
                            <th key={r} scope="col" className="py-2 px-1.5 text-center">
                              {r === "head_mechanic" ? "K.Mek" : r.slice(0, 5)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {RBAC_MATRIX_ROWS.map((row) => (
                          <tr key={row.label} className="border-b border-slate/30">
                            <td className="py-2 px-2">{row.label}</td>
                            {ALL_STAFF_ROLES.map((r) => (
                              <td key={r} className="py-2 px-1.5 text-center font-bold">
                                {hasPermission(r, row.permission) ? (
                                  <span className="text-[color:var(--mc-teal-text)]">✓</span>
                                ) : (
                                  <span className="text-muted">—</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Immutable Audit Logs */}
                <section className="mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">Log Audit Keamanan (Immutable Audit Logs)</div>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {auditLogs.slice(0, 10).map((log) => (
                      <div key={log.id} className="mc-panel-subtle p-2.5 text-xs space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] font-bold text-bronze">
                            {log.action}
                          </span>
                          <span className="font-mono text-[10px] text-muted">{log.timestamp}</span>
                        </div>
                        <div className="text-[11px] text-ivory">{log.detail}</div>
                        <div className="text-[10px] text-muted">
                          Aktor: {log.actorName} ({log.actorRole}) • Target:{" "}
                          <span className="font-mono">{log.targetCode}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : null}

          {/* TAB 6: LIVE STAFF CHAT INBOX */}
          {isStaff && activeTab === "inbox" ? (
            <section className="mc-panel p-5 space-y-4">
              <div>
                <div className="mc-eyebrow">Live Chat Inbox Internal (Staff Handover)</div>
                <h2 className="font-display text-lg font-bold">
                  Percakapan Pelanggan: Bagas Pratama (Ducati Panigale V4 S • WO-2026-0392)
                </h2>
              </div>
              <div className="space-y-2.5 max-h-96 overflow-y-auto p-3 rounded-lg bg-obsidian border border-slate/50">
                {chatMessages.map((m) => (
                  <div key={m.id} className="text-xs mc-panel-subtle p-3">
                    <div className="flex justify-between text-[10.5px] text-muted mb-1">
                      <strong className="text-bronze">{m.senderName}</strong>
                      <span className="font-mono">{m.timestamp}</span>
                    </div>
                    <p>{m.text}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!staffChatInput.trim()) return;
                  sendStaffReply(staffChatInput);
                  setStaffChatInput("");
                }}
                className="flex gap-2"
              >
                <input
                  value={staffChatInput}
                  onChange={(e) => setStaffChatInput(e.target.value)}
                  placeholder="Balas pelanggan sebagai staf MOTOCRAFT..."
                  className="mc-input flex-1 text-xs"
                />
                <button type="submit" className="mc-btn-primary text-xs px-4">
                  <Send className="w-3.5 h-3.5" /> Kirim Balasan Staf
                </button>
              </form>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}
