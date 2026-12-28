"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  APPENDIX_A_COMPLETION_MESSAGE,
  INITIAL_AUDIT_LOGS,
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_LOYALTY_LEDGER,
  INITIAL_MOTORCYCLES,
  INITIAL_PRODUCTS,
  INITIAL_REMINDERS,
  INITIAL_STOCK_LEDGER,
  INITIAL_VOUCHERS,
  INITIAL_WARRANTY_CLAIMS,
  INITIAL_WORK_ORDERS,
  REWARD_CATALOG,
  USER_ACCOUNTS,
} from "@/data/motocraft-data";
import { calcEstimateTotals, getAvailableStock, nowTimeWib, nowWibLabel } from "@/lib/format";
import { hasPermission } from "@/lib/rbac";
import type {
  ActiveVoucher,
  AuditLogEntry,
  BookingRecord,
  ChatMessage,
  LoyaltyLedgerEntry,
  Motorcycle,
  PartReservation,
  PaymentMethod,
  ProductItem,
  RoleCode,
  ServiceReminder,
  StockMovementEntry,
  ThemeMode,
  UserAccount,
  WarrantyClaim,
  WorkOrder,
} from "@/lib/types";

export interface ToastItem {
  id: string;
  tone: "success" | "warning" | "error";
  title: string;
  detail?: string;
}

interface PersistedState {
  currentUserId: string | null;
  theme: ThemeMode;
  motorcycles: Motorcycle[];
  reminders: ServiceReminder[];
  products: ProductItem[];
  bookings: BookingRecord[];
  workOrders: WorkOrder[];
  stockLedger: StockMovementEntry[];
  warrantyClaims: WarrantyClaim[];
  loyaltyPoints: number;
  loyaltyLedger: LoyaltyLedgerEntry[];
  vouchers: ActiveVoucher[];
  chatMessages: ChatMessage[];
  chatHandedOverToStaff: boolean;
  auditLogs: AuditLogEntry[];
  reservations: PartReservation[];
  lastSync: string;
}

const STORAGE_KEY = "motocraft_state_v1";

function getDefaultState(): PersistedState {
  return {
    currentUserId: "usr-cust-1",
    theme: "dark",
    motorcycles: INITIAL_MOTORCYCLES,
    reminders: INITIAL_REMINDERS,
    products: INITIAL_PRODUCTS,
    bookings: INITIAL_BOOKINGS,
    workOrders: INITIAL_WORK_ORDERS,
    stockLedger: INITIAL_STOCK_LEDGER,
    warrantyClaims: INITIAL_WARRANTY_CLAIMS,
    loyaltyPoints: 2850,
    loyaltyLedger: INITIAL_LOYALTY_LEDGER,
    vouchers: INITIAL_VOUCHERS,
    chatMessages: INITIAL_CHAT_MESSAGES,
    chatHandedOverToStaff: false,
    auditLogs: INITIAL_AUDIT_LOGS,
    reservations: INITIAL_BOOKINGS.flatMap((b) => b.reservedParts),
    lastSync: nowWibLabel(),
  };
}

interface MotocraftContextValue extends PersistedState {
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  toasts: ToastItem[];
  isOffline: boolean;
  pushToast: (tone: ToastItem["tone"], title: string, detail?: string) => void;
  dismissToast: (id: string) => void;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  signInAs: (userId: string) => void;
  signOut: () => void;
  addMotorcycle: (bike: Omit<Motorcycle, "id" | "ownerId" | "status">) => void;
  updateOdometer: (motorcycleId: string, newKm: number) => void;
  reserveProduct: (productId: string, qty: number, bookingNumber?: string) => PartReservation | null;
  createBooking: (input: {
    motorcycleId: string;
    serviceTypes: string[];
    odometerAtBooking: number;
    symptoms: string;
    scheduledDate: string;
    slotTime: string;
    bayName: string;
    productIds: string[];
  }) => BookingRecord | null;
  verifyBooking: (bookingId: string) => void;
  checkInVehicleAndCreateWO: (
    bookingId: string,
    intake: { odometerCheckedIn: number; fuelLevel: string; existingScratches: string; accessoriesLeft: string }
  ) => void;
  assignMechanic: (workOrderId: string, mechanicId: string) => void;
  toggleEstimateItem: (workOrderId: string, itemId: string) => void;
  respondEstimate: (
    workOrderId: string,
    decision: "approve_all" | "approve_selected" | "clarify" | "reject"
  ) => void;
  toggleSopStep: (workOrderId: string, stepIndex: number) => void;
  toggleWorkTimer: (workOrderId: string) => void;
  submitWorkOrderToQa: (workOrderId: string) => void;
  reviewQa: (workOrderId: string, approved: boolean, reworkReason?: string) => void;
  processPaymentAndHandover: (workOrderId: string, method: PaymentMethod) => void;
  submitWarrantyClaim: (invoiceNumber: string, symptom: string) => void;
  advanceWarrantyClaim: (claimId: string, nextStatus: WarrantyClaim["status"]) => void;
  redeemReward: (rewardId: string) => void;
  sendCustomerChat: (text: string) => Promise<void>;
  requestStaffHandover: () => void;
  sendStaffReply: (text: string) => void;
  adjustStock: (productId: string, deltaPhysical: number, reason: string) => void;
}

