import type { RoleCode } from "./types";

export type Permission =
  | "customer.portal"
  | "mgmt.portal"
  | "booking.verify"
  | "intake.custody"
  | "wo.assign_mechanic"
  | "wo.execute_assigned"
  | "wo.view_all"
  | "qa.approve_final"
  | "qa.edit"
  | "inventory.manage"
  | "cashier.pos"
  | "cashier.refund"
  | "owner.analytics"
  | "owner.rbac"
  | "owner.business_rules"
  | "audit.view"
  | "finance.view_margins";

const ROLE_PERMISSIONS: Record<RoleCode, Permission[]> = {
  customer: ["customer.portal"],
  admin: [
    "mgmt.portal",
    "booking.verify",
    "intake.custody",
    "wo.view_all",
    "inventory.manage",
    "audit.view",
  ],
  mechanic: ["mgmt.portal", "wo.execute_assigned"],
  head_mechanic: [
    "mgmt.portal",
    "wo.view_all",
    "wo.assign_mechanic",
    "wo.execute_assigned",
    "qa.approve_final",
    "qa.edit",
  ],
  cashier: ["mgmt.portal", "wo.view_all", "cashier.pos", "cashier.refund"],
  owner: [
    "mgmt.portal",
    "booking.verify",
    "intake.custody",
    "wo.view_all",
    "wo.assign_mechanic",
    "qa.approve_final",
    "inventory.manage",
    "cashier.pos",
    "cashier.refund",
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
  { label: "Verifikasi Booking & Check-In Fisik", permission: "intake.custody" },
  { label: "Penugasan Mekanik (Berbasis Jam Kerja)", permission: "wo.assign_mechanic" },
  { label: "Eksekusi Work Order & Digital SOP", permission: "wo.execute_assigned" },
  { label: "Setujui / Tolak QA Akhir (2-Lapis)", permission: "qa.approve_final" },
  { label: "Terima Pembayaran & Invoice LUNAS", permission: "cashier.pos" },
  { label: "Kelola Stok Transaksional & PO", permission: "inventory.manage" },
  { label: "Analitik Margin, RBAC & Aturan Bisnis", permission: "owner.rbac" },
];
