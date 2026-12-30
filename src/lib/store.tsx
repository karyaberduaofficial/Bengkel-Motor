"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  APPENDIX_A_COMPLETION_MESSAGE,
  EDITORIAL_ARTICLES,
  INITIAL_AUDIT_LOGS,
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_LOYALTY_LEDGER,
  INITIAL_MECHANIC_POINTS,
  INITIAL_MOTORCYCLES,
  INITIAL_PRODUCTS,
  INITIAL_REMINDERS,
  INITIAL_STOCK_LEDGER,
  INITIAL_VOUCHERS,
  INITIAL_WARRANTY_CLAIMS,
  INITIAL_WORK_ORDERS,
  INITIAL_WORKSHOP_SETTINGS,
  REWARD_CATALOG,
  USER_ACCOUNTS,
} from "@/data/motocraft-data";
import { INITIAL_DETAILING_SERVICES } from "@/data/detailing-services";
import type { DeepEditorialArticle } from "@/data/articles-data";
import { calcEstimateTotals, getAvailableStock, nowTimeWib, nowWibLabel } from "@/lib/format";
import { hasPermission } from "@/lib/rbac";
import { deriveServiceHistoryFromWorkOrders } from "@/lib/service-history";
import type {
  ActiveVoucher,
  AuditLogEntry,
  BookingRecord,
  ChatAttachment,
  ChatConversationSummary,
  ChatMessage,
  ChatSessionStatus,
  DetailingServiceItem,
  LoyaltyLedgerEntry,
  MechanicPointEntry,
  Motorcycle,
  PartReservation,
  PaymentMethod,
  ProductItem,
  ServiceHistoryRecord,
  ServiceReminder,
  StaffNotification,
  StockMovementEntry,
  ThemeMode,
  UserAccount,
  WarrantyClaim,
  WorkOrder,
  WorkshopSettings,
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
  managedUsers: UserAccount[];
  managedArticles: DeepEditorialArticle[];
  detailingServices: DetailingServiceItem[];
  workshopSettings: WorkshopSettings;
  motorcycles: Motorcycle[];
  reminders: ServiceReminder[];
  products: ProductItem[];
  bookings: BookingRecord[];
  workOrders: WorkOrder[];
  mechanicPointsLedger: MechanicPointEntry[];
  stockLedger: StockMovementEntry[];
  warrantyClaims: WarrantyClaim[];
  loyaltyPoints: number;
  loyaltyLedger: LoyaltyLedgerEntry[];
  vouchers: ActiveVoucher[];
  chatMessages: ChatMessage[];
  chatHandedOverToStaff: boolean;
  chatStatus: ChatSessionStatus;
  chatAssignedStaff: string | null;
  staffNotifications: StaffNotification[];
  auditLogs: AuditLogEntry[];
  reservations: PartReservation[];
  lastSync: string;
}

const STORAGE_KEY = "motocraft_state_v8";

function getDefaultState(): PersistedState {
  return {
    currentUserId: "usr-cust-1",
    theme: "dark",
    managedUsers: USER_ACCOUNTS,
    managedArticles: EDITORIAL_ARTICLES,
    detailingServices: INITIAL_DETAILING_SERVICES,
    workshopSettings: INITIAL_WORKSHOP_SETTINGS,
    motorcycles: INITIAL_MOTORCYCLES,
    reminders: INITIAL_REMINDERS,
    products: INITIAL_PRODUCTS,
    bookings: INITIAL_BOOKINGS,
    workOrders: INITIAL_WORK_ORDERS,
    mechanicPointsLedger: INITIAL_MECHANIC_POINTS,
    stockLedger: INITIAL_STOCK_LEDGER,
    warrantyClaims: INITIAL_WARRANTY_CLAIMS,
    loyaltyPoints: 2850,
    loyaltyLedger: INITIAL_LOYALTY_LEDGER,
    vouchers: INITIAL_VOUCHERS,
    chatMessages: INITIAL_CHAT_MESSAGES,
    chatHandedOverToStaff: false,
    chatStatus: "bot",
    chatAssignedStaff: null,
    staffNotifications: [],
    auditLogs: INITIAL_AUDIT_LOGS,
    reservations: INITIAL_BOOKINGS.flatMap((b) => b.reservedParts),
    lastSync: nowWibLabel(),
  };
}

async function syncServerSessionCookie(userId: string | null) {
  try {
    if (userId) {
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
    } else {
      await fetch("/api/auth/session", { method: "DELETE" });
    }
  } catch {
    // Graceful when offline
  }
}

interface MotocraftContextValue extends PersistedState {
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  serviceHistory: ServiceHistoryRecord[];
  chatConversations: ChatConversationSummary[];
  activeConversationId: string;
  activeConversation: ChatConversationSummary | null;
  selectedMechanicId: string;
  chatDbBacked: boolean;
  setActiveConversationId: (id: string) => void;
  connectMechanicChannel: (mechanicId: string) => Promise<void>;
  syncChatFromServer: (mechanicIdOverride?: string) => Promise<void>;
  toasts: ToastItem[];
  isOffline: boolean;
  pushToast: (tone: ToastItem["tone"], title: string, detail?: string) => void;
  dismissToast: (id: string) => void;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  signInAs: (userId: string) => void;
  signOut: () => void;
  updateCurrentProfile: (input: { fullName: string; phone: string; address: string }) => void;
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
  createDetailingBooking: (input: {
    serviceId: string;
    motorcycleId: string;
    scheduledDate: string;
    slotTime: string;
    notes: string;
  }) => { booking: BookingRecord; workOrder: WorkOrder } | null;
  updateDetailingService: (
    serviceId: string,
    patch: { priceMin: number; priceMax?: number; estimatedDuration: string; priceNote: string }
  ) => void;
  updateWorkshopSettings: (patch: Partial<WorkshopSettings>) => void;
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
  updateMechanicDocumentation: (workOrderId: string, findings: string, photoLabel?: string) => void;
  submitWorkOrderToQa: (workOrderId: string) => void;
  reviewQa: (workOrderId: string, approved: boolean, reworkReason?: string) => void;
  processPaymentAndHandover: (workOrderId: string, method: PaymentMethod) => void;
  submitWarrantyClaim: (invoiceNumber: string, symptom: string) => void;
  advanceWarrantyClaim: (claimId: string, nextStatus: WarrantyClaim["status"]) => void;
  redeemReward: (rewardId: string) => void;
  sendCustomerChat: (text: string, attachments?: ChatAttachment[]) => Promise<void>;
  retryCustomerChatMessage: (messageId: string) => Promise<void>;
  requestStaffHandover: (reason?: string, targetStaffId?: string, targetMake?: string) => Promise<void>;
  claimStaffChat: (conversationId?: string) => Promise<void>;
  resumeAiAutopilot: (conversationId?: string) => Promise<void>;
  escalateStaffChat: (targetStaffId: string, conversationId?: string) => Promise<void>;
  resolveStaffChat: (conversationId?: string) => Promise<void>;
  sendStaffReply: (text: string, attachments?: ChatAttachment[], conversationId?: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  adjustStock: (productId: string, deltaPhysical: number, reason: string) => void;
  updateCatalogProduct: (
    productId: string,
    patch: { price?: number; imageUrl?: string; physicalStock?: number }
  ) => Promise<boolean>;
  addCatalogProduct: (input: {
    sku: string;
    name: string;
    brand: string;
    category: string;
    subcategory: string;
    type: ProductItem["type"];
    featuredForMake: ProductItem["featuredForMake"];
    model: string;
    price: number;
    physicalStock: number;
    description: string;
    imageUrl?: string;
  }) => void;
  addManagedUser: (input: {
    fullName: string;
    email: string;
    phone: string;
    role: UserAccount["role"];
    department: string;
    jobTitle: string;
  }) => void;
  addManagedArticle: (input: {
    title: string;
    category: string;
    excerpt: string;
    body: string;
    safetyNote: string;
  }) => void;
}

const MotocraftContext = createContext<MotocraftContextValue | null>(null);

export function MotocraftProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(getDefaultState);
  const [chatConversations, setChatConversations] = useState<ChatConversationSummary[]>([]);
  const [selectedMechanicId, setSelectedMechanicId] = useState<string>("usr-mech-4");
  const [activeConversationId, setActiveConversationIdState] = useState<string>(
    "conv-usr-cust-1-usr-mech-4"
  );
  const [chatDbBacked, setChatDbBacked] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const hydratedRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const chatInFlightRef = useRef<boolean>(false);
  const selectedMechanicIdRef = useRef<string>("usr-mech-4");
  const activeConvIdRef = useRef<string>("conv-usr-cust-1-usr-mech-4");
  const syncInFlightRef = useRef<boolean>(false);

