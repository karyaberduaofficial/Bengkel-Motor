"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Camera,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  Lock,
  MessageSquare,
  Pause,
  Play,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { LiveChatPanel } from "@/components/LiveChatPanel";
import { RoleGuard } from "@/components/RoleGuard";
import { StaffShell, type StaffNavItem } from "@/components/StaffShell";
import { useMotocraft } from "@/lib/store";
import { SERVICE_STAGES, SOP_TORQUE_REFERENCE } from "@/data/motocraft-data";

type MechanicTab = "queue" | "workbench" | "chat" | "sop" | "points";

function MechanicDashboardInner() {
  const searchParams = useSearchParams();
  const {
    currentUser,
    workOrders,
    mechanicPointsLedger,
    staffNotifications,
    toggleSopStep,
    toggleWorkTimer,
    updateMechanicDocumentation,
    submitWorkOrderToQa,
  } = useMotocraft();

  const tabFromUrl = searchParams.get("tab") as MechanicTab | null;
  const [activeTab, setActiveTab] = useState<MechanicTab>(
    tabFromUrl && ["queue", "workbench", "chat", "sop", "points"].includes(tabFromUrl)
      ? tabFromUrl
      : "queue"
  );

  useEffect(() => {
    if (tabFromUrl && ["queue", "workbench", "chat", "sop", "points"].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  // Strict Data Ownership: Mechanic sees ONLY Work Orders assigned to them!
  const myWorkOrders = currentUser
    ? workOrders.filter((w) => w.assignedMechanicId === currentUser.id)
    : [];
  const [selectedWoId, setSelectedWoId] = useState<string>(myWorkOrders[0]?.id ?? "");
  const activeWo = myWorkOrders.find((w) => w.id === selectedWoId) ?? myWorkOrders[0];

  const [findingsInput, setFindingsInput] = useState(activeWo?.inspectionFindings ?? "");
  const [photoLabelInput, setPhotoLabelInput] = useState("");

  const myPointsLedger = currentUser
    ? mechanicPointsLedger.filter((p) => p.mechanicId === currentUser.id)
    : [];
  const totalPoints =
    currentUser?.mechanicPoints ??
    myPointsLedger.reduce((sum, item) => sum + item.pointsEarned, 0);

  const unreadNotifs = staffNotifications.filter((n) => !n.read).length;

  const navItems: StaffNavItem[] = [
    { id: "queue", label: "Antrean Tugas Saya", icon: <ClipboardList className="w-4 h-4" />, badge: myWorkOrders.length },
    { id: "workbench", label: "Detail & Dokumentasi Kerja", icon: <Wrench className="w-4 h-4" /> },
    { id: "chat", label: "Live Chat Pelanggan", icon: <MessageSquare className="w-4 h-4" />, badge: unreadNotifs || undefined },
    { id: "sop", label: "Digital SOP & Torsi", icon: <FileCheck2 className="w-4 h-4" /> },
    { id: "points", label: "Riwayat & Poin Mekanik", icon: <Award className="w-4 h-4" />, badge: totalPoints },
  ];

  return (
    <StaffShell
      roleHeading="Workbench Mekanik Spesialis"
      roleSubtitle="Antrean Pribadi • Konsultasi Live Chat • SOP Torsi • Poin Mekanik"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as MechanicTab)}
      onOpenChatFromNotification={() => setActiveTab("chat")}
    >
      {/* RBAC Scope Banner — clearly demonstrates pricing/finance/user restrictions */}
      <div className="mc-panel-subtle p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 text-muted">
          <Lock className="w-4 h-4 text-bronze shrink-0" />
          <span>
            <strong className="text-ivory">Cakupan Mekanik (RBAC):</strong> Anda hanya melihat Work
            Order yang ditugaskan kepada <strong className="text-ivory">{currentUser?.fullName}</strong>.
            Harga produk, pembayaran, laporan keuangan, dan manajemen pengguna tidak dapat diakses dari role ini.
          </span>
        </span>
        <span className="font-mono text-xs font-bold text-bronze">
          Bay: {currentUser?.assignedBay || "Bay 1"} • Poin: {totalPoints} pts
        </span>
      </div>

      {/* TAB 1: ASSIGNED QUEUE */}
      {activeTab === "queue" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">WO Ditugaskan</div>
              <div className="font-mono text-2xl font-bold text-ivory mt-1 tabular-nums">
                {myWorkOrders.length}
              </div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Selesai / Lulus QA</div>
              <div className="font-mono text-2xl font-bold text-[color:var(--mc-teal-text)] mt-1 tabular-nums">
                {myWorkOrders.filter((w) => w.qa.status === "Approved").length}
              </div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Saldo Poin Mekanik</div>
              <div className="font-mono text-2xl font-bold text-bronze mt-1 tabular-nums">
                {totalPoints} pts
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myWorkOrders.map((w) => (
              <article key={w.id} className="mc-panel p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-bold text-bronze">
                      {w.workOrderNumber} • {w.bayName}
                    </div>
                    <h2 className="font-display text-base font-bold text-ivory mt-0.5">
                      {w.bikeLabel}
                    </h2>
                    <div className="text-xs text-muted font-mono">
                      {w.plateNumber} • {w.odometerKm.toLocaleString("id-ID")} KM
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-bronze/15 text-bronze">
                    {SERVICE_STAGES[w.stageIndex - 1]}
                  </span>
                </div>

                <p className="text-xs text-muted leading-relaxed">{w.complaint}</p>

                {w.qa.status === "Rejected (Rework)" ? (
                  <div
                    className="p-2.5 rounded-md border text-xs"
                    style={{
                      backgroundColor: "var(--mc-red-bg)",
                      borderColor: "var(--mc-red)",
                      color: "var(--mc-red-text)",
                    }}
                  >
                    <strong>Catatan Rework QA:</strong> {w.qa.reworkReason}
                  </div>
                ) : null}

                <div className="pt-3 border-t border-[color:var(--mc-line)] flex items-center justify-between gap-2">
                  <span className="text-xs text-muted">
                    QA Status: <strong className="text-ivory">{w.qa.status}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWoId(w.id);
                      setFindingsInput(w.inspectionFindings);
                      setActiveTab("workbench");
                    }}
                    className="mc-btn-primary h-9 px-3.5 text-xs"
                  >
                    Kerjakan / Update Status →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 2: WORKBENCH & DOCUMENTATION */}
      {activeTab === "workbench" && activeWo ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 mc-panel p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[color:var(--mc-line)]">
              <div>
                <div className="mc-eyebrow">
                  {activeWo.workOrderNumber} • {activeWo.bayName} • Estimasi {activeWo.estimatedHours} Jam
                </div>
                <h2 className="font-display text-xl font-bold text-ivory mt-0.5">
                  {activeWo.bikeLabel} ({activeWo.plateNumber})
                </h2>
                <p className="text-xs text-muted mt-1">{activeWo.complaint}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleWorkTimer(activeWo.id)}
                className="mc-btn-secondary h-10 px-3.5 text-xs font-mono"
              >
                {activeWo.timerRunning ? (
                  <Pause className="w-3.5 h-3.5 text-bronze" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-[color:var(--mc-teal-text)]" />
                )}
                <span>{activeWo.elapsedMinutes} mnt</span>
              </button>
            </div>

            {/* Technical Measurements */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {activeWo.measurements.map((m) => (
                <div key={m.label} className="mc-panel-subtle p-3">
                  <div className="text-[11px] text-muted">{m.label}</div>
                  <div className="font-mono font-bold text-sm text-[color:var(--mc-teal-text)] mt-0.5">
                    {m.value}
                  </div>
                  <div className="text-[10.5px] text-muted">Standar: {m.spec}</div>
                </div>
              ))}
            </div>

            {/* Inspection Findings & Photo Documentation Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMechanicDocumentation(activeWo.id, findingsInput, photoLabelInput);
                setPhotoLabelInput("");
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-bold text-ivory mb-1.5">
                  Hasil Pemeriksaan &amp; Tindakan Perbaikan
                </label>
                <textarea
                  rows={3}
                  value={findingsInput}
                  onChange={(e) => setFindingsInput(e.target.value)}
                  className="mc-input text-xs"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  value={photoLabelInput}
                  onChange={(e) => setPhotoLabelInput(e.target.value)}
                  placeholder="Label dokumentasi foto baru (mis. Pengukuran Torsi Baut 45 Nm)..."
                  className="mc-input text-xs flex-1"
                />
                <button type="submit" className="mc-btn-secondary h-[42px] px-4 text-xs shrink-0">
                  <Camera className="w-4 h-4 text-bronze" /> Simpan &amp; Unggah Bukti
                </button>
              </div>
            </form>

            {/* SOP Checklist */}
            <div>
              <div className="text-xs font-bold text-ivory mb-2">
                Checklist Langkah Kerja SOP ({activeWo.sopCode})
              </div>
              <div className="space-y-2 text-xs">
                {[
                  "Pemeriksaan visual komponen & pengukuran keausan awal",
                  "Pemasangan suku cadang sesuai spesifikasi & torsi pabrikan",
                  "Pembersihan area kerja, cairan hidrolik & uji fungsi statis",
                  "Dokumentasi foto sebelum–proses–sesudah lengkap",
                ].map((step, i) => (
                  <label
                    key={step}
                    className="mc-panel-subtle p-3 flex items-center gap-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={activeWo.sopStepsDone[i] ?? false}
                      onChange={() => toggleSopStep(activeWo.id, i)}
                      className="w-4 h-4 accent-[#15756b]"
                    />
                    <span className="text-ivory">{step}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => submitWorkOrderToQa(activeWo.id)}
              className="mc-btn-primary w-full h-11 text-xs"
            >
              <ShieldCheck className="w-4 h-4" /> Selesai Pengerjaan → Kirim ke Antrean QA Kepala Mekanik
            </button>
          </section>

          <section className="lg:col-span-5 mc-panel p-5 space-y-4">
            <div className="mc-eyebrow">Dokumentasi Foto Pengerjaan ({activeWo.inspectionPhotos.length})</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeWo.inspectionPhotos.map((ph, idx) => (
                <figure key={`${ph.label}-${idx}`} className="mc-panel-subtle overflow-hidden">
                  <img
                    src={ph.url}
                    alt={ph.label}
                    className="w-full aspect-[4/3] object-cover object-center"
                  />
                  <figcaption className="p-2.5 text-[11px]">
                    <div className="font-bold text-ivory truncate">{ph.label}</div>
                    <div className="text-muted font-mono">{ph.timestamp}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 3: REAL-TIME CUSTOMER LIVE CHAT & MECHANIC ESCALATION */}
      {activeTab === "chat" ? (
        <div className="space-y-4">
          <div className="mc-panel-subtle p-3.5 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-ivory">Konsultasi Teknis Real-Time:</strong> Pesan masuk dari
              pelanggan tampil langsung tanpa refresh. Jika Anda sedang menangani pekerjaan di bay,
              gunakan menu <strong className="text-bronze">Alihkan / Eskalasi</strong> untuk
              meneruskan ke mekanik aktif lainnya.
            </span>
          </div>
          <LiveChatPanel mode="staff" />
        </div>
      ) : null}

      {/* TAB 4: DIGITAL SOP & TORQUE */}
      {activeTab === "sop" ? (
        <section className="mc-panel p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="mc-eyebrow">Referensi Teknis Terkalibrasi (Offline Ready)</div>
              <h2 className="font-display text-lg font-bold text-ivory mt-0.5">
                Standar Torsi Baut &amp; Prosedur Keselamatan Kerja
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-bold bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)]">
              Cached Offline ✓
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                  <th className="py-2.5 px-3">Komponen</th>
                  <th className="py-2.5 px-3 text-right">Nilai Torsi Pabrikan</th>
                  <th className="py-2.5 px-3 text-right">Catatan Pemasangan</th>
                </tr>
              </thead>
              <tbody>
                {SOP_TORQUE_REFERENCE.map((t) => (
                  <tr key={t.component} className="border-b border-[color:var(--mc-line)]/50">
                    <td className="py-3 px-3 font-semibold text-ivory">{t.component}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-bronze">{t.torque}</td>
                    <td className="py-3 px-3 text-right text-muted">{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* TAB 4: MECHANIC HISTORY & POINTS */}
      {activeTab === "points" ? (
        <section className="mc-panel p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="mc-eyebrow">Riwayat Pekerjaan &amp; Poin Mekanik</div>
              <h2 className="font-display text-xl font-bold text-ivory mt-0.5">
                Total Akumulasi: {totalPoints} Poin Mekanik
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[color:var(--mc-teal-bg)] text-[color:var(--mc-teal-text)] text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" /> Poin diterbitkan otomatis saat lulus QA
            </span>
          </div>

          <div className="space-y-2.5">
            {myPointsLedger.map((entry) => (
              <div
                key={entry.id}
                className="mc-panel-subtle p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-ivory">
                    {entry.workOrderNumber} • {entry.bikeLabel}
                  </div>
                  <div className="text-muted mt-0.5">{entry.note}</div>
                  <div className="text-[11px] text-muted font-mono mt-0.5">{entry.date}</div>
                </div>
                <span className="font-mono text-sm font-bold text-[color:var(--mc-teal-text)]">
                  +{entry.pointsEarned} pts
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </StaffShell>
  );
}

export default function MechanicPage() {
  return (
    <RoleGuard allowedRoles={["mechanic"]} resourceName="Workbench Mekanik Spesialis">
      <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
        <MechanicDashboardInner />
      </Suspense>
    </RoleGuard>
  );
}
