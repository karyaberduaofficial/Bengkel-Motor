"use client";

import React, { useState } from "react";
import {
  Bike,
  BookOpen,
  Calendar,
  FilePlus2,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  QrCode,
  Send,
  Users,
} from "lucide-react";
import { RoleGuard } from "@/components/RoleGuard";
import { StaffShell, type StaffNavItem } from "@/components/StaffShell";
import { useMotocraft } from "@/lib/store";
import { PRODUCT_CATEGORIES } from "@/data/motocraft-data";
import { VEHICLE_MODELS } from "@/data/vehicle-models";
import { formatIdr, getAvailableStock } from "@/lib/format";
import { getRoleLabel } from "@/lib/rbac";
import type { ProductItem, RoleCode } from "@/lib/types";

type AdminTab = "overview" | "bookings" | "catalog" | "users" | "articles" | "chat";

function AdminDashboardInner() {
  const {
    bookings,
    workOrders,
    products,
    stockLedger,
    managedUsers,
    managedArticles,
    chatMessages,
    verifyBooking,
    checkInVehicleAndCreateWO,
    adjustStock,
    addCatalogProduct,
    addManagedUser,
    addManagedArticle,
    sendStaffReply,
  } = useMotocraft();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // Intake form
  const [intakeBookingId, setIntakeBookingId] = useState(bookings[0]?.id ?? "");
  const [intakeOdo, setIntakeOdo] = useState(8342);
  const [intakeFuel, setIntakeFuel] = useState("3/4 (75%)");
  const [intakeScratches, setIntakeScratches] = useState(
    "Baret halus 1,5 cm di bar-end kanan, bodi fairing mulus."
  );
  const [intakeAcc, setIntakeAcc] = useState("1 Keyless + STNK");

  // New Product form
  const [pSku, setPSku] = useState("");
  const [pName, setPName] = useState("");
  const [pBrand, setPBrand] = useState("Brembo");
  const [pCat, setPCat] = useState<string>(PRODUCT_CATEGORIES[1]);
  const [pSub, setPSub] = useState("Brake Upgrade");
  const [pType, setPType] = useState<ProductItem["type"]>("Aftermarket");
  const [pMake, setPMake] = useState<ProductItem["featuredForMake"]>("Ducati");
  const [pModel, setPModel] = useState("Panigale V4");
  const [pPrice, setPPrice] = useState(2500000);
  const [pStock, setPStock] = useState(5);
  const [pDesc, setPDesc] = useState("");

  // New User form
  const [uName, setUName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPhone, setUPhone] = useState("+62 812-");
  const [uRole, setURole] = useState<RoleCode>("customer");
  const [uDept, setUDept] = useState("Pelanggan");
  const [uJob, setUJob] = useState("Pelanggan Terdaftar");

  // New Article form
  const [aTitle, setATitle] = useState("");
  const [aCat, setACat] = useState("Perawatan Mesin");
  const [aExcerpt, setAExcerpt] = useState("");
  const [aBody, setABody] = useState("");
  const [aSafety, setASafety] = useState("");

  // Chat
  const [reply, setReply] = useState("");

  const pendingBookings = bookings.filter((b) => b.status === "Pending Verifikasi").length;

  const navItems: StaffNavItem[] = [
    { id: "overview", label: "Ringkasan Operasional", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "bookings", label: "Booking & Intake Custody", icon: <Calendar className="w-4 h-4" />, badge: pendingBookings || undefined },
    { id: "catalog", label: "Katalog Part & Kendaraan", icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: "users", label: "Manajemen Pengguna", icon: <Users className="w-4 h-4" />, badge: managedUsers.length },
    { id: "articles", label: "Artikel & Konten CMS", icon: <BookOpen className="w-4 h-4" />, badge: managedArticles.length },
    { id: "chat", label: "Inbox Live Chat", icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <StaffShell
      roleHeading="Dashboard Admin Operasional"
      roleSubtitle="Pengguna • Kendaraan & Katalog • Booking & Layanan • Konten Artikel"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as AdminTab)}
    >
      {/* TAB: OVERVIEW */}
      {activeTab === "overview" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Booking Menunggu</div>
              <div className="font-mono text-2xl font-bold text-[color:var(--mc-amber-text)] mt-1 tabular-nums">
                {pendingBookings}
              </div>
              <div className="text-[11px] text-muted mt-0.5">Dari total {bookings.length} booking</div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Katalog Spare Part</div>
              <div className="font-mono text-2xl font-bold text-ivory mt-1 tabular-nums">
                {products.length}
              </div>
              <div className="text-[11px] text-muted mt-0.5">12 kategori • OEM/Aftermarket/Mod</div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Database Kendaraan</div>
              <div className="font-mono text-2xl font-bold text-[color:var(--mc-teal-text)] mt-1 tabular-nums">
                {VEHICLE_MODELS.length}
              </div>
              <div className="text-[11px] text-muted mt-0.5">4 pabrikan resmi (12 model/merek)</div>
            </div>
            <div className="mc-panel p-4">
              <div className="text-[11px] font-bold uppercase text-muted">Akun &amp; Artikel Aktif</div>
              <div className="font-mono text-2xl font-bold text-bronze mt-1 tabular-nums">
                {managedUsers.length} / {managedArticles.length}
              </div>
              <div className="text-[11px] text-muted mt-0.5">Pengguna terdaftar / Artikel terbit</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="mc-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="mc-eyebrow">Status Work Order &amp; Service Bay</div>
                <button
                  type="button"
                  onClick={() => setActiveTab("bookings")}
                  className="text-xs font-bold text-bronze hover:underline"
                >
                  Kelola Booking →
                </button>
              </div>
              <div className="space-y-2.5">
                {workOrders.map((w) => (
                  <div
                    key={w.id}
                    className="mc-panel-subtle p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-ivory">
                        {w.workOrderNumber} • {w.bayName}
                      </div>
                      <div className="text-muted truncate">
                        {w.customerName} — {w.bikeLabel}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded text-[11px] font-semibold bg-bronze/15 text-bronze shrink-0">
                      Tahap {w.stageIndex}/10
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mc-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="mc-eyebrow">Mutasi Stok Gudang Terbaru</div>
                <button
                  type="button"
                  onClick={() => setActiveTab("catalog")}
                  className="text-xs font-bold text-bronze hover:underline"
                >
                  Kelola Katalog →
                </button>
              </div>
              <div className="space-y-2">
                {stockLedger.slice(0, 6).map((s) => (
                  <div
                    key={s.id}
                    className="mc-panel-subtle p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-ivory">{s.sku}</span>
                      <span className="text-muted"> • {s.type} ({s.reference})</span>
                      <div className="text-[11px] text-muted">{s.timestamp} • {s.actor}</div>
                    </div>
                    <span className="font-mono font-bold text-bronze shrink-0">{s.deltaLabel}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {/* TAB: BOOKING & INTAKE CUSTODY */}
      {activeTab === "bookings" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Antrean Booking Layanan &amp; Verifikasi Slot</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                    <th className="py-2 px-2">Booking</th>
                    <th className="py-2 px-2">Pelanggan &amp; Motor</th>
                    <th className="py-2 px-2">Jadwal</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b border-[color:var(--mc-line)]/50">
                      <td className="py-2.5 px-2 font-mono font-bold text-ivory">{b.bookingNumber}</td>
                      <td className="py-2.5 px-2">
                        <strong className="text-ivory">{b.customerName}</strong>
                        <div className="text-[11px] text-muted">{b.bikeLabel}</div>
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[11px] text-muted">
                        {b.scheduledDate} {b.slotTime}
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-bronze/15 text-bronze">
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        {b.status === "Pending Verifikasi" ? (
                          <button
                            type="button"
                            onClick={() => verifyBooking(b.id)}
                            className="mc-btn-primary h-8 px-2.5 text-[11px]"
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
                            className="mc-btn-secondary h-8 px-2.5 text-[11px]"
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

          <section className="lg:col-span-5 mc-panel p-5 border-bronze/45 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="mc-eyebrow">Vehicle Intake &amp; Custody</div>
                <h2 className="font-display text-base font-bold text-ivory mt-0.5">
                  Check-In Fisik &amp; Terbitkan Work Order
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
                <label className="block font-semibold text-ivory mb-1">Booking QR Terkonfirmasi</label>
                <select
                  value={intakeBookingId}
                  onChange={(e) => setIntakeBookingId(e.target.value)}
                  className="mc-input font-mono text-xs"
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
                  <label className="block font-semibold text-ivory mb-1">Odometer (KM)</label>
                  <input
                    type="number"
                    value={intakeOdo}
                    onChange={(e) => setIntakeOdo(Number(e.target.value))}
                    className="mc-input font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ivory mb-1">Level BBM</label>
                  <input
                    value={intakeFuel}
                    onChange={(e) => setIntakeFuel(e.target.value)}
                    className="mc-input text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Catatan Kondisi Awal</label>
                <textarea
                  rows={2}
                  value={intakeScratches}
                  onChange={(e) => setIntakeScratches(e.target.value)}
                  className="mc-input text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Kunci &amp; Aksesori</label>
                <input
                  value={intakeAcc}
                  onChange={(e) => setIntakeAcc(e.target.value)}
                  className="mc-input text-xs"
                />
              </div>
              <button type="submit" className="mc-btn-primary w-full h-10 text-xs">
                Verifikasi QR &amp; Terbitkan Work Order →
              </button>
            </form>
          </section>
        </div>
      ) : null}

      {/* TAB: CATALOG & VEHICLES MANAGEMENT */}
      {activeTab === "catalog" ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pSku.trim() || !pName.trim()) return;
              addCatalogProduct({
                sku: pSku,
                name: pName,
                brand: pBrand,
                category: pCat,
                subcategory: pSub,
                type: pType,
                featuredForMake: pMake,
                model: pModel,
                price: pPrice,
                physicalStock: pStock,
                description: pDesc || `Produk ${pType} ${pBrand} terverifikasi untuk ${pMake} ${pModel}.`,
              });
              setPSku("");
              setPName("");
              setPDesc("");
            }}
            className="mc-panel p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="mc-eyebrow">Tambah Produk Spare Part Baru</div>
                <h2 className="font-display text-base font-bold text-ivory">
                  Input Katalog OEM / Aftermarket / Modifikasi
                </h2>
              </div>
              <span className="text-xs text-muted font-mono">Total aktif: {products.length} SKU</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-ivory mb-1">SKU</label>
                <input required placeholder="BRM-NEW-001" value={pSku} onChange={(e) => setPSku(e.target.value)} className="mc-input font-mono text-xs" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-ivory mb-1">Nama Produk</label>
                <input required placeholder="Brembo Corsa Corta RCS 19" value={pName} onChange={(e) => setPName(e.target.value)} className="mc-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Produsen / Merek</label>
                <input required value={pBrand} onChange={(e) => setPBrand(e.target.value)} className="mc-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Kategori</label>
                <select value={pCat} onChange={(e) => setPCat(e.target.value)} className="mc-input text-xs">
                  {PRODUCT_CATEGORIES.filter((c) => c !== "Semua Kategori").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Jenis Produk</label>
                <select value={pType} onChange={(e) => setPType(e.target.value as ProductItem["type"])} className="mc-input text-xs">
                  <option value="Genuine OEM">Genuine OEM</option>
                  <option value="Aftermarket">Aftermarket</option>
                  <option value="Modifikasi">Modifikasi</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Pabrikan Target</label>
                <select value={pMake} onChange={(e) => setPMake(e.target.value as ProductItem["featuredForMake"])} className="mc-input text-xs">
                  <option value="Ducati">Ducati</option>
                  <option value="BMW Motorrad">BMW Motorrad</option>
                  <option value="Kawasaki">Kawasaki</option>
                  <option value="Aprilia">Aprilia</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Model Kompatibel</label>
                <input value={pModel} onChange={(e) => setPModel(e.target.value)} className="mc-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Subkategori</label>
                <input value={pSub} onChange={(e) => setPSub(e.target.value)} className="mc-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Harga (IDR)</label>
                <input type="number" min={10000} value={pPrice} onChange={(e) => setPPrice(Number(e.target.value))} className="mc-input font-mono text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Stok Awal</label>
                <input type="number" min={0} value={pStock} onChange={(e) => setPStock(Number(e.target.value))} className="mc-input font-mono text-xs" />
              </div>
              <div className="flex items-end">
                <button type="submit" className="mc-btn-primary w-full h-[42px] text-xs">
                  <Plus className="w-4 h-4" /> Tambah ke Katalog
                </button>
              </div>
            </div>
          </form>

          <section className="mc-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="mc-eyebrow">Kontrol Stok Inventori (20 Produk Teratas)</div>
              <span className="text-xs text-muted flex items-center gap-1.5">
                <Bike className="w-3.5 h-3.5 text-bronze" /> {VEHICLE_MODELS.length} Model Motor Terintegrasi
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                    <th className="py-2 px-2">SKU</th>
                    <th className="py-2 px-2">Produk &amp; Jenis</th>
                    <th className="py-2 px-2">Harga</th>
                    <th className="py-2 px-2 text-right">Fisik</th>
                    <th className="py-2 px-2 text-right">Tersedia</th>
                    <th className="py-2 px-2 text-right">Stok</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 20).map((p) => (
                    <tr key={p.id} className="border-b border-[color:var(--mc-line)]/50">
                      <td className="py-2.5 px-2 font-mono font-bold text-ivory">{p.sku}</td>
                      <td className="py-2.5 px-2">
                        <strong className="text-ivory">{p.name}</strong>
                        <div className="text-[11px] text-muted">
                          {p.category} • {p.type} ({p.featuredForMake})
                        </div>
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums">{formatIdr(p.price)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{p.physicalStock}</td>
                      <td className="py-2.5 px-2 text-right font-mono font-bold text-[color:var(--mc-teal-text)]">
                        {getAvailableStock(p)}
                      </td>
                      <td className="py-2.5 px-2 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => adjustStock(p.id, 5, "PO-RESTOCK-ADMIN")}
                          className="mc-btn-secondary h-7 px-2 text-[11px]"
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustStock(p.id, -1, "ADJ-AUDIT")}
                          className="mc-btn-secondary h-7 px-2 text-[11px]"
                        >
                          -1
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB: USERS MANAGEMENT */}
      {activeTab === "users" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Direktori Pengguna &amp; Role Terdaftar ({managedUsers.length})</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[color:var(--mc-line)] text-[10.5px] uppercase text-muted">
                    <th className="py-2 px-2">Nama &amp; Email</th>
                    <th className="py-2 px-2">Role</th>
                    <th className="py-2 px-2">Departemen</th>
                  </tr>
                </thead>
                <tbody>
                  {managedUsers.map((u) => (
                    <tr key={u.id} className="border-b border-[color:var(--mc-line)]/50">
                      <td className="py-2.5 px-2">
                        <strong className="text-ivory">{u.fullName}</strong>
                        <div className="font-mono text-[11px] text-muted">{u.email}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-bronze/15 text-bronze">
                          {getRoleLabel(u.role)}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-muted">{u.department || "Pelanggan"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!uName.trim() || !uEmail.trim()) return;
              addManagedUser({
                fullName: uName,
                email: uEmail,
                phone: uPhone,
                role: uRole,
                department: uDept,
                jobTitle: uJob,
              });
              setUName("");
              setUEmail("");
            }}
            className="lg:col-span-5 mc-panel p-5 space-y-3.5 text-xs"
          >
            <div className="mc-eyebrow">Tambah Pengguna Baru</div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Nama Lengkap</label>
              <input required value={uName} onChange={(e) => setUName(e.target.value)} className="mc-input text-xs" />
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Email</label>
              <input required type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="mc-input text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-ivory mb-1">Telepon</label>
                <input value={uPhone} onChange={(e) => setUPhone(e.target.value)} className="mc-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-ivory mb-1">Role</label>
                <select value={uRole} onChange={(e) => setURole(e.target.value as RoleCode)} className="mc-input text-xs">
                  <option value="customer">Customer</option>
                  <option value="mechanic">Mechanic</option>
                  <option value="cashier">Cashier</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Departemen &amp; Jabatan</label>
              <div className="grid grid-cols-2 gap-2">
                <input value={uDept} onChange={(e) => setUDept(e.target.value)} placeholder="Departemen" className="mc-input text-xs" />
                <input value={uJob} onChange={(e) => setUJob(e.target.value)} placeholder="Jabatan" className="mc-input text-xs" />
              </div>
            </div>
            <button type="submit" className="mc-btn-primary w-full h-10 text-xs">
              <Plus className="w-4 h-4" /> Simpan Pengguna
            </button>
          </form>
        </div>
      ) : null}

      {/* TAB: ARTICLES CMS */}
      {activeTab === "articles" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 mc-panel p-5 space-y-3">
            <div className="mc-eyebrow">Artikel Terbit ({managedArticles.length} Panduan)</div>
            <div className="space-y-2.5">
              {managedArticles.map((art) => (
                <div key={art.id} className="mc-panel-subtle p-3.5 flex items-center gap-3 text-xs">
                  <img
                    src={art.coverImage}
                    alt=""
                    className="w-16 h-12 rounded object-cover shrink-0 border border-[color:var(--mc-line)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-bronze">
                      {art.category} • {art.publishedAt} • {art.readingTime}
                    </div>
                    <div className="font-bold text-ivory truncate">{art.title}</div>
                    <div className="text-[11px] text-muted truncate">Peninjau: {art.editorName}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!aTitle.trim() || !aBody.trim()) return;
              addManagedArticle({
                title: aTitle,
                category: aCat,
                excerpt: aExcerpt || aBody.slice(0, 140),
                body: aBody,
                safetyNote: aSafety,
              });
              setATitle("");
              setAExcerpt("");
              setABody("");
              setASafety("");
            }}
            className="lg:col-span-5 mc-panel p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center gap-2">
              <FilePlus2 className="w-4 h-4 text-bronze" />
              <div className="mc-eyebrow">Terbitkan Artikel Panduan Baru</div>
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Judul Artikel</label>
              <input required value={aTitle} onChange={(e) => setATitle(e.target.value)} className="mc-input text-xs" />
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Kategori Topik</label>
              <input value={aCat} onChange={(e) => setACat(e.target.value)} className="mc-input text-xs" />
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Ringkasan Pengantar</label>
              <textarea rows={2} value={aExcerpt} onChange={(e) => setAExcerpt(e.target.value)} className="mc-input text-xs" />
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Pembahasan Teknis</label>
              <textarea required rows={4} value={aBody} onChange={(e) => setABody(e.target.value)} className="mc-input text-xs" />
            </div>
            <div>
              <label className="block font-semibold text-ivory mb-1">Catatan Keselamatan</label>
              <input value={aSafety} onChange={(e) => setASafety(e.target.value)} className="mc-input text-xs" />
            </div>
            <button type="submit" className="mc-btn-primary w-full h-10 text-xs">
              Terbitkan ke Halaman Artikel
            </button>
          </form>
        </div>
      ) : null}

      {/* TAB: LIVE CHAT INBOX */}
      {activeTab === "chat" ? (
        <section className="mc-panel p-5 space-y-4">
          <div className="mc-eyebrow">Inbox Live Chat Pelanggan</div>
          <div className="space-y-2.5 max-h-96 overflow-y-auto p-3 rounded-lg bg-obsidian border border-[color:var(--mc-line)]">
            {chatMessages.map((m) => (
              <div key={m.id} className="mc-panel-subtle p-3 text-xs">
                <div className="flex justify-between text-[11px] font-bold text-bronze">
                  <span>{m.senderName}</span>
                  <span className="font-mono text-muted">{m.timestamp}</span>
                </div>
                <p className="text-ivory mt-1 leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!reply.trim()) return;
              sendStaffReply(reply);
              setReply("");
            }}
            className="flex gap-2"
          >
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Balas pertanyaan pelanggan dari Admin Operasional..."
              className="mc-input text-xs"
            />
            <button type="submit" className="mc-btn-primary px-4 text-xs">
              <Send className="w-3.5 h-3.5" /> Kirim
            </button>
          </form>
        </section>
      ) : null}
    </StaffShell>
  );
}

export default function AdminPage() {
  return (
    <RoleGuard allowedRoles={["admin", "owner"]} resourceName="Dashboard Admin Operasional">
      <AdminDashboardInner />
    </RoleGuard>
  );
}
