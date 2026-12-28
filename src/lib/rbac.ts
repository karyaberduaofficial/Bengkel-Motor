import type { RoleCode } from "./types";

export type Permission =
  | "customer.portal"
  | "mgmt.portal"
  | "admin.users"
  | "admin.catalog"
  | "admin.articles"
  | "admin.services"
  | "booking.verify"
  | "intake.custody"
  | "wo.assign_mechanic"
  | "wo.execute_assigned"
  | "wo.view_all"
  | "mechanic.points"
  | "qa.approve_final"
  | "qa.edit"
  | "qa.standards"
  | "inventory.manage"
  | "cashier.pos"
  | "cashier.refund"
  | "cashier.reports"
  | "owner.dashboard"
  | "owner.analytics"
  | "owner.rbac"
  | "owner.business_rules"
  | "audit.view"
  | "finance.view_margins";

const ROLE_PERMISSIONS: Record<RoleCode, Permission[]> = {
  customer: ["customer.portal"],
  admin: [
    "mgmt.portal",
    "admin.users",
    "admin.catalog",
    "admin.articles",
    "admin.services",
    "booking.verify",
    "intake.custody",
    "wo.view_all",
    "inventory.manage",
    "audit.view",
  ],
  mechanic: ["mgmt.portal", "wo.execute_assigned", "mechanic.points"],
  head_mechanic: [
    "mgmt.portal",
    "wo.view_all",
    "wo.assign_mechanic",
    "wo.execute_assigned",
    "qa.approve_final",
    "qa.edit",
    "qa.standards",
  ],
  cashier: [
    "mgmt.portal",
    "wo.view_all",
    "cashier.pos",
    "cashier.refund",
    "cashier.reports",
  ],
  owner: [
    "mgmt.portal",
    "admin.users",
    "admin.catalog",
    "admin.articles",
    "admin.services",
    "booking.verify",
    "intake.custody",
    "wo.view_all",
    "wo.assign_mechanic",
    "qa.approve_final",
    "qa.standards",
    "inventory.manage",
    "cashier.pos",
    "cashier.refund",
    "cashier.reports",
    "owner.dashboard",
    "owner.analytics",
    "owner.rbac",
    "owner.business_rules",
    "audit.view",
    "finance.view_margins",
  ],
};

export function hasPermission(role: RoleCode, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRoleHomePath(role: RoleCode): string {
  const routes: Record<RoleCode, string> = {
    customer: "/portal",
    admin: "/admin",
    mechanic: "/mekanik",
    head_mechanic: "/kepala-mekanik",
    cashier: "/kasir",
    owner: "/owner",
  };
  return routes[role];
}

export function getRoleLabel(role: RoleCode): string {
  const map: Record<RoleCode, string> = {
    customer: "Pelanggan",
    admin: "Admin Operasional",
    mechanic: "Mekanik Spesialis",
    head_mechanic: "Kepala Mekanik",
    cashier: "Kasir / POS",
    owner: "Owner / Direksi",
  };
  return map[role];
}

export const RBAC_MATRIX_ROWS: {
  label: string;
  permission: Permission;
}[] = [
  { label: "Portal Garasi, Booking & Estimasi Milik Sendiri", permission: "customer.portal" },
  { label: "Kelola Pengguna, Kendaraan, Katalog & Artikel (Admin)", permission: "admin.catalog" },
  { label: "Verifikasi Booking & Check-In Fisik (Intake Custody)", permission: "intake.custody" },
  { label: "Penugasan Mekanik & Monitor Beban Kerja Tim", permission: "wo.assign_mechanic" },
  { label: "Eksekusi Work Order, Dokumentasi & Poin Mekanik", permission: "wo.execute_assigned" },
  { label: "Inspeksi Quality Assurance (QA) & Persetujuan Teknis", permission: "qa.approve_final" },
  { label: "Verifikasi Pembayaran, Invoice LUNAS & Laporan Kasir", permission: "cashier.pos" },
  { label: "Analitik Bisnis, Margin, Kinerja Tim & Matriks RBAC", permission: "owner.analytics" },
];
