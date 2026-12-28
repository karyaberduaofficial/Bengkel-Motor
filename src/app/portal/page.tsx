"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Award,
  Bike,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Home,
  LogOut,
  MessageSquare,
  Moon,
  Package,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { RoleGuard } from "@/components/RoleGuard";
import { useMotocraft } from "@/lib/store";
import {
  APPENDIX_A_COMPLETION_MESSAGE,
  REWARD_CATALOG,
  SERVICE_STAGES,
} from "@/data/motocraft-data";
import { calcEstimateTotals, formatIdr, formatNumber, getAvailableStock } from "@/lib/format";

type PortalTab =
  | "dashboard"
  | "booking"
  | "tracking"
  | "passport"
  | "loyalty"
  | "chat"
  | "profil";

function CustomerPortalInner() {
  const searchParams = useSearchParams();
  const tabParam = (searchParams.get("tab") as PortalTab | null) || "dashboard";
  const [activeTab, setActiveTab] = useState<PortalTab>(tabParam);

  useEffect(() => {
    if (tabParam) setActiveTab(tabParam);
  }, [tabParam]);

  const {
    currentUser,
    theme,
    toggleTheme,
    signOut,
    updateCurrentProfile,
    motorcycles,
    reminders,
    bookings,
    workOrders,
    products,
    reservations,
    warrantyClaims,
    loyaltyPoints,
    loyaltyLedger,
    vouchers,
    chatMessages,
    chatHandedOverToStaff,
    addMotorcycle,
    updateOdometer,
    createBooking,
    toggleEstimateItem,
    respondEstimate,
    submitWarrantyClaim,
    redeemReward,
    sendCustomerChat,
    requestStaffHandover,
  } = useMotocraft();

  // Strict Data Ownership Scoping for Customer Portal (Requirement 10A)
  const myMotorcycles = currentUser
    ? motorcycles.filter((m) => m.ownerId === currentUser.id)
    : [];
  const myBookings = currentUser
    ? bookings.filter((b) => b.customerId === currentUser.id)
    : [];
  const myWorkOrders = currentUser
    ? workOrders.filter((w) => w.customerId === currentUser.id)
    : [];
  const myWarrantyClaims = currentUser
    ? warrantyClaims.filter((c) => c.customerName === currentUser.fullName)
    : [];

  // Profile editable form state
  const [profName, setProfName] = useState(currentUser?.fullName || "Bagas Pratama");
  const [profPhone, setProfPhone] = useState(currentUser?.phone || "+62 812-8810-9810");
  const [profAddress, setProfAddress] = useState(currentUser?.address || "Jakarta Selatan");

  // Add motorcycle mini-form state
  const [showAddBike, setShowAddBike] = useState(false);
  const [newBikeMake, setNewBikeMake] = useState<"Ducati" | "BMW Motorrad" | "Kawasaki" | "Aprilia">("Aprilia");
  const [newBikeModel, setNewBikeModel] = useState("RSV4");
  const [newBikeVariant, setNewBikeVariant] = useState("Factory");
  const [newBikeYear, setNewBikeYear] = useState(2024);
  const [newBikePlate, setNewBikePlate] = useState("");
  const [newBikeKm, setNewBikeKm] = useState(2500);

  // Booking form state (NO mechanic selection per PRD Core Business Rule #1!)
  const [bkMotoId, setBkMotoId] = useState(myMotorcycles[0]?.id || "moto-1");
  const [bkServices, setBkServices] = useState<string[]>([
    "Servis Berkala 10.000 KM",
    "Inspeksi Sistem Rem Depan",
  ]);
  const [bkOdo, setBkOdo] = useState(8340);
  const [bkSymptoms, setBkSymptoms] = useState(
    "Mohon inspeksi menyeluruh sistem rem depan dan penggantian oli mesin sesuai standar pabrikan."
  );
  const [bkDate, setBkDate] = useState("2026-12-30");
  const [bkSlot, setBkSlot] = useState("09:00 WIB");
  const [bkProducts, setBkProducts] = useState<string[]>([products[0]?.id || "prd-1"]);
  const [latestBookingId, setLatestBookingId] = useState<string>(myBookings[0]?.id || "");

  // Warranty form state
  const [wrtInvoice, setWrtInvoice] = useState(
    myWorkOrders.find((w) => w.invoice?.paymentStatus === "Paid")?.invoice?.invoiceNumber ||
      "INV-MC-2026-0315"
  );
  const [wrtSymptom, setWrtSymptom] = useState("");

  // Chat input state
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  const activeWorkOrder = myWorkOrders[0];
  const latestBooking =
    myBookings.find((b) => b.id === latestBookingId) ?? myBookings[0];
  const paidWorkOrders = myWorkOrders.filter((w) => w.invoice?.paymentStatus === "Paid");
  const estTotals = activeWorkOrder
    ? calcEstimateTotals(
        activeWorkOrder.estimate.items,
        activeWorkOrder.estimate.discountPercentLabor
      )
    : null;

  const loyaltyTier = loyaltyPoints >= 5000 ? "GOLD" : loyaltyPoints >= 1500 ? "SILVER" : "BRONZE";
  const progressToGold = Math.min(100, Math.round((loyaltyPoints / 5000) * 100));

  const NAV_ITEMS: { id: PortalTab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard & Garasi", icon: <Home className="w-4 h-4" /> },
    { id: "booking", label: "Booking & QR Check-In", icon: <Calendar className="w-4 h-4" /> },
    { id: "tracking", label: "Tracking & Estimasi", icon: <Activity className="w-4 h-4" /> },
    { id: "passport", label: "Passport, Garansi & PDF", icon: <BookOpen className="w-4 h-4" /> },
    { id: "loyalty", label: "Loyalty & Rewards", icon: <Award className="w-4 h-4" /> },
    { id: "chat", label: "Live Chat & AI", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "profil", label: "Profil & Keamanan", icon: <User className="w-4 h-4" /> },
  ];

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createBooking({
      motorcycleId: bkMotoId,
      serviceTypes: bkServices,
      odometerAtBooking: bkOdo,
      symptoms: bkSymptoms,
      scheduledDate: bkDate,
      slotTime: bkSlot,
      bayName: bkSlot === "09:00 WIB" ? "Bay 2" : "Bay 3",
      productIds: bkProducts,
    });
    if (created) {
      setLatestBookingId(created.id);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;
    const msg = chatInput;
    setChatInput("");
    setSendingChat(true);
    await sendCustomerChat(msg);
    setSendingChat(false);
  };

  return (
    <div className="min-h-screen flex bg-obsidian text-ivory pb-20 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-slate/60 bg-surface flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="space-y-4">
          <div className="pb-4 border-b border-slate/60">
            <Link href="/">
              <BrandLogo size={28} />
            </Link>
            <div className="text-[10px] text-muted tracking-wider uppercase mt-2">
              Portal Pelanggan • PWA
            </div>
          </div>

          <nav aria-label="Navigasi Portal Pelanggan" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-bronze/15 text-ivory font-bold border border-bronze/40"
                      : "text-muted hover:text-ivory hover:bg-graphite/60"
                  }`}
                >
                  <span className={active ? "text-bronze" : ""}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[color:var(--mc-line)] space-y-1 text-xs">
            <Link href="/katalog" className="block px-3 py-2 rounded-md text-muted hover:text-ivory">
              → Katalog Sparepart &amp; Fitment
            </Link>
            <Link href="/kendaraan" className="block px-3 py-2 rounded-md text-muted hover:text-ivory">
              → 48 Model Kendaraan
            </Link>
            <Link href="/masuk" className="block px-3 py-2 rounded-md text-bronze hover:underline font-semibold">
              → Ganti Akun / Masuk
            </Link>
          </div>
        </div>

        <div className="pt-3 border-t border-slate/60 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-bronze/15 border border-bronze text-bronze flex items-center justify-center font-bold text-xs shrink-0">
            BP
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-bold text-xs truncate">
              {currentUser?.fullName || "Bagas Pratama"}
            </div>
            <div className="text-[10.5px] text-bronze font-mono">
              {loyaltyTier} • {formatNumber(loyaltyPoints)} pts
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="mc-header px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="lg:hidden">
              <BrandLogo size={24} />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
              <div className="text-[11px] text-muted hidden sm:block">
                Data kendaraan, booking, estimasi, dan dokumen terverifikasi real-time
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ubah Tema Gelap atau Terang"
              className="mc-btn-secondary px-2.5 py-2"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("booking")}
              className="mc-btn-primary py-2 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Booking Servis
            </button>
          </div>
        </header>

        <main id="main-content" className="p-4 sm:p-7 max-w-7xl w-full mx-auto space-y-6">
          {/* TAB 1: DASHBOARD, MY GARAGE & SERVICE REMINDERS (Screen 05) */}
          {activeTab === "dashboard" ? (
            <div className="space-y-6">
              {activeWorkOrder ? (
                <div
                  className="rounded-xl p-4 border flex flex-wrap items-center justify-between gap-4"
                  style={{
                    backgroundColor: "var(--mc-amber-bg)",
                    borderColor: "var(--mc-amber)",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <Activity className="w-5 h-5 text-[color:var(--mc-amber-text)] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold">
                          {activeWorkOrder.workOrderNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-surface border border-amber text-[color:var(--mc-amber-text)]">
                          Tahap {activeWorkOrder.stageIndex}/10:{" "}
                          {SERVICE_STAGES[activeWorkOrder.stageIndex - 1]}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-1">
                        {activeWorkOrder.bikeLabel} ({activeWorkOrder.plateNumber}) — Estimasi #Rev{" "}
                        {activeWorkOrder.estimate.revision}:{" "}
                        <strong className="text-ivory">{activeWorkOrder.estimate.status}</strong>.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("tracking")}
                    className="mc-btn-primary text-xs"
                  >
                    Buka Tracking &amp; Estimasi →
                  </button>
                </div>
              ) : null}

              {/* My Garage */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="mc-eyebrow">Garasi Saya (My Garage)</div>
                    <h2 className="font-display text-lg font-bold">
                      {myMotorcycles.length} Motor Terdaftar Milik Anda
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddBike((v) => !v)}
                    className="mc-btn-secondary text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Motor
                  </button>
                </div>

                {showAddBike ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newBikePlate.trim()) return;
                      addMotorcycle({
                        make: newBikeMake,
                        model: newBikeModel,
                        variant: newBikeVariant,
                        year: newBikeYear,
                        engineCc: 999,
                        plateNumber: newBikePlate.toUpperCase(),
                        vinMasked: `MCVIN•••••${Math.floor(1000 + Math.random() * 8999)}`,
                        odometerKm: newBikeKm,
                        photoUrl:
                          newBikeMake === "Aprilia"
                            ? "/images/motocraft/aprilia_rsv4.jpg"
                            : newBikeMake === "BMW Motorrad"
                            ? "/images/motocraft/bmw_s1000rr.jpg"
                            : newBikeMake === "Kawasaki"
                            ? "/images/motocraft/kawasaki_zx10r.jpg"
                            : "/images/motocraft/ducati_v4.jpg",
                        notes: "Terdaftar melalui Portal Pelanggan PWA",
                      });
                      setNewBikePlate("");
                      setShowAddBike(false);
                    }}
                    className="mc-panel p-4 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
                  >
                    <div>
                      <label className="block text-[11px] text-muted mb-1">Merek</label>
                      <select
                        value={newBikeMake}
                        onChange={(e) => setNewBikeMake(e.target.value as typeof newBikeMake)}
                        className="mc-input text-xs"
                      >
                        <option value="Ducati">Ducati</option>
                        <option value="BMW Motorrad">BMW Motorrad</option>
                        <option value="Kawasaki">Kawasaki</option>
                        <option value="Aprilia">Aprilia</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-muted mb-1">Model</label>
                      <input
                        required
                        value={newBikeModel}
                        onChange={(e) => setNewBikeModel(e.target.value)}
                        className="mc-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-muted mb-1">Varian</label>
                      <input
                        value={newBikeVariant}
                        onChange={(e) => setNewBikeVariant(e.target.value)}
                        className="mc-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-muted mb-1">Plat Nomor</label>
                      <input
                        required
                        placeholder="B 2026 APR"
                        value={newBikePlate}
                        onChange={(e) => setNewBikePlate(e.target.value)}
                        className="mc-input text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-muted mb-1">Odometer (KM)</label>
                      <input
                        type="number"
                        min={0}
                        value={newBikeKm}
                        onChange={(e) => setNewBikeKm(Number(e.target.value))}
                        className="mc-input text-xs font-mono"
                      />
                    </div>
                    <button type="submit" className="mc-btn-primary text-xs py-2.5">
                      Simpan Motor
                    </button>
                  </form>
                ) : null}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {myMotorcycles.map((bike) => (
                    <article key={bike.id} className="mc-panel overflow-hidden flex flex-col">
                      <div className="h-40 relative">
                        <img
                          src={bike.photoUrl}
                          alt={`${bike.make} ${bike.model}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101216]/90 via-transparent to-transparent p-3.5 flex items-end justify-between">
                          <div className="text-[#E9E5DD]">
                            <h3 className="font-bold text-sm">
                              {bike.make} {bike.model} {bike.variant}
                            </h3>
                            <div className="text-[11px] text-[#D5AF78]">
                              {bike.year} • {formatNumber(bike.engineCc)} cc
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#101216]/90 border border-slate text-[#E9E5DD]">
                            {bike.status}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <div className="text-[10px] text-muted">PLAT</div>
                            <div className="font-mono font-bold">{bike.plateNumber}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-muted">ODOMETER</div>
                            <div className="font-mono font-bold tabular-nums">
                              {formatNumber(bike.odometerKm)} KM
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-muted">VIN (TERBATAS)</div>
                            <div className="font-mono text-muted">{bike.vinMasked}</div>
                          </div>
                        </div>
                        <p className="text-[11.5px] text-muted">{bike.notes}</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => updateOdometer(bike.id, bike.odometerKm + 250)}
                            className="mc-btn-secondary py-1.5 px-2.5 text-[11px] flex-1"
                          >
                            +250 KM Odometer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setBkMotoId(bike.id);
                              setBkOdo(bike.odometerKm);
                              setActiveTab("booking");
                            }}
                            className="mc-btn-primary py-1.5 px-3 text-[11px]"
                          >
                            Booking
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Service Reminders Table (PRD 5.12) */}
              <section className="mc-panel p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="mc-eyebrow">Pengingat Servis Otomatis (KM atau Waktu)</div>
                    <h2 className="font-display text-base font-bold">
                      Jadwal Perawatan Spesifik per Model Pabrikan
                    </h2>
                  </div>
                  <span className="text-[11px] text-muted">
                    Update odometer di atas untuk menghitung ulang pengingat otomatis
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <caption className="visually-hidden">Daftar pengingat servis kendaraan</caption>
                    <thead>
                      <tr className="border-b border-slate/60 text-[10.5px] uppercase tracking-wider text-muted">
                        <th scope="col" className="py-2.5 px-3">Motor &amp; Item Perawatan</th>
                        <th scope="col" className="py-2.5 px-3">Aturan Interval</th>
                        <th scope="col" className="py-2.5 px-3">Status</th>
                        <th scope="col" className="py-2.5 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reminders.map((r) => (
                        <tr key={r.id} className="border-b border-slate/30">
                          <td className="py-3 px-3">
                            <strong>{r.bikeLabel}</strong> — {r.itemName}
                          </td>
                          <td className="py-3 px-3 font-mono text-muted">{r.intervalRule}</td>
                          <td className="py-3 px-3">
                            <span
                              className="px-2.5 py-0.5 rounded text-[11px] font-bold"
                              style={{
                                backgroundColor:
                                  r.state === "overdue"
                                    ? "var(--mc-red-bg)"
                                    : r.state === "due_soon" || r.state === "due_now"
                                    ? "var(--mc-amber-bg)"
                                    : "var(--mc-teal-bg)",
                                color:
                                  r.state === "overdue"
                                    ? "var(--mc-red-text)"
                                    : r.state === "due_soon" || r.state === "due_now"
                                    ? "var(--mc-amber-text)"
                                    : "var(--mc-teal-text)",
                              }}
                            >
                              {r.dueDateLabel}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            {r.state !== "completed" ? (
                              <button
                                type="button"
                                onClick={() => setActiveTab("booking")}
                                className="text-bronze font-bold hover:underline"
                              >
                                Booking →
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setActiveTab("passport")}
                                className="text-muted hover:text-ivory"
                              >
                                Lihat Passport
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
          ) : null}

          {/* TAB 2: BOOK SERVICE, PART RESERVATION & QR CHECK-IN (Screen 06) */}
          {activeTab === "booking" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleBookingSubmit} className="lg:col-span-7 mc-panel p-6 space-y-5">
                <div>
                  <div className="mc-eyebrow">Booking Service &amp; Reservasi Sparepart</div>
                  <h2 className="font-display text-xl font-bold mt-1">Formulir Booking Servis</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="bk-moto" className="block text-xs font-semibold mb-1.5">
                      1. Pilih Motor dari Garasi Saya
                    </label>
                    <select
                      id="bk-moto"
                      value={bkMotoId}
                      onChange={(e) => {
                        setBkMotoId(e.target.value);
                        const m = motorcycles.find((x) => x.id === e.target.value);
                        if (m) setBkOdo(m.odometerKm);
                      }}
                      className="mc-input"
                    >
                      {myMotorcycles.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.make} {m.model} {m.variant} ({m.plateNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bk-odo" className="block text-xs font-semibold mb-1.5">
                      Odometer Saat Ini (KM)
                    </label>
                    <input
                      id="bk-odo"
                      type="number"
                      required
                      min={0}
                      value={bkOdo}
                      onChange={(e) => setBkOdo(Number(e.target.value))}
                      className="mc-input font-mono"
                    />
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold mb-2">2. Jenis Layanan</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Servis Berkala 10.000 KM",
                      "Inspeksi Sistem Rem Depan",
                      "Ganti Oli & Filter OEM",
                      "Overhaul & Setup Suspensi",
                      "Diagnostik Kelistrikan",
                    ].map((srv) => {
                      const active = bkServices.includes(srv);
                      return (
                        <button
                          key={srv}
                          type="button"
                          onClick={() =>
                            setBkServices((prev) =>
                              prev.includes(srv) ? prev.filter((x) => x !== srv) : [...prev, srv]
                            )
                          }
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                            active
                              ? "bg-bronze/15 border-bronze text-bronze"
                              : "bg-obsidian border-slate text-muted hover:text-ivory"
                          }`}
                        >
                          {active ? "✓ " : ""}
                          {srv}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-sym" className="block text-xs font-semibold mb-1.5">
                    Deskripsi Keluhan &amp; Permintaan Pekerjaan
                  </label>
                  <textarea
                    id="bk-sym"
                    rows={3}
                    required
                    value={bkSymptoms}
                    onChange={(e) => setBkSymptoms(e.target.value)}
                    className="mc-input"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold">3. Tanggal &amp; Slot Kedatangan Tersedia</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="date"
                      required
                      value={bkDate}
                      onChange={(e) => setBkDate(e.target.value)}
                      className="mc-input font-mono"
                    />
                    <div className="flex flex-wrap gap-2">
                      {["09:00 WIB", "10:30 WIB", "13:30 WIB"].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBkSlot(slot)}
                          className={`px-3 py-2 rounded-md text-xs font-bold border ${
                            bkSlot === slot
                              ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze"
                              : "bg-obsidian border-slate text-muted hover:text-ivory"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mandatory Core Business Rule #1: No Mechanic Picker */}
                  <div className="rounded-lg border border-bronze/45 bg-bronze/10 p-3 text-xs flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-bronze shrink-0 mt-0.5" />
                    <span>
                      <strong>Aturan Penugasan Mekanik Internal:</strong> Pelanggan tidak memilih
                      mekanik secara manual. Kepala Mekanik akan menugaskan teknisi tersertifikasi
                      berdasarkan kompetensi merek, ketersediaan, dan estimasi beban jam kerja.
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold mb-2">
                    4. Reservasi Sparepart Bersama Booking (Opsional — Stok Transaksional)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {products.slice(0, 4).map((p) => {
                      const checked = bkProducts.includes(p.id);
                      const avail = getAvailableStock(p);
                      return (
                        <label
                          key={p.id}
                          className={`mc-panel-subtle p-2.5 flex items-center gap-2.5 cursor-pointer text-xs ${
                            checked ? "border-bronze" : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={avail <= 0}
                            checked={checked}
                            onChange={() =>
                              setBkProducts((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((x) => x !== p.id)
                                  : [...prev, p.id]
                              )
                            }
                            className="accent-[#B38A52]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-bold truncate">{p.name}</div>
                            <div className="font-mono text-[10.5px] text-muted">
                              {formatIdr(p.price)} • Sisa {avail}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <button type="submit" className="mc-btn-primary w-full py-3">
                  <Calendar className="w-4 h-4" /> Ajukan Booking &amp; Terbitkan QR Check-In
                </button>
              </form>

              {/* Right Column: Server-Verified QR Check-In & Reservations */}
              <div className="lg:col-span-5 space-y-5">
                {latestBooking ? (
                  <section className="mc-panel p-6 border-bronze/45 text-center space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="mc-eyebrow">QR Check-In Server-Verified</span>
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-teal/15 text-[color:var(--mc-teal-text)]">
                        {latestBooking.status}
                      </span>
                    </div>
                    <div className="inline-block p-3 rounded-xl bg-white border-4 border-bronze mx-auto">
                      <QrCodeSvg value={latestBooking.qrToken} size={156} />
                    </div>
                    <div>
                      <div className="font-mono text-lg font-bold tracking-wider">
                        {latestBooking.bookingNumber}
                      </div>
                      <p className="text-[11px] text-muted mt-1">
                        Verifikasi QR dilakukan di server saat kedatangan. Salinan/screenshot tidak dapat melewati otorisasi sistem.
                      </p>
                    </div>
                    <div className="text-left text-xs space-y-1.5 pt-3 border-t border-slate/60">
                      <div className="flex justify-between">
                        <span className="text-muted">Motor</span>
                        <strong>{latestBooking.bikeLabel}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Jadwal &amp; Bay</span>
                        <strong className="font-mono">
                          {latestBooking.scheduledDate} • {latestBooking.slotTime} ({latestBooking.bayName})
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Layanan</span>
                        <strong className="text-right">{latestBooking.serviceTypes.join(", ")}</strong>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* Part Reservations List (PRD 5.10) */}
                <section className="mc-panel p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="mc-eyebrow">Reservasi Sparepart Aktif ({reservations.length})</span>
                    <Package className="w-4 h-4 text-bronze" />
                  </div>
                  <div className="space-y-2">
                    {reservations.slice(0, 4).map((r) => (
                      <div
                        key={r.id}
                        className="mc-panel-subtle p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold truncate">{r.productName}</div>
                          <div className="font-mono text-[10.5px] text-muted">
                            {r.code} • {r.sku} ×{r.qty}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal/15 text-[color:var(--mc-teal-text)] shrink-0">
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : null}

          {/* TAB 3: LIVE TRACKING (10 STAGES) & ESTIMATE APPROVAL (Screen 07) */}
          {activeTab === "tracking" && activeWorkOrder && estTotals ? (
            <div className="space-y-5">
              {/* 10-Stage Service Timeline */}
              <section className="mc-panel p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="mc-eyebrow">Timeline Servis Real-Time (10 Tahap)</div>
                    <h2 className="font-display text-lg font-bold">
                      {activeWorkOrder.workOrderNumber} • {activeWorkOrder.bikeLabel} (
                      {activeWorkOrder.plateNumber})
                    </h2>
                  </div>
                  <div className="text-xs text-muted">
                    Teknisi Bertanggung Jawab:{" "}
                    <strong className="text-ivory">
                      {activeWorkOrder.assignedMechanicName || "Menunggu Penugasan Kepala Mekanik"}
                    </strong>
                  </div>
                </div>

                <ol className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                  {SERVICE_STAGES.map((label, idx) => {
                    const stepNum = idx + 1;
                    const done = stepNum < activeWorkOrder.stageIndex;
                    const curr = stepNum === activeWorkOrder.stageIndex;
                    return (
                      <li
                        key={label}
                        className={`rounded-lg p-2.5 border text-center flex flex-col items-center gap-1.5 ${
                          curr
                            ? "border-amber bg-amber/10"
                            : done
                            ? "border-teal/40 bg-teal/10"
                            : "border-slate/40 bg-obsidian/50 opacity-60"
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${
                            done
                              ? "bg-teal text-[#101216]"
                              : curr
                              ? "bg-amber text-[#101216]"
                              : "bg-graphite text-muted"
                          }`}
                        >
                          {done ? "✓" : stepNum}
                        </span>
                        <span className="text-[10.5px] font-semibold leading-tight">{label}</span>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {/* Estimate Approval Mandatory Control Point (PRD 5.6) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <section className="lg:col-span-5 mc-panel p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="mc-eyebrow">Temuan Inspeksi &amp; Bukti Foto</span>
                    <span className="font-mono text-[11px] text-muted">
                      Revisi #{activeWorkOrder.estimate.revision}
                    </span>
                  </div>
                  <p className="text-xs text-ivory/90 leading-relaxed">
                    {activeWorkOrder.inspectionFindings}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {activeWorkOrder.inspectionPhotos.slice(0, 2).map((ph) => (
                      <figure key={ph.label} className="rounded-lg overflow-hidden border border-slate/60">
                        <img src={ph.url} alt={ph.label} className="h-32 w-full object-cover" />
                        <figcaption className="p-2 text-[10.5px] bg-obsidian">
                          <div className="font-bold">{ph.label}</div>
                          <div className="font-mono text-muted">{ph.timestamp}</div>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-slate/60 space-y-1.5 text-xs">
                    <div className="font-bold text-muted text-[11px]">Riwayat Revisi Estimasi</div>
                    {activeWorkOrder.estimate.history.map((h, i) => (
                      <div key={i} className="text-[11px] text-muted">
                        <span className="font-mono text-bronze">Rev #{h.revision}</span> ({h.at}):{" "}
                        {h.note}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="lg:col-span-7 mc-panel p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="mc-eyebrow">Persetujuan Estimasi (Titik Kontrol Wajib)</div>
                        <h3 className="font-display font-bold text-base">
                          Rincian Jasa &amp; Sparepart — Status:{" "}
                          <span className="text-bronze">{activeWorkOrder.estimate.status}</span>
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-[color:var(--mc-amber-text)]">
                        Berlaku s/d {activeWorkOrder.estimate.validUntil}
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate/60 text-[10.5px] uppercase text-muted">
                            <th scope="col" className="py-2 px-2">Pilih</th>
                            <th scope="col" className="py-2 px-2">Item Pekerjaan / Part</th>
                            <th scope="col" className="py-2 px-2">Qty</th>
                            <th scope="col" className="py-2 px-2 text-right">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeWorkOrder.estimate.items.map((item) => (
                            <tr key={item.id} className="border-b border-slate/30">
                              <td className="py-2.5 px-2">
                                <input
                                  type="checkbox"
                                  aria-label={`Pilih ${item.description}`}
                                  disabled={activeWorkOrder.estimate.status === "Approved"}
                                  checked={item.selected}
                                  onChange={() => toggleEstimateItem(activeWorkOrder.id, item.id)}
                                  className="accent-[#B38A52]"
                                />
                              </td>
                              <td className="py-2.5 px-2">
                                <div className="font-semibold">{item.description}</div>
                                <div className="text-[10.5px] text-muted font-mono">
                                  {item.type} {item.sku ? `• ${item.sku}` : ""}
                                </div>
                              </td>
                              <td className="py-2.5 px-2 font-mono">{item.qty}</td>
                              <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums">
                                {formatIdr(item.qty * item.unitPrice)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="mc-panel-subtle p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <div className="text-[10px] text-muted">SUBTOTAL</div>
                        <div className="font-mono font-semibold">{formatIdr(estTotals.subtotal)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted">DISKON JASA (-5%)</div>
                        <div className="font-mono font-semibold text-[color:var(--mc-teal-text)]">
                          -{formatIdr(estTotals.discount)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted">PPN 11%</div>
                        <div className="font-mono font-semibold">{formatIdr(estTotals.tax)}</div>
                      </div>
                      <div className="sm:text-right">
                        <div className="text-[10px] text-bronze font-bold">TOTAL ESTIMASI</div>
                        <div className="font-mono text-base font-bold tabular-nums">
                          {formatIdr(estTotals.total)}
                        </div>
                      </div>
                    </div>

                    {activeWorkOrder.estimate.status === "Approved" ||
                    activeWorkOrder.estimate.status === "Partially Approved" ? (
                      <div
                        className="rounded-lg p-3 border text-xs flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: "var(--mc-teal-bg)",
                          borderColor: "var(--mc-teal)",
                          color: "var(--mc-teal-text)",
                        }}
                      >
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          Estimasi telah disetujui secara immutable oleh{" "}
                          {activeWorkOrder.estimate.approvedBy} ({activeWorkOrder.estimate.approvedAt}).
                        </span>
                        {activeWorkOrder.invoice ? (
                          <Link
                            href={`/invoice/${activeWorkOrder.invoice.invoiceNumber}`}
                            className="underline font-bold"
                          >
                            Lihat Invoice PDF →
                          </Link>
                        ) : null}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => respondEstimate(activeWorkOrder.id, "reject")}
                            className="mc-btn-danger text-xs"
                          >
                            Tolak Semua
                          </button>
                          <button
                            type="button"
                            onClick={() => respondEstimate(activeWorkOrder.id, "clarify")}
                            className="mc-btn-secondary text-xs"
                          >
                            Minta Klarifikasi
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => respondEstimate(activeWorkOrder.id, "approve_selected")}
                            className="mc-btn-secondary text-xs"
                          >
                            Setujui Item Terpilih
                          </button>
                          <button
                            type="button"
                            onClick={() => respondEstimate(activeWorkOrder.id, "approve_all")}
                            className="mc-btn-primary text-xs"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Setujui Semua &amp; Mulai Kerja
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          ) : null}

          {/* TAB 4: DIGITAL SERVICE PASSPORT, WARRANTY 3x24H & PAID INVOICE PDF (Screen 08) */}
          {activeTab === "passport" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <div className="mc-eyebrow">Digital Service Passport — Append-Only</div>
                  <h2 className="font-display text-xl font-bold mt-1">
                    Riwayat Servis, Laporan QA &amp; Invoice Lunas
                  </h2>
                </div>

                {paidWorkOrders.map((wo) => (
                  <article key={wo.id} className="mc-panel p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm">{wo.workOrderNumber}</span>
                          <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-teal/15 text-[color:var(--mc-teal-text)]">
                            QA Lulus • LUNAS
                          </span>
                        </div>
                        <h3 className="font-bold text-sm mt-1">
                          {wo.bikeLabel} ({wo.plateNumber}) • {formatNumber(wo.odometerKm)} KM
                        </h3>
                      </div>
                      {wo.invoice ? (
                        <Link
                          href={`/invoice/${wo.invoice.invoiceNumber}`}
                          className="mc-btn-primary py-1.5 px-3 text-xs"
                        >
                          <FileText className="w-3.5 h-3.5" /> Buka Invoice PDF A4
                        </Link>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs mc-panel-subtle p-3">
                      <div>
                        <span className="text-muted block text-[10px]">MEKANIK</span>
                        <strong>{wo.assignedMechanicName}</strong>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px]">QA KEPALA MEKANIK</span>
                        <strong className="text-[color:var(--mc-teal-text)]">
                          {wo.qa.reviewerName} ✓
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px]">TOTAL LUNAS</span>
                        <strong className="font-mono">
                          {wo.invoice ? formatIdr(wo.invoice.total) : "-"}
                        </strong>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {wo.inspectionPhotos.map((ph) => (
                        <div key={ph.label} className="rounded-md overflow-hidden border border-slate/60">
                          <img src={ph.url} alt={ph.label} className="h-24 w-full object-cover" />
                          <div className="px-2 py-1 text-[10px] bg-obsidian truncate">{ph.label}</div>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11.5px] italic text-muted border-t border-slate/50 pt-3">
                      &ldquo;{APPENDIX_A_COMPLETION_MESSAGE}&rdquo;
                    </p>
                  </article>
                ))}
              </div>

              {/* Warranty 3x24h Claim Panel (PRD 5.14) */}
              <div className="lg:col-span-5 space-y-4">
                <section className="mc-panel p-5 space-y-4 border-bronze/40">
                  <div>
                    <div className="mc-eyebrow">Garansi Pengerjaan 3×24 Jam</div>
                    <h2 className="font-display text-lg font-bold mt-1">Ajukan Klaim Garansi</h2>
                    <p className="text-xs text-muted mt-1">
                      Berlaku 72 jam sejak waktu serah terima. Klaim terverifikasi membuat Warranty Work Order terpisah tanpa mengubah invoice asli.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!wrtSymptom.trim()) return;
                      submitWarrantyClaim(wrtInvoice, wrtSymptom);
                      setWrtSymptom("");
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label htmlFor="wrt-inv" className="block text-xs font-semibold mb-1">
                        Referensi Invoice Asli
                      </label>
                      <select
                        id="wrt-inv"
                        value={wrtInvoice}
                        onChange={(e) => setWrtInvoice(e.target.value)}
                        className="mc-input font-mono text-xs"
                      >
                        {paidWorkOrders.map(
                          (w) =>
                            w.invoice && (
                              <option key={w.invoice.invoiceNumber} value={w.invoice.invoiceNumber}>
                                {w.invoice.invoiceNumber} — {w.bikeLabel}
                              </option>
                            )
                        )}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="wrt-sym" className="block text-xs font-semibold mb-1">
                        Keluhan Terkait Pengerjaan
                      </label>
                      <textarea
                        id="wrt-sym"
                        rows={3}
                        required
                        value={wrtSymptom}
                        onChange={(e) => setWrtSymptom(e.target.value)}
                        placeholder="Jelaskan gejala yang muncul setelah serah terima..."
                        className="mc-input text-xs"
                      />
                    </div>
                    <button type="submit" className="mc-btn-primary w-full text-xs">
                      <ShieldCheck className="w-4 h-4" /> Ajukan Klaim Garansi 3×24 Jam
                    </button>
                  </form>
                </section>

                <section className="mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">Status Klaim Garansi ({myWarrantyClaims.length})</div>
                  {myWarrantyClaims.map((c) => (
                    <div key={c.id} className="mc-panel-subtle p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold">{c.claimNumber}</span>
                        <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-amber/15 text-[color:var(--mc-amber-text)]">
                          {c.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-muted">
                        Ref: <span className="font-mono text-ivory">{c.invoiceNumber}</span> •{" "}
                        {c.hoursSinceHandover} jam pasca serah terima
                      </div>
                      <p className="text-[11.5px]">{c.symptom}</p>
                      {c.headMechanicNote ? (
                        <div className="text-[11px] text-[color:var(--mc-teal-text)]">
                          Catatan: {c.headMechanicNote}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </section>
              </div>
            </div>
          ) : null}

          {/* TAB 5: LOYALTY & REWARDS (Screen 09 Left) */}
          {activeTab === "loyalty" ? (
            <div className="space-y-6">
              <section className="rounded-xl p-6 border border-bronze/50 bg-gradient-to-br from-graphite via-surface to-obsidian flex flex-wrap items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {(["BRONZE", "SILVER", "GOLD"] as const).map((tier) => (
                      <span
                        key={tier}
                        className={`px-2.5 py-0.5 rounded text-[10.5px] font-bold border ${
                          tier === loyaltyTier
                            ? "bg-bronze text-[color:var(--mc-bronze-fg)] border-bronze"
                            : "bg-obsidian/60 text-muted border-slate"
                        }`}
                      >
                        {tier === loyaltyTier ? `★ ${tier} (AKTIF)` : tier}
                      </span>
                    ))}
                  </div>
                  <h2 className="font-display text-2xl font-bold">
                    {currentUser?.fullName || "Bagas Pratama"}
                  </h2>
                  <p className="text-xs text-muted">
                    Poin hanya ditambahkan setelah pembayaran terkonfirmasi LUNAS dan dibalikkan proporsional saat refund.
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <div className="mc-eyebrow">Saldo Poin Aktif</div>
                  <div className="font-mono text-4xl font-bold tabular-nums mt-1">
                    {formatNumber(loyaltyPoints)}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Progres ke Gold Tier: <strong className="text-bronze">{progressToGold}%</strong>
                  </div>
                  <div className="w-56 h-2 rounded-full bg-obsidian mt-2 overflow-hidden">
                    <div
                      className="h-full bg-bronze transition-all"
                      style={{ width: `${progressToGold}%` }}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <div className="mc-eyebrow">Katalog Penukaran Poin (Owner-Configurable)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {REWARD_CATALOG.map((r) => (
                    <article key={r.id} className="mc-panel p-4 flex flex-col justify-between gap-4">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-bronze/15 text-bronze">
                          {r.category}
                        </span>
                        <h3 className="font-bold text-sm mt-2">{r.title}</h3>
                        <div className="text-[11px] text-muted mt-1">
                          {r.validity} • Kuota: {r.available}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate/50">
                        <span className="font-mono font-bold text-bronze">
                          {formatNumber(r.pointsCost)} pts
                        </span>
                        <button
                          type="button"
                          onClick={() => redeemReward(r.id)}
                          className="mc-btn-primary py-1.5 px-3 text-xs"
                        >
                          Tukar Poin
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <section className="lg:col-span-5 mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">Voucher Aktif ({vouchers.length})</div>
                  {vouchers.map((v) => (
                    <div
                      key={v.code}
                      className="mc-panel-subtle p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold">{v.title}</div>
                        <div className="text-[11px] text-muted">Berlaku s/d {v.validUntil}</div>
                      </div>
                      <span className="font-mono font-bold px-2.5 py-1 rounded bg-teal/15 text-[color:var(--mc-teal-text)]">
                        {v.code}
                      </span>
                    </div>
                  ))}
                </section>

                <section className="lg:col-span-7 mc-panel p-5 space-y-3">
                  <div className="mc-eyebrow">Buku Besar Poin (Immutable Ledger)</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate/60 text-[10.5px] uppercase text-muted">
                          <th scope="col" className="py-2 px-2">Tanggal</th>
                          <th scope="col" className="py-2 px-2">Aktivitas</th>
                          <th scope="col" className="py-2 px-2">Ref</th>
                          <th scope="col" className="py-2 px-2 text-right">Poin</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loyaltyLedger.map((l) => (
                          <tr key={l.id} className="border-b border-slate/30">
                            <td className="py-2.5 px-2 font-mono">{l.date}</td>
                            <td className="py-2.5 px-2">{l.activity}</td>
                            <td className="py-2.5 px-2 font-mono text-muted">{l.reference}</td>
                            <td
                              className="py-2.5 px-2 text-right font-mono font-bold"
                              style={{
                                color:
                                  l.deltaPoints > 0
                                    ? "var(--mc-teal-text)"
                                    : "var(--mc-amber-text)",
                              }}
                            >
                              {l.deltaPoints > 0 ? `+${l.deltaPoints}` : l.deltaPoints}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </div>
          ) : null}

          {/* TAB 6: LIVE CHAT & GROUNDED AI MOTORCYCLE ASSISTANT (Screen 09 Right) */}
          {activeTab === "chat" ? (
            <section className="mc-panel overflow-hidden flex flex-col h-[680px]">
              <div className="p-4 border-b border-slate/60 bg-surface flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-base">
                      Live Chat &amp; AI Motorcycle Assistant
                    </h2>
                    <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-teal/15 text-[color:var(--mc-teal-text)]">
                      {chatHandedOverToStaff ? "Staf Teknis Aktif" : "AI Grounded + Staf Online"}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-muted mt-0.5">
                    Konteks Tertaut: Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestStaffHandover}
                  className="mc-btn-primary text-xs"
                >
                  <Users className="w-3.5 h-3.5" /> Bicara dengan Staf
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-obsidian/60">
                {chatMessages.map((m) => {
                  if (m.senderType === "system") {
                    return (
                      <div key={m.id} className="text-center text-[11px] text-[color:var(--mc-teal-text)] py-1">
                        — {m.text} ({m.timestamp}) —
                      </div>
                    );
                  }
                  const isCust = m.senderType === "customer";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isCust ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-1.5 text-[10.5px] text-muted mb-1">
                        {m.senderType === "ai" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-bronze/15 text-bronze font-semibold">
                            <Sparkles className="w-3 h-3" /> {m.senderName}
                          </span>
                        ) : m.senderType === "staff" ? (
                          <span className="px-2 py-0.5 rounded bg-teal/15 text-[color:var(--mc-teal-text)] font-semibold">
                            {m.senderName}
                          </span>
                        ) : (
                          <span>{m.senderName}</span>
                        )}
                        <span className="font-mono">{m.timestamp}</span>
                      </div>

                      <div
                        className={`max-w-xl rounded-xl p-3.5 text-xs leading-relaxed border ${
                          isCust
                            ? "bg-bronze/15 border-bronze/45 text-ivory"
                            : m.senderType === "staff"
                            ? "bg-teal/10 border-teal/40 text-ivory"
                            : "bg-surface border-slate text-ivory"
                        }`}
                      >
                        {m.safetyWarning ? (
                          <div
                            className="mb-2.5 p-2.5 rounded-md border-l-4 text-[11.5px]"
                            style={{
                              backgroundColor: "var(--mc-red-bg)",
                              borderColor: "var(--mc-red)",
                              color: "var(--mc-red-text)",
                            }}
                          >
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{m.safetyWarning}</span>
                            </div>
                          </div>
                        ) : null}
                        <p>{m.text}</p>
                        {m.senderType === "ai" ? (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveTab("booking")}
                              className="mc-btn-secondary py-1 px-2.5 text-[11px]"
                            >
                              Jadwalkan Inspeksi
                            </button>
                            <button
                              type="button"
                              onClick={requestStaffHandover}
                              className="mc-btn-primary py-1 px-2.5 text-[11px]"
                            >
                              Sambungkan ke Staf Teknis
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 border-t border-slate/60 bg-surface space-y-2">
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    "Rem depan saya berdecit dan terasa dalam, aman dipakai touring?",
                    "Bagaimana aturan garansi pengerjaan 3x24 jam?",
                    "Apakah saya bisa memilih mekanik sendiri?",
                    "Cek stok kampas rem Brembo",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendCustomerChat(prompt)}
                      className="px-2.5 py-1 rounded-md border border-slate/70 bg-obsidian text-muted hover:text-ivory hover:border-bronze"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <label htmlFor="chat-box" className="sr-only">
                    Tulis pesan ke AI Assistant atau Staf
                  </label>
                  <input
                    id="chat-box"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Tulis pertanyaan kebijakan servis, stok katalog, atau keluhan motor..."
                    className="mc-input flex-1 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat}
                    className="mc-btn-primary px-4 text-xs"
                  >
                    <Send className="w-3.5 h-3.5" /> Kirim
                  </button>
                </form>
              </div>
            </section>
          ) : null}

          {/* TAB 7: PROFILE, THEME & SECURITY */}
          {activeTab === "profil" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateCurrentProfile({
                    fullName: profName,
                    phone: profPhone,
                    address: profAddress,
                  });
                }}
                className="mc-panel p-6 space-y-4 text-xs"
              >
                <div className="mc-eyebrow">Kelola Profil Pribadi</div>
                <h2 className="font-display text-lg font-bold text-ivory">
                  {currentUser?.fullName || "Bagas Pratama"}
                </h2>
                <div>
                  <label className="block font-semibold text-ivory mb-1">Email Akun</label>
                  <input
                    disabled
                    value={currentUser?.email || "bagas.pratama@rider.id"}
                    className="mc-input font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ivory mb-1">Nama Lengkap</label>
                  <input
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="mc-input text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ivory mb-1">Nomor Telepon</label>
                  <input
                    required
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                    className="mc-input font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ivory mb-1">Alamat</label>
                  <input
                    required
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                    className="mc-input text-xs"
                  />
                </div>
                <button type="submit" className="mc-btn-primary h-10 px-5 text-xs">
                  Simpan Perubahan Profil
                </button>
              </form>

              <section className="mc-panel p-6 space-y-4">
                <div className="mc-eyebrow">Preferensi Tema &amp; Keamanan Sesi PWA</div>
                <div className="flex items-center justify-between py-2.5 border-b border-[color:var(--mc-line)] text-xs">
                  <span className="text-muted">Mode Tampilan Aktif</span>
                  <button type="button" onClick={toggleTheme} className="mc-btn-secondary h-9 px-3 text-xs">
                    {theme === "dark" ? "Dark Mode" : "Light Mode"} — Ubah
                  </button>
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  Data garasi, booking, estimasi, dan invoice pada portal ini dibatasi secara ketat
                  hanya untuk akun Anda. Saat keluar, cache data pribadi pada perangkat akan
                  dibersihkan otomatis.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <Link href="/masuk" className="mc-btn-secondary h-10 text-xs">
                    Ganti Akun / Role
                  </Link>
                  <button type="button" onClick={signOut} className="mc-btn-danger h-10 text-xs">
                    <LogOut className="w-3.5 h-3.5" /> Keluar &amp; Bersihkan Cache
                  </button>
                </div>
              </section>
            </div>
          ) : null}
        </main>
      </div>

      {/* Mobile PWA Bottom Tab Bar */}
      <nav
        aria-label="Navigasi Bawah PWA"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate/60 bg-surface/95 backdrop-blur grid grid-cols-5 py-1.5"
      >
        {[
          { id: "dashboard" as const, label: "Home", icon: <Home className="w-4 h-4" /> },
          { id: "booking" as const, label: "Booking", icon: <Calendar className="w-4 h-4" /> },
          { id: "tracking" as const, label: "Tracking", icon: <Activity className="w-4 h-4" /> },
          { id: "passport" as const, label: "Passport", icon: <BookOpen className="w-4 h-4" /> },
          { id: "chat" as const, label: "Chat", icon: <MessageSquare className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
              activeTab === t.id ? "text-bronze" : "text-muted"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function CustomerPortalPage() {
  return (
    <RoleGuard allowedRoles={["customer"]} resourceName="Portal Pelanggan">
      <Suspense fallback={<div className="p-10 text-xs text-muted">Memuat Portal Pelanggan...</div>}>
        <CustomerPortalInner />
      </Suspense>
    </RoleGuard>
  );
}
