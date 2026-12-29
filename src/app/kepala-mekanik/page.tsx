"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  MessageSquare,
  ShieldCheck,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import { LiveChatPanel } from "@/components/LiveChatPanel";
import { RoleGuard } from "@/components/RoleGuard";
import { StaffShell, type StaffNavItem } from "@/components/StaffShell";
import { useMotocraft } from "@/lib/store";
import { SERVICE_STAGES, SOP_TORQUE_REFERENCE } from "@/data/motocraft-data";

type HeadMechTab = "dispatch" | "workload" | "qa" | "standards" | "chat";

function HeadMechanicInner() {
  const {
    accounts,
    workOrders,
    warrantyClaims,
    staffNotifications,
    assignMechanic,
    reviewQa,
    advanceWarrantyClaim,
  } = useMotocraft();

  const [activeTab, setActiveTab] = useState<HeadMechTab>("dispatch");
  const [selectedWoId, setSelectedWoId] = useState<string>(
    workOrders.find((w) => w.qa.status === "Submitted")?.id ?? workOrders[0]?.id ?? ""
  );
  const [reworkNote, setReworkNote] = useState("");
  const [teamFilter, setTeamFilter] = useState<string>("Semua Tim");

  const mechanics = accounts.filter((a) => a.role === "mechanic");
  const filteredTeam =
    teamFilter === "Semua Tim"
      ? mechanics
      : teamFilter === "Detailing Studio"
      ? mechanics.filter((m) => m.staffCategory === "detailing")
      : mechanics.filter((m) => m.specialtyMake === teamFilter);
  const selectedWo = workOrders.find((w) => w.id === selectedWoId) ?? workOrders[0];
  const qaPendingCount = workOrders.filter(
    (w) => w.qa.status === "Submitted" || w.qa.status === "Pending"
  ).length;

  const unreadNotifs = staffNotifications.filter((n) => !n.read).length;

  const navItems: StaffNavItem[] = [
    { id: "dispatch", label: "Antrean & Pembagian Kerja", icon: <Users className="w-4 h-4" />, badge: workOrders.length },
    { id: "workload", label: "Beban Kerja Tim", icon: <Gauge className="w-4 h-4" />, badge: mechanics.length },
    { id: "qa", label: "Quality Assurance (QA)", icon: <ShieldCheck className="w-4 h-4" />, badge: qaPendingCount },
    { id: "standards", label: "Garansi & Standar Kualitas", icon: <ClipboardCheck className="w-4 h-4" />, badge: warrantyClaims.length },
    { id: "chat", label: "Konsultasi Live Chat", icon: <MessageSquare className="w-4 h-4" />, badge: unreadNotifs || undefined },
  ];

  return (
    <StaffShell
      roleHeading="Dashboard Kepala Mekanik"
      roleSubtitle="Pembagian Pekerjaan • Beban Kerja Tim • Inspeksi QA 2-Lapis • Standar Kualitas"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as HeadMechTab)}
      onOpenChatFromNotification={() => setActiveTab("chat")}
    >
      {/* TAB 1: WORK ORDER QUEUE & MECHANIC DISPATCH */}
      {activeTab === "dispatch" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Total Work Order</div>
              <div className="font-mono text-2xl font-bold text-ivory mt-1">{workOrders.length}</div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Menunggu Inspeksi QA</div>
              <div className="font-mono text-2xl font-bold text-[color:var(--mc-amber-text)] mt-1">
                {qaPendingCount}
              </div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">QA Lulus</div>
              <div className="font-mono text-2xl font-bold text-[color:var(--mc-teal-text)] mt-1">
                {workOrders.filter((w) => w.qa.status === "Approved").length}
              </div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Klaim Garansi Review</div>
              <div className="font-mono text-2xl font-bold text-bronze mt-1">
                {warrantyClaims.length}
              </div>
            </div>
          </div>

          <section className="mc-panel p-5 space-y-4">
            <div className="mc-eyebrow">Pembagian Pekerjaan Mekanik (Internal Assignment)</div>
            <div className="space-y-3">
              {workOrders.map((w) => (
                <div
                  key={w.id}
                  className="mc-panel-subtle p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-ivory">{w.workOrderNumber}</span>
                      <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-bronze/15 text-bronze">
                        {w.bayName}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-surface border border-[color:var(--mc-line)] text-muted">
                        {SERVICE_STAGES[w.stageIndex - 1]}
                      </span>
                    </div>
                    <div className="font-bold text-ivory">
                      {w.bikeLabel} ({w.plateNumber}) — Pelanggan: {w.customerName}
                    </div>
                    <div className="text-muted">
                      Mekanik Saat Ini:{" "}
                      <strong className="text-bronze">
                        {w.assignedMechanicName || "Belum Ditugaskan"}
                      </strong>{" "}
                      • Status QA: <strong className="text-ivory">{w.qa.status}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Tugaskan mekanik untuk ${w.workOrderNumber}`}
                      value={w.assignedMechanicId || ""}
                      onChange={(e) => e.target.value && assignMechanic(w.id, e.target.value)}
                      className="mc-input w-auto min-w-[230px] text-xs"
                    >
                      <option value="">Pilih Teknisi / Spesialis...</option>
                      <optgroup label="Mekanik Spesialis Pabrikan (12)">
                        {mechanics
                          .filter((m) => m.staffCategory !== "detailing")
                          .map((m) => (
                            <option key={m.id} value={m.id}>
                              [{m.specialtyMake || "Big Bike"}] {m.fullName} ({m.estimatedHoursBooked ?? 3}/{m.maxShiftHours ?? 8}j)
                            </option>
                          ))}
                      </optgroup>
                      <optgroup label="Spesialis Detailing & Treatment (4)">
                        {mechanics
                          .filter((m) => m.staffCategory === "detailing")
                          .map((m) => (
                            <option key={m.id} value={m.id}>
                              [Detailing] {m.fullName} ({m.estimatedHoursBooked ?? 2}/{m.maxShiftHours ?? 8}j)
                            </option>
                          ))}
                      </optgroup>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWoId(w.id);
                        setActiveTab("qa");
                      }}
                      className="mc-btn-primary h-[42px] px-3.5 text-xs"
                    >
                      Periksa QA →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 2: TEAM WORKLOAD MONITOR (12 Manufacturer Mechanics + 4 Detailing Specialists) */}
      {activeTab === "workload" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {["Semua Tim", "Ducati", "BMW Motorrad", "Kawasaki", "Aprilia", "Detailing Studio"].map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTeamFilter(f)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    teamFilter === f
                      ? "bg-bronze text-[color:var(--mc-bronze-fg)]"
                      : "bg-surface text-muted hover:text-ivory border border-[color:var(--mc-line)]"
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTeam.map((m) => {
            const hrs = m.estimatedHoursBooked ?? 3;
            const max = m.maxShiftHours ?? 8;
            const pct = Math.min(100, Math.round((hrs / max) * 100));
            const assignedCount = workOrders.filter((w) => w.assignedMechanicId === m.id).length;

            return (
              <article key={m.id} className="mc-panel p-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  {m.avatarUrl ? (
                    <img
                      src={m.avatarUrl}
                      alt={m.fullName}
                      className="w-14 h-14 rounded-lg object-cover object-top border border-bronze/40 shrink-0"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-base text-ivory truncate">
                      {m.fullName}
                    </h2>
                    <div className="text-xs text-bronze font-semibold truncate">{m.assignedBay}</div>
                    <div className="text-[11px] text-muted truncate">{m.jobTitle}</div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted">Beban Shift Hari Ini</span>
                    <span className="font-mono font-bold text-ivory">
                      {hrs} / {max} Jam ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-obsidian border border-[color:var(--mc-line)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct >= 80 ? "var(--mc-amber)" : "var(--mc-teal)",
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-xs pt-2 border-t border-[color:var(--mc-line)]">
                  <div className="flex justify-between">
                    <span className="text-muted">Work Order Ditangani:</span>
                    <strong className="font-mono text-ivory">{assignedCount} unit</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Poin Mekanik:</span>
                    <strong className="font-mono text-bronze">{m.mechanicPoints ?? 0} pts</strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {m.specializations?.map((sp) => (
                    <span
                      key={sp}
                      className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-graphite text-ivory border border-[color:var(--mc-line)]"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
          </div>
        </div>
      ) : null}

      {/* TAB 3: 2-LAYER QUALITY ASSURANCE */}
      {activeTab === "qa" && selectedWo ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 mc-panel p-4 space-y-2.5">
            <div className="mc-eyebrow">Antrean Inspeksi QA</div>
            {workOrders.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWoId(w.id)}
                className={`w-full text-left mc-panel-subtle p-3.5 space-y-1 text-xs transition-colors ${
                  w.id === selectedWo.id ? "border-bronze bg-bronze/10" : "hover:border-bronze/60"
                }`}
              >
                <div className="flex items-center justify-between font-mono font-bold">
                  <span className="text-ivory">{w.workOrderNumber}</span>
                  <span
                    className="text-[10.5px]"
                    style={{
                      color:
                        w.qa.status === "Approved"
                          ? "var(--mc-teal-text)"
                          : w.qa.status === "Rejected (Rework)"
                          ? "var(--mc-red-text)"
                          : "var(--mc-amber-text)",
                    }}
                  >
                    {w.qa.status}
                  </span>
                </div>
                <div className="font-semibold text-ivory truncate">{w.bikeLabel}</div>
                <div className="text-[11px] text-muted">
                  Mekanik: {w.assignedMechanicName || "-"}
                </div>
              </button>
            ))}
          </aside>

          <section className="lg:col-span-8 mc-panel p-6 border-teal/45 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mc-eyebrow">Quality Assurance 2-Lapis • {selectedWo.workOrderNumber}</div>
                <h2 className="font-display text-xl font-bold text-ivory mt-0.5">
                  {selectedWo.bikeLabel} ({selectedWo.plateNumber})
                </h2>
                <div className="text-xs text-muted mt-0.5">
                  Mekanik Pelaksana: <strong className="text-ivory">{selectedWo.assignedMechanicName}</strong> • SOP:{" "}
                  <span className="font-mono">{selectedWo.sopCode}</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-md text-xs font-bold bg-bronze/15 text-bronze">
                Status QA: {selectedWo.qa.status}
              </span>
            </div>

            <div className="mc-panel-subtle p-4 space-y-2.5">
              <div className="text-xs font-bold text-[color:var(--mc-teal-text)]">
                LAPIS 1 — VALIDASI KELENGKAPAN OTOMATIS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedWo.qa.autoChecks.map((chk) => (
                  <div key={chk.label} className="flex items-center gap-2">
                    {chk.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[color:var(--mc-teal-text)] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[color:var(--mc-amber-text)] shrink-0" />
                    )}
                    <span className={chk.passed ? "text-ivory" : "text-muted"}>{chk.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-bronze">
                LAPIS 2 — INSPEKSI FISIK &amp; VERIFIKASI DOKUMENTASI
              </div>
              <p className="text-xs text-muted leading-relaxed">{selectedWo.inspectionFindings}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {selectedWo.inspectionPhotos.map((ph, idx) => (
                  <figure
                    key={`${ph.label}-${idx}`}
                    className="rounded-lg overflow-hidden border border-[color:var(--mc-line)]"
                  >
                    <img
                      src={ph.url}
                      alt={ph.label}
                      className="w-full aspect-[4/3] object-cover object-center"
                    />
                    <figcaption className="p-2 text-[10.5px] bg-obsidian text-ivory truncate">
                      {ph.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-ivory mb-1.5">
                  Catatan Perbaikan Ulang / Rework (diisi jika menolak QA)
                </label>
                <input
                  value={reworkNote}
                  onChange={(e) => setReworkNote(e.target.value)}
                  placeholder="Contoh: Mohon verifikasi ulang torsi baut kaliper 45 Nm dan bleeding ulang..."
                  className="mc-input text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[color:var(--mc-line)]">
              <button
                type="button"
                onClick={() => {
                  reviewQa(selectedWo.id, false, reworkNote);
                  setReworkNote("");
                }}
                className="mc-btn-danger h-11 text-xs"
              >
                <XCircle className="w-4 h-4" /> Minta Perbaikan Ulang (Rework)
              </button>
              <button
                type="button"
                onClick={() => reviewQa(selectedWo.id, true)}
                className="mc-btn-primary h-11 text-xs"
                style={{ backgroundColor: "var(--mc-teal)", color: "#ffffff" }}
              >
                <CheckCircle2 className="w-4 h-4" /> Setujui QA → Teruskan ke Kasir
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 4: WARRANTY CLAIMS & QUALITY STANDARDS */}
      {activeTab === "standards" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Review Teknis Klaim Garansi 3×24 Jam</div>
            {warrantyClaims.map((c) => (
              <div key={c.id} className="mc-panel-subtle p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-ivory">
                    {c.claimNumber} • {c.plateNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[color:var(--mc-amber-bg)] text-[color:var(--mc-amber-text)] font-bold text-[10.5px]">
                    {c.status}
                  </span>
                </div>
                <div className="font-semibold text-ivory">{c.bikeLabel}</div>
                <p className="text-muted">{c.symptom}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => advanceWarrantyClaim(c.id, "Inspection Scheduled")}
                    className="mc-btn-secondary h-8 px-3 text-[11px]"
                  >
                    Jadwalkan Inspeksi
                  </button>
                  <button
                    type="button"
                    onClick={() => advanceWarrantyClaim(c.id, "Approved")}
                    className="mc-btn-primary h-8 px-3 text-[11px]"
                  >
                    Setujui Rework Garansi
                  </button>
                </div>
              </div>
            ))}
          </section>

          <section className="mc-panel p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-bronze" />
              <div className="mc-eyebrow">Standar Kualitas &amp; Kalibrasi Torsi</div>
            </div>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                  <th className="py-2">Komponen</th>
                  <th className="py-2 text-right">Standar Torsi</th>
                  <th className="py-2 text-right">Prosedur</th>
                </tr>
              </thead>
              <tbody>
                {SOP_TORQUE_REFERENCE.map((t) => (
                  <tr key={t.component} className="border-b border-[color:var(--mc-line)]/50">
                    <td className="py-2.5 font-semibold text-ivory">{t.component}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-bronze">{t.torque}</td>
                    <td className="py-2.5 text-right text-muted">{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      ) : null}

      {/* TAB 5: TECHNICAL LIVE CHAT */}
      {activeTab === "chat" ? <LiveChatPanel mode="staff" /> : null}
    </StaffShell>
  );
}

export default function HeadMechanicPage() {
  return (
    <RoleGuard
      allowedRoles={["head_mechanic", "owner"]}
      resourceName="Dashboard Kepala Mekanik & QA"
    >
      <HeadMechanicInner />
    </RoleGuard>
  );
}