const MotocraftContext = createContext<MotocraftContextValue | null>(null);

export function MotocraftProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(getDefaultState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const hydratedRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const pushToast = useCallback((tone: ToastItem["tone"], title: string, detail?: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // Load persisted state + subscribe to real-time cross-tab BroadcastChannel & online/offline
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
      const savedTheme = localStorage.getItem("motocraft_theme") as ThemeMode | null;
      if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", savedTheme);
        setState((prev) => ({ ...prev, theme: savedTheme }));
      }
    } catch {
      // ignore storage errors
    }
    hydratedRef.current = true;

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    setIsOffline(!navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("motocraft-realtime");
      channelRef.current = ch;
      ch.onmessage = (evt) => {
        if (evt.data?.type === "STATE_SYNC" && evt.data.payload) {
          setState(evt.data.payload);
        }
      };
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      channelRef.current?.close();
    };
  }, []);

  const commitState = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = { ...updater(prev), lastSync: nowWibLabel() };
      if (hydratedRef.current) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          channelRef.current?.postMessage({ type: "STATE_SYNC", payload: next });
        } catch {
          // ignore quota error
        }
      }
      return next;
    });
  }, []);

  const currentUser = USER_ACCOUNTS.find((u) => u.id === state.currentUserId) ?? null;

  const setTheme = useCallback(
    (mode: ThemeMode) => {
      document.documentElement.setAttribute("data-theme", mode);
      try {
        localStorage.setItem("motocraft_theme", mode);
      } catch {
        // ignore
      }
      commitState((prev) => ({ ...prev, theme: mode }));
    },
    [commitState]
  );

  const toggleTheme = useCallback(() => {
    setTheme(state.theme === "dark" ? "light" : "dark");
  }, [state.theme, setTheme]);

  const signInAs = useCallback(
    (userId: string) => {
      const acc = USER_ACCOUNTS.find((u) => u.id === userId);
      if (!acc) return;
      commitState((prev) => ({
        ...prev,
        currentUserId: acc.id,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "SESSION_LOGIN",
            actorName: acc.fullName,
            actorRole: acc.role,
            targetCode: acc.email,
            detail: `Sesi aktif sebagai ${acc.role}.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `Masuk sebagai ${acc.fullName}`, acc.jobTitle || "Akun Pelanggan MOTOCRAFT");
    },
    [commitState, pushToast]
  );

  const signOut = useCallback(() => {
    // PRD 8.2: Logout clears user-specific cached content in Service Worker & localStorage
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: "CLEAR_USER_CACHE" });
    }
    commitState((prev) => ({ ...prev, currentUserId: null }));
    pushToast("success", "Berhasil keluar", "Cache data pengguna pada perangkat telah dibersihkan.");
  }, [commitState, pushToast]);

  const addMotorcycle = useCallback(
    (bike: Omit<Motorcycle, "id" | "ownerId" | "status">) => {
      const newBike: Motorcycle = {
        ...bike,
        id: `moto-${Date.now()}`,
        ownerId: state.currentUserId ?? "usr-cust-1",
        status: "Kondisi Prima",
      };
      commitState((prev) => ({
        ...prev,
        motorcycles: [newBike, ...prev.motorcycles],
      }));
      pushToast("success", "Motor ditambahkan ke Garasi Saya", `${bike.make} ${bike.model} (${bike.plateNumber})`);
    },
    [commitState, pushToast, state.currentUserId]
  );

  const updateOdometer = useCallback(
    (motorcycleId: string, newKm: number) => {
      commitState((prev) => ({
        ...prev,
        motorcycles: prev.motorcycles.map((m) =>
          m.id === motorcycleId ? { ...m, odometerKm: newKm } : m
        ),
        reminders: prev.reminders.map((r) => {
          if (r.motorcycleId !== motorcycleId || r.state === "completed") return r;
          const diff = newKm - r.dueKm;
          const nextState = diff > 0 ? "overdue" : diff >= -500 ? "due_soon" : "due_now";
          return {
            ...r,
            currentKm: newKm,
            state: nextState,
            dueDateLabel: diff > 0 ? `Terlambat +${diff} KM` : `Sisa ${Math.abs(diff)} KM`,
          };
        }),
      }));
      pushToast("success", "Odometer diperbarui", "Jadwal pengingat servis otomatis dihitung ulang.");
    },
    [commitState, pushToast]
  );

  const reserveProduct = useCallback(
    (productId: string, qty: number, bookingNumber?: string): PartReservation | null => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return null;
      const available = getAvailableStock(target);
      if (qty <= 0 || available < qty) {
        pushToast("error", "Stok tersedia tidak mencukupi", `Tersedia dijual saat ini: ${available} unit.`);
        return null;
      }
      const code = `MC-RES-${Math.floor(1000 + Math.random() * 9000)}`;
      const resv: PartReservation = {
        id: `res-${Date.now()}`,
        code,
        productId: target.id,
        sku: target.sku,
        productName: target.name,
        qty,
        unitPrice: target.price,
        bookingNumber,
        status: bookingNumber ? "Reserved" : "Awaiting Collection",
        createdAt: nowWibLabel(),
      };
      commitState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, reservedStock: p.reservedStock + qty } : p
        ),
        reservations: [resv, ...prev.reservations],
        stockLedger: [
          {
            id: `stk-${Date.now()}`,
            timestamp: nowWibLabel(),
            type: "RESERVE_LOCK",
            sku: target.sku,
            reference: code,
            deltaLabel: `-${qty} Avail`,
            actor: currentUser?.fullName ?? "Pelanggan",
          },
          ...prev.stockLedger,
        ],
      }));
      pushToast("success", `Sparepart direservasi (${code})`, `${target.name} ×${qty} terkunci secara transaksional.`);
      return resv;
    },
    [state.products, commitState, currentUser, pushToast]
  );

  const createBooking = useCallback(
    (input: {
      motorcycleId: string;
      serviceTypes: string[];
      odometerAtBooking: number;
      symptoms: string;
      scheduledDate: string;
      slotTime: string;
      bayName: string;
      productIds: string[];
    }): BookingRecord | null => {
      const bike = state.motorcycles.find((m) => m.id === input.motorcycleId);
      if (!bike) return null;

      // Duplicate booking detection (PRD 5.4)
      const duplicate = state.bookings.find(
        (b) =>
          b.motorcycleId === bike.id &&
          b.scheduledDate === input.scheduledDate &&
          b.slotTime === input.slotTime &&
          b.status !== "Dibatalkan" &&
          b.status !== "Ditolak"
      );
      if (duplicate) {
        pushToast("warning", "Booking duplikat terdeteksi", `Motor ${bike.plateNumber} sudah memiliki jadwal aktif pada slot ini.`);
        return null;
      }

      const bookingNumber = `MC-BK-2026-${Math.floor(430 + Math.random() * 500)}`;
      const qrToken = `MC-QR-${bookingNumber.slice(-4)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const reserved: PartReservation[] = [];
      for (const pid of input.productIds) {
        const p = state.products.find((x) => x.id === pid);
        if (p && getAvailableStock(p) >= 1) {
          reserved.push({
            id: `res-${Date.now()}-${pid}`,
            code: `MC-RES-${Math.floor(1000 + Math.random() * 9000)}`,
            productId: p.id,
            sku: p.sku,
            productName: p.name,
            qty: 1,
            unitPrice: p.price,
            bookingNumber,
            status: "Reserved",
            createdAt: nowWibLabel(),
          });
        }
      }

      const rec: BookingRecord = {
        id: `bk-${Date.now()}`,
        bookingNumber,
        qrToken,
        customerId: currentUser?.id ?? "usr-cust-1",
        customerName: currentUser?.fullName ?? "Bagas Pratama",
        motorcycleId: bike.id,
        bikeLabel: `${bike.make} ${bike.model} ${bike.variant} (${bike.year})`,
        plateNumber: bike.plateNumber,
        serviceTypes: input.serviceTypes.length ? input.serviceTypes : ["Servis Berkala"],
        odometerAtBooking: input.odometerAtBooking,
        symptoms: input.symptoms,
        scheduledDate: input.scheduledDate,
        slotTime: input.slotTime,
        bayName: input.bayName,
        status: "Pending Verifikasi",
        reservedParts: reserved,
      };

      commitState((prev) => ({
        ...prev,
        bookings: [rec, ...prev.bookings],
        reservations: [...reserved, ...prev.reservations],
        products: prev.products.map((p) => {
          const hit = reserved.filter((r) => r.productId === p.id).length;
          return hit ? { ...p, reservedStock: p.reservedStock + hit } : p;
        }),
        stockLedger: [
          ...reserved.map((r) => ({
            id: `stk-${Date.now()}-${r.code}`,
            timestamp: nowWibLabel(),
            type: "RESERVE_LOCK" as const,
            sku: r.sku,
            reference: r.code,
            deltaLabel: `-${r.qty} Avail`,
            actor: currentUser?.fullName ?? "Pelanggan",
          })),
          ...prev.stockLedger,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "BOOKING_SUBMITTED",
            actorName: currentUser?.fullName ?? "Pelanggan",
            actorRole: currentUser?.role ?? "customer",
            targetCode: bookingNumber,
            detail: `Booking ${bike.plateNumber} slot ${input.scheduledDate} ${input.slotTime} (penugasan mekanik internal).`,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast("success", `Booking berhasil dibuat (${bookingNumber})`, "QR Check-In siap setelah verifikasi Admin.");
      return rec;
    },
    [state.motorcycles, state.bookings, state.products, currentUser, commitState, pushToast]
  );

  const verifyBooking = useCallback(
    (bookingId: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "booking.verify")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin atau Owner yang dapat memverifikasi booking.");
        return;
      }
      const target = state.bookings.find((b) => b.id === bookingId);
      if (!target) return;
      commitState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: "Dikonfirmasi" } : b
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "BOOKING_CONFIRMED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: target.bookingNumber,
            detail: `Slot ${target.scheduledDate} ${target.slotTime} (${target.bayName}) dikonfirmasi.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `Booking ${target.bookingNumber} dikonfirmasi`, "QR Check-In telah aktif untuk pelanggan.");
    },
    [currentUser, state.bookings, commitState, pushToast]
  );

  const checkInVehicleAndCreateWO = useCallback(
    (
      bookingId: string,
      intake: { odometerCheckedIn: number; fuelLevel: string; existingScratches: string; accessoriesLeft: string }
    ) => {
      if (!currentUser || !hasPermission(currentUser.role, "intake.custody")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin Operasional atau Owner yang dapat memproses Vehicle Custody.");
        return;
      }
      const bk = state.bookings.find((b) => b.id === bookingId);
      if (!bk) return;
      const woNum = `WO-2026-${Math.floor(400 + Math.random() * 499)}`;
      const newWo: WorkOrder = {
        id: `wo-${Date.now()}`,
        workOrderNumber: woNum,
        bookingNumber: bk.bookingNumber,
        customerId: bk.customerId,
        customerName: bk.customerName,
        motorcycleId: bk.motorcycleId,
        bikeLabel: bk.bikeLabel,
        plateNumber: bk.plateNumber,
        odometerKm: intake.odometerCheckedIn,
        bayName: bk.bayName,
        estimatedHours: 2.5,
        complaint: bk.symptoms,
        stageIndex: 3,
        timerRunning: false,
        elapsedMinutes: 0,
        inspectionFindings: "Kendaraan diterima melalui intake custody 4 sudut. Siap ditugaskan oleh Kepala Mekanik.",
        inspectionPhotos: [
          { label: "Intake Kanan", url: "/images/motocraft/bmw_s1000rr.jpg", timestamp: nowWibLabel() },
          { label: "Intake Rem", url: "/images/motocraft/part_brembo.jpg", timestamp: nowWibLabel() },
        ],
        sopCode: "SOP-BMW-S1K-SRV-10K",
        sopRevision: "Rev. v1.8",
        sopStepsDone: [false, false, false, false],
        measurements: [{ label: "Odometer Check-In", value: `${intake.odometerCheckedIn} KM`, spec: "Verified" }],
        estimate: {
          revision: 1,
          status: "Awaiting Approval",
          validUntil: "31 Des 2026, 17:00 WIB",
          discountPercentLabor: 5,
          items: [
            { id: `est-${Date.now()}-1`, description: bk.serviceTypes.join(" + "), type: "Jasa", qty: 1, unitPrice: 950000, selected: true },
            ...bk.reservedParts.map((rp) => ({
              id: `est-${rp.id}`,
              description: rp.productName,
              sku: rp.sku,
              type: "Sparepart" as const,
              qty: rp.qty,
              unitPrice: rp.unitPrice,
              selected: true,
            })),
          ],
          history: [{ revision: 1, note: "Estimasi awal dibuat saat intake", at: nowWibLabel() }],
        },
        qa: {
          autoChecks: [
            { label: "Checklist SOP Selesai", passed: false },
            { label: "Foto Bukti Lengkap", passed: true },
            { label: "Persetujuan Estimasi Tercatat", passed: false },
          ],
          humanChecks: [
            { label: "Inspeksi Fisik Kepala Mekanik", checked: false },
            { label: "Verifikasi Torsi Pabrikan", checked: false },
          ],
          status: "Pending",
        },
      };

      commitState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: "Work Order Dibuat",
                intakeCustody: {
                  ...intake,
                  checkedInAt: nowWibLabel(),
                  keyHandover: "1 Keyless + STNK Tercatat",
                  customerAcknowledged: true,
                  photos: [
                    "/images/motocraft/ducati_hero.jpg",
                    "/images/motocraft/ducati_wing.jpg",
                    "/images/motocraft/part_brembo.jpg",
                    "/images/motocraft/part_exhaust.jpg",
                  ],
                },
              }
            : b
        ),
        workOrders: [newWo, ...prev.workOrders],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "INTAKE_CUSTODY_WO_CREATED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: woNum,
            detail: `Check-in QR terverifikasi & Work Order ${woNum} diterbitkan dari ${bk.bookingNumber}.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `Work Order ${woNum} diterbitkan`, "Menunggu penugasan mekanik oleh Kepala Mekanik.");
    },
    [currentUser, state.bookings, commitState, pushToast]
  );

  const assignMechanic = useCallback(
    (workOrderId: string, mechanicId: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "wo.assign_mechanic")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Kepala Mekanik atau Owner yang dapat menugaskan mekanik.");
        return;
      }
      const mech = USER_ACCOUNTS.find((u) => u.id === mechanicId && u.role === "mechanic");
      const wo = state.workOrders.find((w) => w.id === workOrderId);
      if (!mech || !wo) return;

      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === workOrderId
            ? {
                ...w,
                assignedMechanicId: mech.id,
                assignedMechanicName: mech.fullName,
                assignedByHead: currentUser.fullName,
              }
            : w
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "MECHANIC_ASSIGNED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: wo.workOrderNumber,
            detail: `Menugaskan ${mech.fullName} berdasarkan sertifikasi & beban jam kerja.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `${mech.fullName} ditugaskan ke ${wo.workOrderNumber}`, "Work Order tampil di Workbench Mekanik.");
    },
    [currentUser, state.workOrders, commitState, pushToast]
  );

  const toggleEstimateItem = useCallback(
    (workOrderId: string, itemId: string) => {
      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) => {
          if (w.id !== workOrderId || w.estimate.status === "Approved") return w;
          return {
            ...w,
            estimate: {
              ...w.estimate,
              items: w.estimate.items.map((it) =>
                it.id === itemId ? { ...it, selected: !it.selected } : it
              ),
            },
          };
        }),
      }));
    },
    [commitState]
  );

  const respondEstimate = useCallback(
    (workOrderId: string, decision: "approve_all" | "approve_selected" | "clarify" | "reject") => {
      const wo = state.workOrders.find((w) => w.id === workOrderId);
      if (!wo) return;
      const actor = currentUser?.fullName ?? "Bagas Pratama";

      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) => {
          if (w.id !== workOrderId) return w;
          if (decision === "approve_all" || decision === "approve_selected") {
            const nextItems =
              decision === "approve_all"
                ? w.estimate.items.map((i) => ({ ...i, selected: true }))
                : w.estimate.items;
            return {
              ...w,
              stageIndex: Math.max(w.stageIndex, 5),
              estimate: {
                ...w.estimate,
                items: nextItems,
                status: decision === "approve_all" ? "Approved" : "Partially Approved",
                approvedAt: nowWibLabel(),
                approvedBy: actor,
                history: [
                  ...w.estimate.history,
                  {
                    revision: w.estimate.revision,
                    note:
                      decision === "approve_all"
                        ? `Seluruh item disetujui oleh ${actor}`
                        : `Item terpilih disetujui parsial oleh ${actor}`,
                    at: nowWibLabel(),
                  },
                ],
              },
              qa: {
                ...w.qa,
                autoChecks: w.qa.autoChecks.map((c) =>
                  c.label.includes("Estimasi") ? { ...c, passed: true } : c
                ),
              },
            };
          }
          return {
            ...w,
            estimate: {
              ...w.estimate,
              status: decision === "clarify" ? "Clarification Requested" : "Rejected",
              history: [
                ...w.estimate.history,
                {
                  revision: w.estimate.revision,
                  note:
                    decision === "clarify"
                      ? `Pelanggan meminta klarifikasi estimasi`
                      : `Pelanggan menolak pekerjaan tambahan`,
                  at: nowWibLabel(),
                },
              ],
            },
          };
        }),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: decision.startsWith("approve") ? "ESTIMATE_APPROVED" : "ESTIMATE_RESPONSE",
            actorName: actor,
            actorRole: currentUser?.role ?? "customer",
            targetCode: `${wo.workOrderNumber}-R${wo.estimate.revision}`,
            detail: `Keputusan estimasi: ${decision}.`,
          },
          ...prev.auditLogs,
        ],
      }));

      if (decision === "approve_all" || decision === "approve_selected") {
        pushToast("success", "Estimasi Disetujui", "Mekanik & Kasir otomatis menerima versi estimasi yang disetujui.");
      } else if (decision === "clarify") {
        pushToast("warning", "Permintaan Klarifikasi Terkirim", "Service Advisor akan menghubungi Anda melalui Live Chat.");
      } else {
        pushToast("warning", "Pekerjaan Tambahan Ditolak", "Hanya pekerjaan awal yang akan dilanjutkan.");
      }
    },
    [state.workOrders, currentUser, commitState, pushToast]
  );

  const toggleSopStep = useCallback(
    (workOrderId: string, stepIndex: number) => {
      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) => {
          if (w.id !== workOrderId) return w;
          const nextSteps = w.sopStepsDone.map((v, i) => (i === stepIndex ? !v : v));
          const allDone = nextSteps.every(Boolean);
          return {
            ...w,
            sopStepsDone: nextSteps,
            qa: {
              ...w.qa,
              autoChecks: w.qa.autoChecks.map((c) =>
                c.label.includes("SOP") ? { ...c, passed: allDone } : c
              ),
            },
          };
        }),
      }));
    },
    [commitState]
  );

  const toggleWorkTimer = useCallback(
    (workOrderId: string) => {
      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === workOrderId
            ? { ...w, timerRunning: !w.timerRunning, elapsedMinutes: w.elapsedMinutes + 1 }
            : w
        ),
      }));
    },
    [commitState]
  );

  const submitWorkOrderToQa = useCallback(
    (workOrderId: string) => {
      const wo = state.workOrders.find((w) => w.id === workOrderId);
      if (!wo) return;
      if (wo.estimate.status === "Awaiting Approval") {
        pushToast("warning", "Menunggu persetujuan estimasi", "Pekerjaan tambahan belum dapat disubmit ke QA sebelum disetujui pelanggan.");
        return;
      }
      const allSop = wo.sopStepsDone.every(Boolean);
      if (!allSop) {
        pushToast("warning", "Checklist SOP belum lengkap", "Selesaikan seluruh langkah SOP sebelum mengirim ke antrean QA.");
        return;
      }
      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === workOrderId
            ? {
                ...w,
                stageIndex: 6,
                timerRunning: false,
                qa: {
                  ...w.qa,
                  status: "Submitted",
                  autoChecks: w.qa.autoChecks.map((c) => ({ ...c, passed: true })),
                },
              }
            : w
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "WO_SUBMITTED_TO_QA",
            actorName: currentUser?.fullName ?? "Mekanik",
            actorRole: currentUser?.role ?? "mechanic",
            targetCode: wo.workOrderNumber,
            detail: "Lapis 1 otomatis lulus; masuk antrean inspeksi fisik Kepala Mekanik.",
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `${wo.workOrderNumber} dikirim ke Antrean QA`, "Kepala Mekanik menerima notifikasi inspeksi fisik.");
    },
    [state.workOrders, currentUser, commitState, pushToast]
  );

  const reviewQa = useCallback(
    (workOrderId: string, approved: boolean, reworkReason?: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "qa.approve_final")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Kepala Mekanik atau Owner yang berhak menyetujui QA akhir.");
        return;
      }
      const wo = state.workOrders.find((w) => w.id === workOrderId);
      if (!wo) return;

      // Separation of duties check (PRD 2.3)
      if (wo.assignedMechanicId === currentUser.id && currentUser.role !== "owner") {
        pushToast("error", "Pemisahan Tugas (RBAC)", "Mekanik tidak diperbolehkan menyetujui QA akhir pekerjaannya sendiri.");
        return;
      }

      const totals = calcEstimateTotals(wo.estimate.items, wo.estimate.discountPercentLabor);
      const invNumber = `INV-MC-${wo.workOrderNumber.replace("WO-", "")}`;

      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) => {
          if (w.id !== workOrderId) return w;
          if (approved) {
            return {
              ...w,
              stageIndex: 7,
              qa: {
                ...w.qa,
                status: "Approved",
                reviewerName: currentUser.fullName,
                reviewedAt: nowWibLabel(),
                reworkReason: undefined,
              },
              invoice: {
                invoiceNumber: invNumber,
                workOrderNumber: w.workOrderNumber,
                customerId: w.customerId,
                customerName: w.customerName,
                bikeLabel: w.bikeLabel,
                plateNumber: w.plateNumber,
                odometerKm: w.odometerKm,
                mechanicName: w.assignedMechanicName ?? "Rizky Pratama",
                qaReviewerName: currentUser.fullName,
                issuedDate: "28 Des 2026",
                subtotal: totals.subtotal,
                discount: totals.discount,
                tax: totals.tax,
                total: totals.total,
                paymentStatus: "Unpaid",
                handoverCompleted: false,
                lines: w.estimate.items.filter((i) => i.selected),
                repairPhotos: w.inspectionPhotos,
              },
            };
          }
          return {
            ...w,
            stageIndex: 5,
            qa: {
              ...w.qa,
              status: "Rejected (Rework)",
              reviewerName: currentUser.fullName,
              reviewedAt: nowWibLabel(),
              reworkReason: reworkReason || "Mohon periksa ulang torsi & unggah dokumentasi tambahan.",
            },
          };
        }),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: approved ? "QA_APPROVED" : "QA_REJECTED_REWORK",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: wo.workOrderNumber,
            detail: approved
              ? `QA 2-Lapis lulus; tagihan ${invNumber} dikirim ke Kasir/POS.`
              : `QA ditolak: ${reworkReason || "Perlu perbaikan ulang mekanik"}.`,
          },
          ...prev.auditLogs,
        ],
      }));

      if (approved) {
        pushToast("success", `QA ${wo.workOrderNumber} Disetujui`, "Kasir/POS kini dapat memproses pembayaran pelanggan.");
      } else {
        pushToast("warning", `${wo.workOrderNumber} dikembalikan ke Mekanik`, "Catatan perbaikan telah dikirim ke Workbench.");
      }
    },
    [currentUser, state.workOrders, commitState, pushToast]
  );

  const processPaymentAndHandover = useCallback(
    (workOrderId: string, method: PaymentMethod) => {
      if (!currentUser || !hasPermission(currentUser.role, "cashier.pos")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Kasir atau Owner yang dapat memproses pembayaran.");
        return;
      }
      const wo = state.workOrders.find((w) => w.id === workOrderId);
      if (!wo || !wo.invoice || wo.qa.status !== "Approved") {
        pushToast("error", "Belum Lulus QA", "Pembayaran hanya dapat diproses setelah QA disetujui Kepala Mekanik.");
        return;
      }
      if (wo.invoice.paymentStatus === "Paid") {
        pushToast("warning", "Invoice sudah LUNAS", "Idempotency check mencegah pencatatan pembayaran ganda.");
        return;
      }

      const earnedPoints = Math.floor(wo.invoice.total / 10000);
      const paidStamp = nowWibLabel();
      const invNo = wo.invoice.invoiceNumber;

      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === workOrderId && w.invoice
            ? {
                ...w,
                stageIndex: 10,
                invoice: {
                  ...w.invoice,
                  paymentMethod: method,
                  paymentStatus: "Paid",
                  paidAt: paidStamp,
                  handoverCompleted: true,
                  handoverAt: paidStamp,
                  warrantyUntil: "72 Jam sejak serah terima (3×24 Jam)",
                  pointsAwarded: earnedPoints,
                },
              }
            : w
        ),
        motorcycles: prev.motorcycles.map((m) =>
          m.id === wo.motorcycleId ? { ...m, status: "Kondisi Prima" } : m
        ),
        loyaltyPoints: prev.loyaltyPoints + earnedPoints,
        loyaltyLedger: [
          {
            id: `loy-${Date.now()}`,
            date: "28 Des 2026",
            activity: `Pembayaran Lunas ${wo.workOrderNumber} (${method})`,
            reference: invNo,
            deltaPoints: earnedPoints,
          },
          ...prev.loyaltyLedger,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: paidStamp,
            action: "PAYMENT_WEBHOOK_PAID",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: invNo,
            detail: `Pembayaran ${method} terverifikasi; stempel LUNAS aktif; +${earnedPoints} poin loyalty.`,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast("success", `Invoice ${invNo} LUNAS & Diserahkan`, APPENDIX_A_COMPLETION_MESSAGE);
    },
    [currentUser, state.workOrders, commitState, pushToast]
  );

  const submitWarrantyClaim = useCallback(
    (invoiceNumber: string, symptom: string) => {
      const wo = state.workOrders.find((w) => w.invoice?.invoiceNumber === invoiceNumber);
      const claimNo = `WRT-2026-${Math.floor(20 + Math.random() * 80)}`;
      const wwoNo = `WO-WRT-${claimNo.slice(-4)}`;
      const claim: WarrantyClaim = {
        id: `wrt-${Date.now()}`,
        claimNumber: claimNo,
        invoiceNumber,
        workOrderNumber: wo?.workOrderNumber ?? "WO-2026-0392",
        warrantyWorkOrderNumber: wwoNo,
        customerName: currentUser?.fullName ?? "Bagas Pratama",
        bikeLabel: wo?.bikeLabel ?? "Ducati Panigale V4 S (2023)",
        plateNumber: wo?.plateNumber ?? "B 4821 KRX",
        symptom,
        submittedAt: nowWibLabel(),
        hoursSinceHandover: 18,
        status: "Eligibility Check",
        headMechanicNote: "Invoice asli tidak diubah; Work Order garansi terpisah disiapkan untuk inspeksi Kepala Mekanik.",
      };
      commitState((prev) => ({
        ...prev,
        warrantyClaims: [claim, ...prev.warrantyClaims],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "WARRANTY_CLAIM_SUBMITTED",
            actorName: currentUser?.fullName ?? "Pelanggan",
            actorRole: currentUser?.role ?? "customer",
            targetCode: claimNo,
            detail: `Klaim garansi 3×24 jam merujuk ${invoiceNumber} → linked ${wwoNo}.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `Klaim Garansi ${claimNo} diajukan`, "Masuk ke antrean review Kepala Mekanik.");
    },
    [state.workOrders, currentUser, commitState, pushToast]
  );

  const advanceWarrantyClaim = useCallback(
    (claimId: string, nextStatus: WarrantyClaim["status"]) => {
      if (!currentUser || !hasPermission(currentUser.role, "qa.approve_final")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Kepala Mekanik atau Owner yang dapat meninjau klaim garansi.");
        return;
      }
      commitState((prev) => ({
        ...prev,
        warrantyClaims: prev.warrantyClaims.map((c) =>
          c.id === claimId
            ? { ...c, status: nextStatus, headMechanicNote: `Status diperbarui oleh ${currentUser.fullName} (${nowWibLabel()}).` }
            : c
        ),
      }));
      pushToast("success", "Status klaim garansi diperbarui", `Status terbaru: ${nextStatus}`);
    },
    [currentUser, commitState, pushToast]
  );

  const redeemReward = useCallback(
    (rewardId: string) => {
      const rwd = REWARD_CATALOG.find((r) => r.id === rewardId);
      if (!rwd) return;
      if (state.loyaltyPoints < rwd.pointsCost) {
        pushToast("warning", "Poin tidak mencukupi", `Dibutuhkan ${rwd.pointsCost} poin (saldo Anda: ${state.loyaltyPoints}).`);
        return;
      }
      const code = `MC-VCH-${Math.floor(1000 + Math.random() * 9000)}`;
      commitState((prev) => ({
        ...prev,
        loyaltyPoints: prev.loyaltyPoints - rwd.pointsCost,
        vouchers: [{ code, title: rwd.title, validUntil: "30 Mar 2027", used: false }, ...prev.vouchers],
        loyaltyLedger: [
          {
            id: `loy-${Date.now()}`,
            date: "28 Des 2026",
            activity: `Penukaran ${rwd.title}`,
            reference: code,
            deltaPoints: -rwd.pointsCost,
          },
          ...prev.loyaltyLedger,
        ],
      }));
      pushToast("success", `Voucher ${code} diterbitkan`, `${rwd.title} aktif di akun Anda.`);
    },
    [state.loyaltyPoints, commitState, pushToast]
  );

  const sendCustomerChat = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderType: "customer",
        senderName: currentUser?.fullName ?? "Bagas Pratama",
        text: trimmed,
        timestamp: nowTimeWib(),
        read: true,
      };
      commitState((prev) => ({ ...prev, chatMessages: [...prev.chatMessages, userMsg] }));

      if (state.chatHandedOverToStaff) {
        return;
      }

      try {
        const res = await fetch("/api/chat/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            vehicleContext: "Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392",
          }),
        });
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: `msg-ai-${Date.now()}`,
          senderType: "ai",
          senderName: "AI Assistant MOTOCRAFT",
          text: data.reply,
          safetyWarning: data.safetyWarning,
          timestamp: nowTimeWib(),
          read: true,
        };
        commitState((prev) => ({ ...prev, chatMessages: [...prev.chatMessages, aiMsg] }));
      } catch {
        const fallbackMsg: ChatMessage = {
          id: `msg-ai-${Date.now()}`,
          senderType: "ai",
          senderName: "AI Assistant MOTOCRAFT",
          text: "Koneksi sedang terganggu sehingga asisten tidak dapat memverifikasi data real-time. Silakan tekan 'Bicara dengan Staf' saat terhubung kembali.",
          timestamp: nowTimeWib(),
          read: true,
        };
        commitState((prev) => ({ ...prev, chatMessages: [...prev.chatMessages, fallbackMsg] }));
      }
    },
    [currentUser, state.chatHandedOverToStaff, commitState]
  );

  const requestStaffHandover = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      chatHandedOverToStaff: true,
      chatMessages: [
        ...prev.chatMessages,
        {
          id: `sys-${Date.now()}`,
          senderType: "system",
          senderName: "MOTOCRAFT System",
          text: "Percakapan dialihkan ke Staf Teknis — Arief Nugroho (Service Advisor) bergabung dengan ringkasan konteks kendaraan.",
          timestamp: nowTimeWib(),
          read: true,
        },
        {
          id: `stf-${Date.now() + 1}`,
          senderType: "staff",
          senderName: "Arief Nugroho (Service Advisor)",
          text: "Selamat datang Pak Bagas, saya Arief dari tim teknis MOTOCRAFT. Saya sudah membaca konteks percakapan sebelumnya—ada foto/detail tambahan yang bisa saya bantu cek sekarang?",
          timestamp: nowTimeWib(),
          read: true,
        },
      ],
    }));
    pushToast("success", "Terhubung ke Staf Teknis", "Arief Nugroho telah mengambil alih percakapan.");
  }, [commitState, pushToast]);

  const sendStaffReply = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      commitState((prev) => ({
        ...prev,
        chatHandedOverToStaff: true,
        chatMessages: [
          ...prev.chatMessages,
          {
            id: `stf-${Date.now()}`,
            senderType: "staff",
            senderName: `${currentUser?.fullName ?? "Staf MOTOCRAFT"} (Staf)`,
            text: trimmed,
            timestamp: nowTimeWib(),
            read: true,
          },
        ],
      }));
    },
    [currentUser, commitState]
  );

  const adjustStock = useCallback(
    (productId: string, deltaPhysical: number, reason: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "inventory.manage")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin Gudang atau Owner yang dapat menyesuaikan stok.");
        return;
      }
      const p = state.products.find((x) => x.id === productId);
      if (!p) return;
      const nextPhys = p.physicalStock + deltaPhysical;
      if (nextPhys < p.reservedStock + p.allocatedStock) {
        pushToast("error", "Penyesuaian ditolak", "Stok fisik tidak boleh lebih kecil dari stok yang sedang direservasi.");
        return;
      }
      commitState((prev) => ({
        ...prev,
        products: prev.products.map((x) =>
          x.id === productId ? { ...x, physicalStock: nextPhys } : x
        ),
        stockLedger: [
          {
            id: `stk-${Date.now()}`,
            timestamp: nowWibLabel(),
            type: deltaPhysical > 0 ? "GOODS_RECEIPT" : "STOCK_ADJUSTMENT",
            sku: p.sku,
            reference: reason || "ADJ-MANUAL",
            deltaLabel: deltaPhysical > 0 ? `+${deltaPhysical}` : `${deltaPhysical}`,
            actor: currentUser.fullName,
          },
          ...prev.stockLedger,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "STOCK_ADJUSTMENT",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: p.sku,
            detail: `Penyesuaian fisik ${deltaPhysical > 0 ? "+" : ""}${deltaPhysical} unit (${reason}).`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `Stok ${p.sku} diperbarui`, `Fisik saat ini: ${nextPhys} unit.`);
    },
    [currentUser, state.products, commitState, pushToast]
  );

  return (
    <MotocraftContext.Provider
      value={{
        ...state,
        currentUser,
        accounts: USER_ACCOUNTS,
        toasts,
        isOffline,
        pushToast,
        dismissToast,
        setTheme,
        toggleTheme,
        signInAs,
        signOut,
        addMotorcycle,
        updateOdometer,
        reserveProduct,
        createBooking,
        verifyBooking,
        checkInVehicleAndCreateWO,
        assignMechanic,
        toggleEstimateItem,
        respondEstimate,
        toggleSopStep,
        toggleWorkTimer,
        submitWorkOrderToQa,
        reviewQa,
        processPaymentAndHandover,
        submitWarrantyClaim,
        advanceWarrantyClaim,
        redeemReward,
        sendCustomerChat,
        requestStaffHandover,
        sendStaffReply,
        adjustStock,
      }}
    >
      {children}
    </MotocraftContext.Provider>
  );
}

export function useMotocraft() {
  const ctx = useContext(MotocraftContext);
  if (!ctx) throw new Error("useMotocraft harus dipanggil di dalam MotocraftProvider");
  return ctx;
}