  const applyServerChatSnapshot = useCallback(
    (
      conversations: ChatConversationSummary[],
      notifications: StaffNotification[],
      dbBacked: boolean,
      preferredConvId?: string
    ) => {
      setChatDbBacked(dbBacked);
      setChatConversations(conversations);
      if (conversations.length === 0) return;

      const wantedId = preferredConvId || activeConvIdRef.current;
      const chosen =
        conversations.find((c) => c.id === wantedId) ??
        conversations[0];
      activeConvIdRef.current = chosen.id;
      setActiveConversationIdState(chosen.id);
      if (chosen.mechanicId) {
        selectedMechanicIdRef.current = chosen.mechanicId;
        setSelectedMechanicId(chosen.mechanicId);
      }

      setState((prev) => {
        // Preserve any locally queued failed messages not yet synced to DB
        const dbIds = new Set(chosen.messages.map((m) => m.id));
        const pendingFailed = prev.chatMessages.filter(
          (m) => m.deliveryStatus === "failed" && !dbIds.has(m.id)
        );
        const mergedMessages = [...chosen.messages, ...pendingFailed];
        const next: PersistedState = {
          ...prev,
          chatMessages: mergedMessages,
          chatStatus: chosen.status,
          chatHandedOverToStaff: chosen.aiAutopilotEnabled === false,
          chatAssignedStaff: chosen.assignedStaffName || `${chosen.mechanicName} – Mekanik Jati Motor Atelier`,
          staffNotifications: notifications.length > 0 || prev.currentUserId !== "usr-cust-1"
            ? notifications
            : prev.staffNotifications,
          lastSync: nowWibLabel(),
        };
        if (hydratedRef.current) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore quota
          }
        }
        return next;
      });
    },
    []
  );

  const syncChatFromServer = useCallback(
    async (mechanicIdOverride?: string) => {
      if (syncInFlightRef.current) return;
      syncInFlightRef.current = true;
      try {
        const mechParam = mechanicIdOverride || selectedMechanicIdRef.current;
        const url = mechParam
          ? `/api/chat/conversations?mechanicId=${encodeURIComponent(mechParam)}`
          : "/api/chat/conversations";
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.conversations)) {
          applyServerChatSnapshot(
            data.conversations as ChatConversationSummary[],
            Array.isArray(data.notifications) ? (data.notifications as StaffNotification[]) : [],
            Boolean(data.dbBacked)
          );
        }
      } catch {
        // Graceful offline fallback
      } finally {
        syncInFlightRef.current = false;
      }
    },
    [applyServerChatSnapshot]
  );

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

  const connectMechanicChannel = useCallback(
    async (mechanicId: string) => {
      const targetMech = state.managedUsers.find((u) => u.id === mechanicId);
      if (!targetMech) return;
      const customerId = state.currentUserId && state.managedUsers.find((u) => u.id === state.currentUserId)?.role === "customer"
        ? state.currentUserId
        : "usr-cust-1";
      const customerName =
        state.managedUsers.find((u) => u.id === customerId)?.fullName ?? "Bagas Pratama";
      const nextConvId = `conv-${customerId}-${targetMech.id}`;

      selectedMechanicIdRef.current = targetMech.id;
      setSelectedMechanicId(targetMech.id);
      activeConvIdRef.current = nextConvId;
      setActiveConversationIdState(nextConvId);

      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "connect_mechanic",
            mechanicId: targetMech.id,
            customerId,
            customerName,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.conversation) {
            const conv = data.conversation as ChatConversationSummary;
            setChatConversations((prev) => {
              const filtered = prev.filter((c) => c.id !== conv.id);
              return [conv, ...filtered];
            });
            setState((prev) => ({
              ...prev,
              chatMessages: conv.messages,
              chatStatus: conv.status,
              chatHandedOverToStaff: conv.aiAutopilotEnabled === false,
              chatAssignedStaff: conv.assignedStaffName || `${conv.mechanicName} – Mekanik Jati Motor Atelier`,
            }));
          }
          await syncChatFromServer(targetMech.id);
          pushToast(
            "success",
            `Terhubung ke ${targetMech.fullName}`,
            `Kanal Mekanik ${targetMech.specialtyMake || "Spesialis"} • Asisten AI Mekanik siap menjawab.`
          );
        }
      } catch {
        pushToast("error", "Koneksi terganggu", "Gagal beralih kanal mekanik saat ini.");
      }
    },
    [state.managedUsers, state.currentUserId, syncChatFromServer, pushToast]
  );

  const setActiveConversationId = useCallback(
    (id: string) => {
      activeConvIdRef.current = id;
      setActiveConversationIdState(id);
      const chosen = chatConversations.find((c) => c.id === id);
      if (chosen) {
        setState((prev) => ({
          ...prev,
          chatMessages: chosen.messages,
          chatStatus: chosen.status,
          chatHandedOverToStaff:
            chosen.status === "waiting_staff" || chosen.status === "in_progress",
          chatAssignedStaff: chosen.assignedStaffName,
        }));
      }
    },
    [chatConversations]
  );

  useEffect(() => {
    let initialUid: string | null = "usr-cust-1";
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        // Always ensure full catalog (336 items) is retained if storage was truncated
        const mergedProducts =
          parsed.products && parsed.products.length >= INITIAL_PRODUCTS.length
            ? parsed.products
            : INITIAL_PRODUCTS;
        initialUid = parsed.currentUserId !== undefined ? parsed.currentUserId : "usr-cust-1";
        setState((prev) => ({
          ...prev,
          ...parsed,
          products: mergedProducts,
          managedUsers:
            parsed.managedUsers && parsed.managedUsers.length >= USER_ACCOUNTS.length
              ? parsed.managedUsers
              : USER_ACCOUNTS,
          managedArticles:
            parsed.managedArticles && parsed.managedArticles.length >= EDITORIAL_ARTICLES.length
              ? parsed.managedArticles
              : EDITORIAL_ARTICLES,
          detailingServices:
            parsed.detailingServices &&
            parsed.detailingServices.length >= INITIAL_DETAILING_SERVICES.length
              ? parsed.detailingServices
              : INITIAL_DETAILING_SERVICES,
          workshopSettings: parsed.workshopSettings
            ? { ...INITIAL_WORKSHOP_SETTINGS, ...parsed.workshopSettings }
            : INITIAL_WORKSHOP_SETTINGS,
        }));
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
    void syncServerSessionCookie(initialUid).then(() => {
      void syncChatFromServer();
    });

    const handleOnline = () => {
      setIsOffline(false);
      void syncChatFromServer();
    };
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
        } else if (evt.data?.type === "CHAT_REFRESH") {
          void syncChatFromServer();
        }
      };
    }

    // Real-time Server-Sent Events subscription (bridges both local pub/sub & cross-lambda Postgres updates)
    let sse: EventSource | null = null;
    if (typeof EventSource !== "undefined") {
      try {
        sse = new EventSource("/api/chat/stream");
        const onLiveUpdate = () => {
          void syncChatFromServer();
        };
        sse.addEventListener("connected", onLiveUpdate);
        sse.addEventListener("message", onLiveUpdate);
        sse.addEventListener("meta", onLiveUpdate);
        sse.addEventListener("sync", onLiveUpdate);
      } catch {
        // graceful fallback to resilient interval below
      }
    }

    // Resilient background sync every 3s while tab is visible (guarantees delivery even across serverless instances or dropped SSE)
    const fallbackSyncInterval = setInterval(() => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        void syncChatFromServer();
      }
    }, 3000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(fallbackSyncInterval);
      channelRef.current?.close();
      sse?.close();
    };
  }, [syncChatFromServer]);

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

  const currentUser = state.managedUsers.find((u) => u.id === state.currentUserId) ?? null;
  const serviceHistory = deriveServiceHistoryFromWorkOrders(state.workOrders);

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
      const acc = state.managedUsers.find((u) => u.id === userId);
      if (!acc) return;
      void syncServerSessionCookie(acc.id).then(() => {
        if (acc.role === "customer") {
          const mechId = selectedMechanicIdRef.current || "usr-mech-4";
          activeConvIdRef.current = `conv-${acc.id}-${mechId}`;
          setActiveConversationIdState(`conv-${acc.id}-${mechId}`);
        }
        void syncChatFromServer();
      });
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
      pushToast("success", `Masuk sebagai ${acc.fullName}`, acc.jobTitle || "Akun Pelanggan Jati Motor Atelier");
    },
    [state.managedUsers, commitState, pushToast, syncChatFromServer]
  );

  const signOut = useCallback(() => {
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: "CLEAR_USER_CACHE" });
    }
    void syncServerSessionCookie(null);
    commitState((prev) => ({ ...prev, currentUserId: null }));
    pushToast("success", "Berhasil keluar", "Sesi dan cache data pengguna pada perangkat telah dibersihkan.");
  }, [commitState, pushToast]);

  const updateCurrentProfile = useCallback(
    (input: { fullName: string; phone: string; address: string }) => {
      if (!state.currentUserId) return;
      commitState((prev) => ({
        ...prev,
        managedUsers: prev.managedUsers.map((u) =>
          u.id === prev.currentUserId
            ? {
                ...u,
                fullName: input.fullName.trim() || u.fullName,
                displayName: input.fullName.trim() || u.displayName,
                phone: input.phone.trim() || u.phone,
                address: input.address.trim() || u.address,
              }
            : u
        ),
      }));
      pushToast("success", "Profil berhasil diperbarui", "Perubahan tersimpan pada akun Anda.");
    },
    [state.currentUserId, commitState, pushToast]
  );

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

  const createDetailingBooking = useCallback(
    (input: {
      serviceId: string;
      motorcycleId: string;
      scheduledDate: string;
      slotTime: string;
      notes: string;
    }): { booking: BookingRecord; workOrder: WorkOrder } | null => {
      const svc = state.detailingServices.find((s) => s.id === input.serviceId);
      const bike = state.motorcycles.find((m) => m.id === input.motorcycleId) ?? state.motorcycles[0];
      if (!svc || !bike) return null;

      const assignedStaff =
        state.managedUsers.find((u) => svc.assignedStaffIds.includes(u.id)) ??
        state.managedUsers.find((u) => u.staffCategory === "detailing");

      const num = Math.floor(500 + Math.random() * 450);
      const bookingNumber = `MC-DET-2026-0${num}`;
      const woNumber = `WO-DET-2026-0${num}`;
      const qrToken = `MC-QR-DET-${num}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      const booking: BookingRecord = {
        id: `bk-det-${Date.now()}`,
        bookingNumber,
        qrToken,
        customerId: currentUser?.id ?? "usr-cust-1",
        customerName: currentUser?.fullName ?? "Bagas Pratama",
        motorcycleId: bike.id,
        bikeLabel: `${bike.make} ${bike.model} ${bike.variant} (${bike.year})`,
        plateNumber: bike.plateNumber,
        serviceTypes: [svc.name],
        odometerAtBooking: bike.odometerKm,
        symptoms:
          input.notes.trim() ||
          `Permintaan layanan ${svc.name} (${svc.category}). Estimasi durasi: ${svc.estimatedDuration}.`,
        scheduledDate: input.scheduledDate,
        slotTime: input.slotTime,
        bayName: assignedStaff?.assignedBay || "Detailing Bay A",
        serviceCategory: "Detailing & Treatment",
        detailingServiceId: svc.id,
        status: "Pending Verifikasi",
        reservedParts: [],
      };

      const estAmount =
        svc.priceMax && svc.priceMode === "range"
          ? Math.round((svc.priceMin + svc.priceMax) / 2 / 5000) * 5000
          : svc.priceMin;

      const workOrder: WorkOrder = {
        id: `wo-det-${Date.now()}`,
        workOrderNumber: woNumber,
        bookingNumber,
        customerId: booking.customerId,
        customerName: booking.customerName,
        motorcycleId: bike.id,
        bikeLabel: booking.bikeLabel,
        plateNumber: bike.plateNumber,
        odometerKm: bike.odometerKm,
        bayName: booking.bayName,
        serviceCategory: "Detailing & Treatment",
        serviceTypeLabel: svc.name,
        detailingServiceName: svc.name,
        treatmentDetails: svc.highlights,
        assignedMechanicId: assignedStaff?.id,
        assignedMechanicName: assignedStaff?.fullName ?? "Bayu Nugroho",
        assignedByHead: "Hendra Wijaya",
        estimatedHours: Number((svc.estimatedMinutes / 60).toFixed(1)),
        createdAtLabel: nowWibLabel(),
        complaint: booking.symptoms,
        stageIndex: 4,
        timerRunning: false,
        elapsedMinutes: 0,
        inspectionFindings: `Inspeksi awal kondisi permukaan kendaraan untuk ${svc.name}. Harga estimasi awal menunggu konfirmasi persetujuan pelanggan sebelum pengerjaan dimulai.`,
        inspectionPhotos: [
          { label: `Inspeksi Awal — ${svc.name}`, url: svc.imageUrl, timestamp: nowWibLabel() },
        ],
        sopCode: `SOP-DET-${svc.id.toUpperCase()}`,
        sopRevision: "Rev. v1.4",
        sopStepsDone: [false, false, false, false],
        measurements: [
          { label: "Estimasi Durasi", value: svc.estimatedDuration, spec: svc.category },
        ],
        estimate: {
          revision: 1,
          status: "Awaiting Approval",
          validUntil: `${input.scheduledDate}, 17:00 WIB`,
          discountPercentLabor: 0,
          items: [
            {
              id: `det-est-${Date.now()}`,
              description: `Layanan ${svc.name} (${svc.category})`,
              type: "Jasa",
              qty: 1,
              unitPrice: estAmount,
              selected: true,
            },
          ],
          history: [
            {
              revision: 1,
              note: `Estimasi awal ${svc.name} dibuat — wajib konfirmasi harga final sebelum pengerjaan`,
              at: nowWibLabel(),
            },
          ],
        },
        qa: {
          autoChecks: [
            { label: "Checklist Detailing Studio", passed: false },
            { label: "Dokumentasi Foto Sebelum & Sesudah", passed: true },
            { label: "Persetujuan Harga Final Pelanggan", passed: false },
          ],
          humanChecks: [
            { label: "Inspeksi Kilau & Kerapian Pencahayaan Studio", checked: false },
            { label: "Cek Area Jok, Ban & Handgrip Bebas Residu Licin", checked: false },
          ],
          status: "Pending",
        },
      };

      commitState((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
        workOrders: [workOrder, ...prev.workOrders],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "DETAILING_BOOKING_CREATED",
            actorName: booking.customerName,
            actorRole: currentUser?.role ?? "customer",
            targetCode: bookingNumber,
            detail: `Booking ${svc.name} untuk ${bike.plateNumber} (${input.scheduledDate} ${input.slotTime}) → ${woNumber}.`,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast(
        "success",
        `Booking Detailing Berhasil (${bookingNumber})`,
        `${svc.name} terjadwal. Harga final akan dikonfirmasi bersama Anda sebelum pengerjaan dimulai.`
      );
      return { booking, workOrder };
    },
    [state.detailingServices, state.motorcycles, state.managedUsers, currentUser, commitState, pushToast]
  );

  const updateDetailingService = useCallback(
    (
      serviceId: string,
      patch: { priceMin: number; priceMax?: number; estimatedDuration: string; priceNote: string }
    ) => {
      if (!currentUser || !hasPermission(currentUser.role, "admin.services")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin atau Owner yang dapat mengubah tarif detailing.");
        return;
      }
      const target = state.detailingServices.find((s) => s.id === serviceId);
      if (!target) return;

      void fetch("/api/services/detailing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: serviceId,
          priceMin: patch.priceMin,
          priceMax: patch.priceMax ?? null,
          estimatedDuration: patch.estimatedDuration,
          priceNote: patch.priceNote,
        }),
      }).catch(() => {});

      commitState((prev) => ({
        ...prev,
        detailingServices: prev.detailingServices.map((s) =>
          s.id === serviceId
            ? {
                ...s,
                priceMin: patch.priceMin,
                priceMax: patch.priceMax,
                estimatedDuration: patch.estimatedDuration,
                priceNote: patch.priceNote,
              }
            : s
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "DETAILING_PRICE_UPDATED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: target.slug,
            detail: `Tarif ${target.name} diperbarui (mulai Rp${patch.priceMin.toLocaleString("id-ID")}).`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", "Tarif layanan detailing diperbarui", target.name);
    },
    [currentUser, state.detailingServices, commitState, pushToast]
  );

  const updateWorkshopSettings = useCallback(
    (patch: Partial<WorkshopSettings>) => {
      if (!currentUser || !hasPermission(currentUser.role, "admin.services")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin atau Owner yang dapat mengubah pengaturan sistem.");
        return;
      }
      void fetch("/api/settings/whatsapp", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }).catch(() => {});

      commitState((prev) => ({
        ...prev,
        workshopSettings: {
          ...prev.workshopSettings,
          ...patch,
          updatedAt: nowWibLabel(),
          updatedBy: currentUser.fullName,
        },
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "WORKSHOP_SETTINGS_UPDATED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: "SETTINGS",
            detail: `Pengaturan komunikasi/WhatsApp resmi diperbarui oleh ${currentUser.fullName}.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", "Pengaturan Bengkel Tersimpan", "Perubahan langsung aktif pada halaman publik & widget komunikasi.");
    },
    [currentUser, commitState, pushToast]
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
                    "/images/motocraft/ducati_panigale_v4_hero.jpg",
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
      const mech = state.managedUsers.find((u) => u.id === mechanicId && u.role === "mechanic");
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
            detail: `Menugaskan ${mech.fullName} berdasarkan kompetensi & beban jam kerja.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", `${mech.fullName} ditugaskan ke ${wo.workOrderNumber}`, "Work Order tampil di Workbench Mekanik.");
    },
    [currentUser, state.managedUsers, state.workOrders, commitState, pushToast]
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
                      ? "Pelanggan meminta klarifikasi estimasi"
                      : "Pelanggan menolak pekerjaan tambahan",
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
      if (!currentUser || !hasPermission(currentUser.role, "wo.execute_assigned")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Mekanik atau Kepala Mekanik yang dapat mengisi checklist SOP.");
        return;
      }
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
    [currentUser, commitState, pushToast]
  );

  const toggleWorkTimer = useCallback(
    (workOrderId: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "wo.execute_assigned")) return;
      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) =>
          w.id === workOrderId
            ? { ...w, timerRunning: !w.timerRunning, elapsedMinutes: w.elapsedMinutes + 1 }
            : w
        ),
      }));
    },
    [currentUser, commitState]
  );

  const updateMechanicDocumentation = useCallback(
    (workOrderId: string, findings: string, photoLabel?: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "wo.execute_assigned")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Mekanik yang ditugaskan yang dapat menyimpan catatan pemeriksaan.");
        return;
      }
      const wo = state.workOrders.find((w) => w.id === workOrderId);
      if (!wo) return;
      if (currentUser.role === "mechanic" && wo.assignedMechanicId !== currentUser.id) {
        pushToast("error", "Kepemilikan Data (RBAC)", "Anda hanya dapat memperbarui Work Order yang ditugaskan kepada Anda.");
        return;
      }
      commitState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((w) => {
          if (w.id !== workOrderId) return w;
          const extraPhoto = photoLabel?.trim()
            ? [
                ...w.inspectionPhotos,
                {
                  label: photoLabel.trim(),
                  url: "/images/motocraft/workshop_service.jpg",
                  timestamp: nowWibLabel(),
                },
              ]
            : w.inspectionPhotos;
          return {
            ...w,
            inspectionFindings: findings.trim() || w.inspectionFindings,
            inspectionPhotos: extraPhoto,
          };
        }),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "MECHANIC_DOC_UPDATED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: wo.workOrderNumber,
            detail: photoLabel ? `Dokumentasi teknis & foto '${photoLabel}' disimpan.` : "Hasil pemeriksaan & tindakan perbaikan diperbarui.",
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", "Dokumentasi Pengerjaan Disimpan", `${wo.workOrderNumber} diperbarui.`);
    },
    [currentUser, state.workOrders, commitState, pushToast]
  );

  const submitWorkOrderToQa = useCallback(
    (workOrderId: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "wo.execute_assigned")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Mekanik pelaksana yang dapat mengirim Work Order ke QA.");
        return;
      }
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
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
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

      if (wo.assignedMechanicId === currentUser.id && currentUser.role !== "owner") {
        pushToast("error", "Pemisahan Tugas (RBAC)", "Mekanik tidak diperbolehkan menyetujui QA akhir pekerjaannya sendiri.");
        return;
      }

      const totals = calcEstimateTotals(wo.estimate.items, wo.estimate.discountPercentLabor);
      const isDetailing = wo.serviceCategory === "Detailing & Treatment";
      const invNumber = isDetailing
        ? `INV-DET-${wo.workOrderNumber.replace(/^WO-(DET-)?/, "")}`
        : `INV-MC-${wo.workOrderNumber.replace("WO-", "")}`;
      const mechRewardPts = 120;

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
                invoiceCategory: isDetailing
                  ? "Layanan Detailing & Treatment"
                  : "Servis Mekanikal & Spare Part",
                serviceName: isDetailing
                  ? w.detailingServiceName || w.serviceTypeLabel
                  : undefined,
                treatmentDetails: isDetailing ? w.treatmentDetails : undefined,
                estimatedDurationLabel: isDetailing
                  ? `Est. ${w.estimatedHours} Jam`
                  : undefined,
                actualDurationLabel: isDetailing
                  ? `${Math.max(60, w.elapsedMinutes || Math.round(w.estimatedHours * 60))} Menit`
                  : undefined,
                customerId: w.customerId,
                customerName: w.customerName,
                bikeLabel: w.bikeLabel,
                plateNumber: w.plateNumber,
                odometerKm: w.odometerKm,
                mechanicName: w.assignedMechanicName ?? "Rizky Al-Habsyi",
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
        mechanicPointsLedger:
          approved && wo.assignedMechanicId
            ? [
                {
                  id: `mp-${Date.now()}`,
                  mechanicId: wo.assignedMechanicId,
                  date: "28 Des 2026",
                  workOrderNumber: wo.workOrderNumber,
                  bikeLabel: wo.bikeLabel,
                  qaFirstPass: wo.qa.status !== "Rejected (Rework)",
                  pointsEarned: mechRewardPts,
                  note: `Lulus QA 2-Lapis oleh ${currentUser.fullName}.`,
                },
                ...prev.mechanicPointsLedger,
              ]
            : prev.mechanicPointsLedger,
        managedUsers:
          approved && wo.assignedMechanicId
            ? prev.managedUsers.map((u) =>
                u.id === wo.assignedMechanicId
                  ? { ...u, mechanicPoints: (u.mechanicPoints ?? 0) + mechRewardPts }
                  : u
              )
            : prev.managedUsers,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: approved ? "QA_APPROVED" : "QA_REJECTED_REWORK",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: wo.workOrderNumber,
            detail: approved
              ? `QA 2-Lapis lulus; tagihan ${invNumber} dikirim ke Kasir/POS; +${mechRewardPts} poin mekanik.`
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

  const requestStaffHandover = useCallback(
    async (reason?: string, targetStaffId?: string, targetMake?: string) => {
      const customerName = currentUser?.fullName ?? "Bagas Pratama";
      const customerId = currentUser?.id ?? "usr-cust-1";
      const mechId = targetStaffId || selectedMechanicIdRef.current || "usr-mech-4";
      const convId = activeConvIdRef.current || `conv-${customerId}-${mechId}`;
      const lastCustomerMsg =
        [...state.chatMessages].reverse().find((m) => m.senderType === "customer")?.text ||
        reason ||
        "Pelanggan meminta penanganan langsung dari mekanik.";

      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "request_mechanic",
            conversationId: convId,
            customerId,
            customerName,
            mechanicId: mechId,
            targetStaffId: mechId,
            reason: lastCustomerMsg.slice(0, 140),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.conversation) {
            channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
            await syncChatFromServer();
          }
          pushToast(
            "success",
            `Notifikasi terkirim ke ${data.conversation?.mechanicName || "Mekanik"}`,
            "Mekanik mendapat notifikasi prioritas; Asisten AI Mekanik tetap siaga hingga mekanik mengambil alih."
          );
          return;
        }
      } catch {
        // Offline fallback below
      }

      const sysMsg: ChatMessage = {
        id: `sys-${Date.now()}`,
        conversationId: convId,
        senderType: "system",
        senderSource: "system",
        senderName: "Jati Motor Atelier",
        text: `Permintaan penanganan langsung dicatat. Pesan akan tersinkron otomatis saat koneksi stabil.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };
      commitState((prev) => ({
        ...prev,
        chatStatus: "waiting_staff",
        chatMessages: [...prev.chatMessages, sysMsg],
      }));
    },
    [currentUser, state.chatMessages, commitState, pushToast, syncChatFromServer]
  );

  const sendCustomerChat = useCallback(
    async (text: string, attachments: ChatAttachment[] = []) => {
      const trimmed = text.trim();
      if ((!trimmed && attachments.length === 0) || chatInFlightRef.current) return;
      chatInFlightRef.current = true;
      const customerName = currentUser?.fullName ?? "Bagas Pratama";
      const customerId =
        currentUser?.role === "customer" ? currentUser.id : "usr-cust-1";
      const mechId = selectedMechanicIdRef.current || "usr-mech-4";
      const convId = activeConvIdRef.current.startsWith(`conv-${customerId}-`)
        ? activeConvIdRef.current
        : `conv-${customerId}-${mechId}`;
      const displayText =
        trimmed ||
        `Mengirim ${attachments.length} lampiran (${attachments.map((a) => a.fileName).join(", ")})`;

      const idempotencyKey = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const userMsgId = `msg-cust-${idempotencyKey}`;
      const userMsg: ChatMessage = {
        id: userMsgId,
        conversationId: convId,
        senderId: customerId,
        senderType: "customer",
        senderSource: "customer",
        senderName: customerName,
        senderRoleLabel: "Pelanggan",
        text: displayText,
        attachments: attachments.length ? attachments : undefined,
        timestamp: nowTimeWib(),
        deliveryStatus: "sending",
        read: false,
      };

      const seenProductIds = Array.from(
        new Set(
          state.chatMessages.flatMap((m) => [
            ...(m.oemProducts ?? []).map((p) => p.id),
            ...(m.aftermarketProducts ?? []).map((p) => p.id),
            ...(m.products ?? []).map((p) => p.id),
          ])
        )
      );

      // Optimistic local append with status "sending"
      commitState((prev) => ({
        ...prev,
        chatMessages: [...prev.chatMessages, userMsg],
      }));

      // Single atomic backend pipeline:
      // 1) Persists customer message in Neon Postgres
      // 2) Notifies connected mechanic in real time
      // 3) If AI autopilot is active (mechanic has not taken over), backend runs AI Assistant
      //    and persists the response under the connected mechanic's profile with "Asisten AI Mekanik"!
      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "send_customer",
            conversationId: convId,
            customerId,
            customerName,
            mechanicId: mechId,
            idempotencyKey,
            seenProductIds,
            message: { ...userMsg, deliveryStatus: "delivered" },
          }),
        });
        if (!res.ok) throw new Error("Send customer message failed");
        const data = await res.json();

        if (data.conversation) {
          const updatedConv = data.conversation as ChatConversationSummary;
          activeConvIdRef.current = updatedConv.id;
          setActiveConversationIdState(updatedConv.id);
          setChatConversations((prev) => {
            const filtered = prev.filter((c) => c.id !== updatedConv.id);
            return [updatedConv, ...filtered];
          });
          commitState((prev) => ({
            ...prev,
            chatMessages: updatedConv.messages,
            chatStatus: updatedConv.status,
            chatHandedOverToStaff: updatedConv.aiAutopilotEnabled === false,
            chatAssignedStaff:
              updatedConv.assignedStaffName || `${updatedConv.mechanicName} – Mekanik Jati Motor Atelier`,
          }));
        }

        channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
        await syncChatFromServer(mechId);
      } catch {
        commitState((prev) => ({
          ...prev,
          chatMessages: prev.chatMessages.map((m) =>
            m.id === userMsgId
              ? { ...m, deliveryStatus: "failed" as const, failedRetryPayload: displayText }
              : m
          ),
        }));
        pushToast(
          "error",
          "Pesan tertunda (koneksi terganggu)",
          "Pesan tersimpan lokal — tekan 'Coba Kirim Ulang' atau tunggu koneksi tersambung."
        );
      } finally {
        chatInFlightRef.current = false;
      }
    },
    [currentUser, state.chatMessages, commitState, pushToast, syncChatFromServer]
  );

  const retryCustomerChatMessage = useCallback(
    async (messageId: string) => {
      const target = state.chatMessages.find((m) => m.id === messageId);
      if (!target) return;
      const retryText = target.failedRetryPayload || target.text;
      // Remove failed local placeholder before cleanly resending through the full DB pipeline
      commitState((prev) => ({
        ...prev,
        chatMessages: prev.chatMessages.filter((m) => m.id !== messageId),
      }));
      await sendCustomerChat(retryText, target.attachments ?? []);
    },
    [state.chatMessages, commitState, sendCustomerChat]
  );

  const claimStaffChat = useCallback(
    async (conversationId?: string) => {
      const targetConvId = conversationId || activeConvIdRef.current || "conv-usr-cust-1-usr-mech-4";
      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "takeover",
            conversationId: targetConvId,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          pushToast("error", "Gagal mengambil alih percakapan", err.error || "Periksa sesi login staf Anda.");
          return;
        }
        channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
        await syncChatFromServer();
        pushToast(
          "success",
          "Percakapan diambil alih secara langsung",
          "Asisten AI Mekanik dijeda otomatis agar balasan Anda tidak bertabrakan dengan AI."
        );
      } catch {
        pushToast("error", "Koneksi terganggu", "Gagal menghubungi server chat.");
      }
    },
    [pushToast, syncChatFromServer]
  );

  const resumeAiAutopilot = useCallback(
    async (conversationId?: string) => {
      const targetConvId = conversationId || activeConvIdRef.current || "conv-usr-cust-1-usr-mech-4";
      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "resume_ai",
            conversationId: targetConvId,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          pushToast("error", "Gagal mengaktifkan kembali AI", err.error || "Periksa hak akses Anda.");
          return;
        }
        channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
        await syncChatFromServer();
        pushToast(
          "success",
          "Asisten AI Mekanik diaktifkan kembali",
          "Pertanyaan pelanggan berikutnya akan dijawab otomatis melalui akun mekanik Anda."
        );
      } catch {
        pushToast("error", "Koneksi terganggu", "Gagal menghubungi server chat.");
      }
    },
    [pushToast, syncChatFromServer]
  );

  const escalateStaffChat = useCallback(
    async (targetStaffId: string, conversationId?: string) => {
      const targetConvId = conversationId || activeConvIdRef.current || "conv-usr-cust-1-usr-mech-4";
      const target = state.managedUsers.find((u) => u.id === targetStaffId);
      if (!target) return;
      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "escalate",
            conversationId: targetConvId,
            targetStaffId,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          pushToast("error", "Gagal mengalihkan percakapan", err.error || "Coba lagi.");
          return;
        }
        channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
        await syncChatFromServer();
        pushToast(
          "success",
          `Percakapan dialihkan ke ${target.fullName}`,
          "Notifikasi real-time telah diteruskan ke mekanik/staf aktif tujuan."
        );
      } catch {
        pushToast("error", "Koneksi terganggu", "Gagal mengalihkan percakapan.");
      }
    },
    [state.managedUsers, pushToast, syncChatFromServer]
  );

  const resolveStaffChat = useCallback(
    async (conversationId?: string) => {
      const targetConvId = conversationId || activeConvIdRef.current || "conv-usr-cust-1-usr-mech-4";
      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "resolve",
            conversationId: targetConvId,
          }),
        });
        if (!res.ok) return;
        channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
        await syncChatFromServer();
        pushToast("success", "Percakapan ditandai Selesai", "Riwayat tetap tersimpan aman di database.");
      } catch {
        pushToast("error", "Koneksi terganggu", "Gagal menandai percakapan selesai.");
      }
    },
    [pushToast, syncChatFromServer]
  );

  const sendStaffReply = useCallback(
    async (text: string, attachments: ChatAttachment[] = [], conversationId?: string) => {
      const trimmed = text.trim();
      if (!trimmed && attachments.length === 0) return;
      const targetConvId = conversationId || activeConvIdRef.current || "conv-usr-cust-1-usr-mech-4";
      const staffName = currentUser?.fullName ?? "Dimas Saputra";
      const roleLabel =
        currentUser?.role === "mechanic"
          ? `Mekanik ${currentUser.specialtyMake || "Spesialis"}`
          : currentUser?.role === "head_mechanic"
          ? "Kepala Mekanik"
          : "Admin Operasional";
      const displayText =
        trimmed ||
        `Mengirim ${attachments.length} lampiran dokumentasi (${attachments.map((a) => a.fileName).join(", ")})`;

      const staffMsg: ChatMessage = {
        id: `stf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        conversationId: targetConvId,
        senderId: currentUser?.id,
        senderType: "staff",
        senderName: staffName,
        senderRoleLabel: roleLabel,
        text: displayText,
        attachments: attachments.length ? attachments : undefined,
        timestamp: nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };

      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "send_staff",
            conversationId: targetConvId,
            message: staffMsg,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          pushToast("error", "Gagal mengirim balasan", err.error || "Periksa hak akses staf Anda.");
          return;
        }
        channelRef.current?.postMessage({ type: "CHAT_REFRESH" });
        await syncChatFromServer();
      } catch {
        pushToast("error", "Koneksi terganggu", "Balasan gagal tersimpan ke database. Silakan coba kembali.");
      }
    },
    [currentUser, pushToast, syncChatFromServer]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      void fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_notifications_read", notificationId: id }),
      }).catch(() => {});
      commitState((prev) => ({
        ...prev,
        staffNotifications: prev.staffNotifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      }));
    },
    [commitState]
  );

  const markAllNotificationsRead = useCallback(() => {
    void fetch("/api/chat/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_notifications_read" }),
    }).catch(() => {});
    commitState((prev) => ({
      ...prev,
      staffNotifications: prev.staffNotifications.map((n) => ({ ...n, read: true })),
    }));
  }, [commitState]);

  const adjustStock = useCallback(
    (productId: string, deltaPhysical: number, reason: string) => {
      if (!currentUser || !hasPermission(currentUser.role, "inventory.manage")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin Operasional atau Owner yang dapat menyesuaikan stok.");
        return;
      }
      const p = state.products.find((x) => x.id === productId);
      if (!p) return;
      const nextPhys = p.physicalStock + deltaPhysical;
      if (nextPhys < p.reservedStock + p.allocatedStock) {
        pushToast("error", "Penyesuaian ditolak", "Stok fisik tidak boleh lebih kecil dari stok yang sedang direservasi.");
        return;
      }
      void fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: p.id,
          deltaPhysical,
          reason: reason || "ADJ-MANUAL",
        }),
      }).catch(() => {});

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
      pushToast("success", `Stok ${p.sku} diperbarui`, `Fisik saat ini: ${nextPhys} unit (sinkron ke Live Chat).`);
    },
    [currentUser, state.products, commitState, pushToast]
  );

  const updateCatalogProduct = useCallback(
    async (
      productId: string,
      patch: { price?: number; imageUrl?: string; physicalStock?: number }
    ): Promise<boolean> => {
      if (!currentUser || !hasPermission(currentUser.role, "inventory.manage")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin Operasional atau Owner yang dapat memperbarui produk.");
        return false;
      }
      const target = state.products.find((x) => x.id === productId);
      if (!target) return false;

      if (patch.imageUrl !== undefined && patch.imageUrl.trim()) {
        const cleanUrl = patch.imageUrl.trim();
        const duplicate = state.products.find(
          (other) => other.id !== target.id && other.imageUrl.trim() === cleanUrl
        );
        if (duplicate) {
          pushToast(
            "error",
            "Foto duplikat ditolak",
            `URL foto sudah dipakai oleh ${duplicate.sku} (${duplicate.name}). Gunakan foto produk unik.`
          );
          return false;
        }
      }

      try {
        const res = await fetch("/api/inventory", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: target.id,
            price: patch.price,
            imageUrl: patch.imageUrl,
            physicalStock: patch.physicalStock,
            reason: "ADMIN-CATALOG-UPDATE",
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          pushToast("error", "Gagal memperbarui produk", err.error || "Periksa data yang dimasukkan.");
          return false;
        }
      } catch {
        // Offline fallback updates local state cleanly
      }

      commitState((prev) => ({
        ...prev,
        products: prev.products.map((x) => {
          if (x.id !== productId) return x;
          const nextImg = patch.imageUrl !== undefined ? patch.imageUrl.trim() : x.imageUrl;
          return {
            ...x,
            price: patch.price !== undefined ? patch.price : x.price,
            physicalStock:
              patch.physicalStock !== undefined ? patch.physicalStock : x.physicalStock,
            imageUrl: nextImg,
            needsProductPhoto: !nextImg,
          };
        }),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "CATALOG_PRODUCT_UPDATED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: target.sku,
            detail: `Memperbarui harga/foto/stok SKU ${target.sku} (otomatis sinkron ke Katalog & Live Chat).`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast(
        "success",
        `SKU ${target.sku} diperbarui`,
        "Perubahan otomatis tercermin pada Katalog Utama dan rekomendasi Live Chat."
      );
      return true;
    },
    [currentUser, state.products, commitState, pushToast]
  );

  const addCatalogProduct = useCallback(
    (input: {
      sku: string;
      name: string;
      brand: string;
      category: string;
      subcategory: string;
      type: ProductItem["type"];
      featuredForMake: ProductItem["featuredForMake"];
      model: string;
      price: number;
      physicalStock: number;
      description: string;
      imageUrl?: string;
    }) => {
      if (!currentUser || !hasPermission(currentUser.role, "admin.catalog")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin atau Owner yang berwenang menambah katalog produk.");
        return;
      }
      const cleanImg = (input.imageUrl || "").trim();
      if (cleanImg) {
        const dup = state.products.find((other) => other.imageUrl.trim() === cleanImg);
        if (dup) {
          pushToast(
            "error",
            "Foto duplikat ditolak",
            `Foto sudah digunakan oleh ${dup.sku}. Kosongkan sementara atau gunakan file foto produk unik.`
          );
          return;
        }
      }
      const created: ProductItem = {
        id: `prd-custom-${Date.now()}`,
        sku: input.sku.toUpperCase(),
        name: input.name,
        brand: input.brand,
        featuredForMake: input.featuredForMake,
        category: input.category,
        subcategory: input.subcategory || "Umum",
        type: input.type,
        price: input.price,
        imageUrl: cleanImg,
        needsProductPhoto: !cleanImg,
        description: input.description,
        specs: [`Produsen: ${input.brand}`, `Kompatibilitas utama: ${input.featuredForMake} ${input.model}`],
        warrantyLabel: "Garansi Resmi Bengkel & Distributor",
        warehouseBin: "RAK-ADM-01",
        physicalStock: input.physicalStock,
        reservedStock: 0,
        allocatedStock: 0,
        reorderLevel: 2,
        safetyCritical: input.category === "Brake System" || input.category === "Wheels & Tires",
        fitments: [
          {
            make: input.featuredForMake,
            model: input.model,
            yearFrom: 2021,
            yearTo: 2025,
            state: "Exact Fit",
            reviewer: currentUser.fullName,
            verifiedAt: "2026-12-28",
          },
        ],
      };

      void fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          ...input,
          imageUrl: cleanImg,
        }),
      }).catch(() => {});

      commitState((prev) => ({
        ...prev,
        products: [created, ...prev.products],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "CATALOG_PRODUCT_ADDED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: created.sku,
            detail: `Menambahkan produk ${created.name} (${created.type}).`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", "Produk ditambahkan ke katalog", `${created.sku} — ${created.name}`);
    },
    [currentUser, state.products, commitState, pushToast]
  );

  const addManagedUser = useCallback(
    (input: {
      fullName: string;
      email: string;
      phone: string;
      role: UserAccount["role"];
      department: string;
      jobTitle: string;
    }) => {
      if (!currentUser || !hasPermission(currentUser.role, "admin.users")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin atau Owner yang dapat menambahkan pengguna.");
        return;
      }
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        fullName: input.fullName,
        displayName: input.fullName,
        email: input.email,
        phone: input.phone,
        address: "Jati Motor Atelier • Jakarta Selatan",
        role: input.role,
        department: input.department,
        jobTitle: input.jobTitle,
      };
      commitState((prev) => ({
        ...prev,
        managedUsers: [...prev.managedUsers, newUser],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "USER_CREATED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: newUser.email,
            detail: `Menambahkan pengguna ${newUser.fullName} (role: ${newUser.role}).`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", "Pengguna baru ditambahkan", `${newUser.fullName} (${newUser.role})`);
    },
    [currentUser, commitState, pushToast]
  );

  const addManagedArticle = useCallback(
    (input: {
      title: string;
      category: string;
      excerpt: string;
      body: string;
      safetyNote: string;
    }) => {
      if (!currentUser || !hasPermission(currentUser.role, "admin.articles")) {
        pushToast("error", "Akses ditolak (RBAC)", "Hanya Admin atau Owner yang dapat mengelola artikel.");
        return;
      }
      const slug = input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const art: DeepEditorialArticle = {
        id: `art-${Date.now()}`,
        slug: slug || `artikel-${Date.now()}`,
        title: input.title,
        category: input.category,
        readingTime: "6 mnt baca",
        publishedAt: "28 Des 2026",
        editorName: currentUser.fullName,
        coverImage: "/images/motocraft/workshop_garage.jpg",
        excerpt: input.excerpt,
        intro: [input.excerpt],
        sections: [{ heading: "Pembahasan Teknis Utama", body: input.body }],
        checklist: ["Lakukan inspeksi berkala sesuai buku panduan pabrikan model kendaraan Anda."],
        safetyNote: input.safetyNote || "Konsultasikan gejala kritis secara langsung dengan teknisi bengkel.",
        conclusion: "Perawatan terjadwal menjaga keamanan dan usia pakai komponen motor Anda.",
      };
      commitState((prev) => ({
        ...prev,
        managedArticles: [art, ...prev.managedArticles],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowWibLabel(),
            action: "ARTICLE_PUBLISHED",
            actorName: currentUser.fullName,
            actorRole: currentUser.role,
            targetCode: art.slug,
            detail: `Menerbitkan artikel '${art.title}'.`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast("success", "Artikel baru diterbitkan", art.title);
    },
    [currentUser, commitState, pushToast]
  );

  const activeConversation =
    chatConversations.find((c) => c.id === activeConversationId) ??
    chatConversations[0] ??
    null;

  return (
    <MotocraftContext.Provider
      value={{
        ...state,
        currentUser,
        accounts: state.managedUsers,
        serviceHistory,
        chatConversations,
        activeConversationId,
        activeConversation,
        selectedMechanicId,
        chatDbBacked,
        setActiveConversationId,
        connectMechanicChannel,
        syncChatFromServer,
        toasts,
        isOffline,
        pushToast,
        dismissToast,
        setTheme,
        toggleTheme,
        signInAs,
        signOut,
        updateCurrentProfile,
        addMotorcycle,
        updateOdometer,
        reserveProduct,
        createBooking,
        createDetailingBooking,
        updateDetailingService,
        updateWorkshopSettings,
        verifyBooking,
        checkInVehicleAndCreateWO,
        assignMechanic,
        toggleEstimateItem,
        respondEstimate,
        toggleSopStep,
        toggleWorkTimer,
        updateMechanicDocumentation,
        submitWorkOrderToQa,
        reviewQa,
        processPaymentAndHandover,
        submitWarrantyClaim,
        advanceWarrantyClaim,
        redeemReward,
        sendCustomerChat,
        retryCustomerChatMessage,
        requestStaffHandover,
        claimStaffChat,
        resumeAiAutopilot,
        escalateStaffChat,
        resolveStaffChat,
        sendStaffReply,
        markNotificationRead,
        markAllNotificationsRead,
        adjustStock,
        updateCatalogProduct,
        addCatalogProduct,
        addManagedUser,
        addManagedArticle,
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
