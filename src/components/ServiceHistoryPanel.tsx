"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bike,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Droplets,
  FileText,
  History,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { useMotocraft } from "@/lib/store";
import { formatIdr } from "@/lib/format";

interface ServiceHistoryPanelProps {
  mode: "customer" | "admin";
}

export function ServiceHistoryPanel({ mode }: ServiceHistoryPanelProps) {
  const { currentUser, motorcycles, serviceHistory } = useMotocraft();

  // Customer vehicle scope
  const myMotorcycles = useMemo(
    () => (currentUser ? motorcycles.filter((m) => m.ownerId === currentUser.id) : []),
    [currentUser, motorcycles]
  );

  // Scoped base history (strict ownership for Customer!)
  const baseRecords = useMemo(() => {
    if (mode === "customer") {
      if (!currentUser) return [];
      return serviceHistory.filter((h) => h.customerId === currentUser.id);
    }
    return serviceHistory;
  }, [mode, currentUser, serviceHistory]);

  // Filter states
  const [selectedMotoId, setSelectedMotoId] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [makeFilter, setMakeFilter] = useState<string>("Semua Merek");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua Layanan");
  const [staffFilter, setStaffFilter] = useState<string>("Semua Staf");
  const [workStatusFilter, setWorkStatusFilter] = useState<string>("Semua Status");
  const [paymentFilter, setPaymentFilter] = useState<string>("Semua Pembayaran");
  const [dateFilter, setDateFilter] = useState<string>("");

  const staffOptions = useMemo(
    () => ["Semua Staf", ...Array.from(new Set(baseRecords.map((r) => r.handledByStaffName)))],
    [baseRecords]
  );

  const workStatusOptions = useMemo(
    () => ["Semua Status", ...Array.from(new Set(baseRecords.map((r) => r.workStatus)))],
    [baseRecords]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const df = dateFilter.trim().toLowerCase();
    return baseRecords.filter((rec) => {
      if (mode === "customer" && selectedMotoId !== "all" && rec.motorcycleId !== selectedMotoId) {
        return false;
      }
      if (makeFilter !== "Semua Merek" && rec.make !== makeFilter) return false;
      if (categoryFilter !== "Semua Layanan" && rec.serviceCategory !== categoryFilter) return false;
      if (staffFilter !== "Semua Staf" && rec.handledByStaffName !== staffFilter) return false;
      if (workStatusFilter !== "Semua Status" && rec.workStatus !== workStatusFilter) return false;
      if (paymentFilter !== "Semua Pembayaran" && rec.paymentStatus !== paymentFilter) return false;
      if (df && !rec.dateTimeLabel.toLowerCase().includes(df)) return false;
      if (q) {
        const hay = `${rec.customerName} ${rec.plateNumber} ${rec.bikeLabel} ${rec.workOrderNumber} ${rec.invoiceNumber || ""} ${rec.serviceTypeLabel} ${rec.handledByStaffName} ${rec.mechanicFindings}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    baseRecords,
    mode,
    selectedMotoId,
    makeFilter,
    categoryFilter,
    staffFilter,
    workStatusFilter,
    paymentFilter,
    dateFilter,
    query,
  ]);

  const resetFilters = () => {
    setSelectedMotoId("all");
    setQuery("");
    setMakeFilter("Semua Merek");
    setCategoryFilter("Semua Layanan");
    setStaffFilter("Semua Staf");
    setWorkStatusFilter("Semua Status");
    setPaymentFilter("Semua Pembayaran");
    setDateFilter("");
  };

  return (
    <div className="space-y-5 mc-fade-in">
      {/* Header Summary Strip */}
      <section className="mc-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="mc-eyebrow inline-flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            {mode === "customer"
              ? "Riwayat Servis Kendaraan Milik Anda (Data Ownership Terproteksi)"
              : "Database Riwayat Servis & Detailing Seluruh Pelanggan (Admin)"}
          </div>
          <h2 className="font-display text-xl font-bold text-ivory">
            {mode === "customer"
              ? "Rekam Jejak Permanen Servis Mekanikal & Detailing"
              : "Riwayat Servis Kendaraan Terintegrasi Work Order & QA"}
          </h2>
          <p className="text-xs text-muted max-w-2xl">
            Seluruh catatan bersumber langsung dari Work Order, hasil inspeksi mekanik/detailing,
            persetujuan QA Kepala Mekanik, serta transaksi invoice nyata—tersimpan permanen dan
            tidak pernah dihapus setelah transaksi selesai.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="mc-panel-subtle px-3.5 py-2 text-center">
            <div className="font-mono font-bold text-lg text-ivory tabular-nums">
              {filtered.length}
            </div>
            <div className="text-[10.5px] text-muted">Total Riwayat</div>
          </div>
          <div className="mc-panel-subtle px-3.5 py-2 text-center">
            <div className="font-mono font-bold text-lg text-[color:var(--mc-teal-text)] tabular-nums">
              {filtered.filter((r) => r.qaResult === "Approved").length}
            </div>
            <div className="text-[10.5px] text-muted">Lulus QA</div>
          </div>
        </div>
      </section>

      {/* Customer Vehicle Selector Pills */}
      {mode === "customer" && myMotorcycles.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedMotoId("all")}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2 ${
              selectedMotoId === "all"
                ? "bg-bronze text-[color:var(--mc-bronze-fg)]"
                : "bg-surface border border-[color:var(--mc-line)] text-muted hover:text-ivory"
            }`}
          >
            <Bike className="w-3.5 h-3.5" /> Semua Motor Saya ({baseRecords.length})
          </button>
          {myMotorcycles.map((bike) => {
            const cnt = baseRecords.filter((r) => r.motorcycleId === bike.id).length;
            return (
              <button
                key={bike.id}
                type="button"
                onClick={() => setSelectedMotoId(bike.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2 ${
                  selectedMotoId === bike.id
                    ? "bg-bronze text-[color:var(--mc-bronze-fg)]"
                    : "bg-surface border border-[color:var(--mc-line)] text-muted hover:text-ivory"
                }`}
              >
                <img
                  src={bike.photoUrl}
                  alt={bike.model}
                  className="w-6 h-6 rounded object-cover shrink-0"
                />
                <span>
                  {bike.make} {bike.model} ({bike.plateNumber}) • {cnt}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Admin Multi-Filter & Search Panel (Requirement 11B) */}
      <section aria-label="Filter Riwayat Servis" className="mc-panel p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className={mode === "admin" ? "md:col-span-4" : "md:col-span-6"}>
            <div className="mc-search-box">
              <Search className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
              <input
                type="search"
                aria-label="Cari riwayat servis"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  mode === "admin"
                    ? "Cari nama pelanggan, no. polisi, model, WO, invoice..."
                    : "Cari nomor WO, layanan, part, atau temuan..."
                }
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="mc-select-box">
              <select
                aria-label="Filter jenis layanan"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="Semua Layanan">Semua Jenis Layanan</option>
                <option value="Servis Mekanikal">Servis Mekanikal</option>
                <option value="Detailing & Treatment">Detailing &amp; Treatment</option>
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="mc-select-box">
              <select
                aria-label="Filter status pembayaran"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
              >
                <option value="Semua Pembayaran">Semua Status Bayar</option>
                <option value="Paid">Lunas (Paid)</option>
                <option value="Unpaid">Belum Lunas (Unpaid)</option>
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>
          </div>

          {mode === "admin" ? (
            <div className="md:col-span-2">
              <div className="mc-select-box">
                <select
                  aria-label="Filter merek kendaraan"
                  value={makeFilter}
                  onChange={(e) => setMakeFilter(e.target.value)}
                >
                  <option value="Semua Merek">Semua Merek</option>
                  <option value="Ducati">Ducati</option>
                  <option value="BMW Motorrad">BMW Motorrad</option>
                  <option value="Kawasaki">Kawasaki</option>
                  <option value="Aprilia">Aprilia</option>
                </select>
                <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
              </div>
            </div>
          ) : null}
        </div>

        {mode === "admin" ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
            <div className="mc-select-box">
              <select
                aria-label="Filter mekanik atau spesialis"
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
              >
                {staffOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>

            <div className="mc-select-box">
              <select
                aria-label="Filter status pekerjaan"
                value={workStatusFilter}
                onChange={(e) => setWorkStatusFilter(e.target.value)}
              >
                {workStatusOptions.map((ws) => (
                  <option key={ws} value={ws}>
                    {ws}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 mc-select-chevron" aria-hidden="true" />
            </div>

            <input
              type="text"
              aria-label="Filter kata kunci tanggal"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              placeholder="Filter tanggal (mis. Des 2026 / Nov)"
              className="mc-input text-xs"
            />

            <button type="button" onClick={resetFilters} className="mc-btn-secondary h-[42px] text-xs">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filter
            </button>
          </div>
        ) : null}
      </section>

      {/* Complete Service History Cards */}
      {filtered.length === 0 ? (
        <div className="mc-panel p-10 text-center space-y-2">
          <History className="w-9 h-9 text-bronze mx-auto" />
          <div className="font-display font-bold text-base text-ivory">
            Tidak Ada Riwayat Servis yang Sesuai Filter
          </div>
          <p className="text-xs text-muted">
            Riwayat servis tercatat otomatis setiap kali Work Order mekanikal maupun detailing
            dikerjakan.
          </p>
          <button type="button" onClick={resetFilters} className="mc-btn-secondary h-9 text-xs mt-2">
            Tampilkan Semua Riwayat
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((rec) => {
            const isDetailing = rec.serviceCategory === "Detailing & Treatment";
            return (
              <article
                key={rec.id}
                className="mc-panel p-5 sm:p-6 space-y-4 border-l-4"
                style={{
                  borderLeftColor: isDetailing ? "var(--mc-teal)" : "var(--mc-bronze)",
                }}
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[color:var(--mc-line)]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10.5px] font-bold"
                        style={{
                          backgroundColor: isDetailing ? "var(--mc-teal-bg)" : "var(--mc-bronze-dim)",
                          color: isDetailing ? "var(--mc-teal-text)" : "var(--mc-bronze)",
                        }}
                      >
                        {isDetailing ? (
                          <Droplets className="w-3 h-3" />
                        ) : (
                          <Wrench className="w-3 h-3" />
                        )}
                        {rec.serviceCategory}
                      </span>
                      <span className="font-mono text-xs font-bold text-ivory">
                        {rec.workOrderNumber}
                      </span>
                      {rec.invoiceNumber ? (
                        <span className="font-mono text-[11px] text-muted">
                          • {rec.invoiceNumber}
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted font-mono">
                        <Calendar className="w-3 h-3 text-bronze" /> {rec.dateTimeLabel}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-ivory">
                      {rec.serviceTypeLabel} — {rec.bikeLabel}{" "}
                      <span className="font-mono text-bronze text-sm">({rec.plateNumber})</span>
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      {mode === "admin" ? (
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-bronze" />
                          Pelanggan: <strong className="text-ivory">{rec.customerName}</strong>
                        </span>
                      ) : null}
                      <span>
                        {rec.handledByRoleLabel}:{" "}
                        <strong className="text-ivory">{rec.handledByStaffName}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-bronze" /> Durasi:{" "}
                        {rec.durationMinutes} menit
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right space-y-1">
                    <div className="font-mono font-extrabold text-lg text-ivory tabular-nums">
                      {formatIdr(rec.totalCost)}
                    </div>
                    <div className="flex flex-wrap sm:justify-end gap-1.5">
                      <span
                        className="px-2.5 py-0.5 rounded text-[10.5px] font-bold"
                        style={{
                          backgroundColor:
                            rec.paymentStatus === "Paid"
                              ? "var(--mc-teal-bg)"
                              : "var(--mc-amber-bg)",
                          color:
                            rec.paymentStatus === "Paid"
                              ? "var(--mc-teal-text)"
                              : "var(--mc-amber-text)",
                        }}
                      >
                        {rec.paymentStatus === "Paid" ? "LUNAS / PAID" : rec.paymentStatus}
                      </span>
                      <span className="px-2.5 py-0.5 rounded text-[10.5px] font-semibold bg-graphite text-ivory border border-[color:var(--mc-line)]">
                        {rec.workStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Detailed Findings, Actions & Parts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                  <div className="lg:col-span-7 space-y-3">
                    <div className="mc-panel-subtle p-3.5 space-y-2">
                      <div>
                        <div className="text-[10.5px] font-bold uppercase text-muted">
                          Keluhan Awal Pelanggan
                        </div>
                        <p className="text-ivory mt-0.5 leading-relaxed">{rec.initialComplaint}</p>
                      </div>
                      <div className="pt-2 border-t border-[color:var(--mc-line)]">
                        <div className="text-[10.5px] font-bold uppercase text-muted">
                          Hasil Pemeriksaan &amp; Temuan Teknis
                        </div>
                        <p className="text-muted mt-0.5 leading-relaxed">{rec.mechanicFindings}</p>
                      </div>
                      <div className="pt-2 border-t border-[color:var(--mc-line)]">
                        <div className="text-[10.5px] font-bold uppercase text-muted">
                          Tindakan Perbaikan / Treatment
                        </div>
                        <p className="text-ivory mt-0.5 leading-relaxed">{rec.repairActions}</p>
                      </div>
                    </div>

                    {rec.sparePartsUsed.length > 0 ? (
                      <div className="mc-panel-subtle p-3.5 space-y-1.5">
                        <div className="text-[10.5px] font-bold uppercase text-muted">
                          Spare Part yang Digunakan
                        </div>
                        <ul className="divide-y divide-[color:var(--mc-line)]">
                          {rec.sparePartsUsed.map((sp, i) => (
                            <li key={`${sp.name}-${i}`} className="py-1.5 flex items-center justify-between gap-2">
                              <span className="text-ivory">
                                {sp.name}{" "}
                                {sp.sku ? (
                                  <span className="font-mono text-[10.5px] text-muted">({sp.sku})</span>
                                ) : null}
                              </span>
                              <span className="font-mono text-muted shrink-0">
                                ×{sp.qty} • {formatIdr(sp.unitPrice * sp.qty)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  {/* QA Result, Warranty & Before/After Photos */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="mc-panel-subtle p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold uppercase text-muted inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-bronze" />
                          Hasil Quality Assurance (QA)
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[10.5px] font-bold inline-flex items-center gap-1"
                          style={{
                            backgroundColor:
                              rec.qaResult === "Approved"
                                ? "var(--mc-teal-bg)"
                                : "var(--mc-amber-bg)",
                            color:
                              rec.qaResult === "Approved"
                                ? "var(--mc-teal-text)"
                                : "var(--mc-amber-text)",
                          }}
                        >
                          <CheckCircle2 className="w-3 h-3" /> {rec.qaResult}
                        </span>
                      </div>
                      <div className="text-ivory">
                        Petugas QA / Kepala Mekanik:{" "}
                        <strong>{rec.qaOfficerName || "Hendra Wijaya"}</strong>
                      </div>
                      <p className="text-muted leading-relaxed">{rec.qaNotes}</p>
                      <div className="pt-2 border-t border-[color:var(--mc-line)] text-[11px] font-semibold text-[color:var(--mc-teal-text)]">
                        Status Garansi: {rec.warrantyStatus}
                      </div>
                    </div>

                    {rec.beforeAfterPhotos.length > 0 ? (
                      <div className="space-y-1.5">
                        <div className="text-[10.5px] font-bold uppercase text-muted">
                          Dokumentasi Foto Sebelum &amp; Sesudah ({rec.beforeAfterPhotos.length})
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {rec.beforeAfterPhotos.slice(0, 3).map((ph) => (
                            <figure
                              key={ph.label}
                              className="rounded-lg overflow-hidden border border-[color:var(--mc-line)] bg-obsidian"
                            >
                              <img
                                src={ph.url}
                                alt={ph.label}
                                loading="lazy"
                                className="h-20 w-full object-cover object-center"
                              />
                              <figcaption className="px-1.5 py-1 text-[9.5px] text-muted truncate">
                                {ph.label}
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {rec.invoiceNumber ? (
                      <Link
                        href={`/invoice/${rec.invoiceNumber}`}
                        className="mc-btn-primary w-full h-9 text-xs"
                      >
                        <FileText className="w-3.5 h-3.5" /> Buka PDF Invoice ({rec.invoiceNumber})
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
