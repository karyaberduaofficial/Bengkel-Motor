import { NextResponse } from "next/server";
import { INITIAL_BOOKINGS, INITIAL_PRODUCTS, INITIAL_WORK_ORDERS, USER_ACCOUNTS } from "@/data/motocraft-data";
import { requireApiAuth } from "@/lib/session-server";

export async function GET(req: Request) {
  // Strictly Owner ONLY (Customer, Admin, Mechanic, Head Mechanic, Cashier all receive 403)
  const auth = await requireApiAuth(req, {
    allowedRoles: ["owner"],
    requiredPermission: "owner.analytics",
  });
  if (auth.errorResponse) return auth.errorResponse;

  const paidRevenue = INITIAL_WORK_ORDERS.filter((w) => w.invoice?.paymentStatus === "Paid").reduce(
    (sum, w) => sum + (w.invoice?.total ?? 0),
    0
  );

  return NextResponse.json({
    role: auth.session.role,
    summary: {
      totalCatalogProducts: INITIAL_PRODUCTS.length,
      totalBookings: INITIAL_BOOKINGS.length,
      totalWorkOrders: INITIAL_WORK_ORDERS.length,
      paidRevenueIdr: paidRevenue,
      activeStaffCount: USER_ACCOUNTS.filter((u) => u.role !== "customer").length,
      qaFirstPassRatePercent: 96.4,
    },
  });
}
