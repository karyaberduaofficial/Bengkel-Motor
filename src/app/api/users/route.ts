import { NextResponse } from "next/server";
import { USER_ACCOUNTS } from "@/data/motocraft-data";
import { requireApiAuth } from "@/lib/session-server";

export async function GET(req: Request) {
  // Strictly Admin & Owner ONLY (Customer, Mechanic, Head Mechanic, Cashier get 403)
  const auth = await requireApiAuth(req, {
    allowedRoles: ["admin", "owner"],
    requiredPermission: "admin.users",
  });
  if (auth.errorResponse) return auth.errorResponse;

  return NextResponse.json({
    role: auth.session.role,
    total: USER_ACCOUNTS.length,
    users: USER_ACCOUNTS.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      department: u.department ?? "Pelanggan",
      jobTitle: u.jobTitle ?? "Pelanggan Terdaftar",
    })),
  });
}
