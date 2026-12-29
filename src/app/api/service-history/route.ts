import { NextResponse } from "next/server";
import { INITIAL_WORK_ORDERS } from "@/data/motocraft-data";
import { deriveServiceHistoryFromWorkOrders } from "@/lib/service-history";
import { requireApiAuth } from "@/lib/session-server";

export async function GET(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["customer", "admin", "head_mechanic", "owner"],
  });
  if (auth.errorResponse) return auth.errorResponse;

  const { role, user } = auth.session;
  const { searchParams } = new URL(req.url);

  // Strict Data Ownership: Customer may ONLY read history of their own registered vehicles
  const scopedWorkOrders =
    role === "customer"
      ? INITIAL_WORK_ORDERS.filter((w) => w.customerId === user.id)
      : INITIAL_WORK_ORDERS;

  let records = deriveServiceHistoryFromWorkOrders(scopedWorkOrders);

  const motorcycleId = searchParams.get("motorcycleId");
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const make = searchParams.get("make");
  const serviceCategory = searchParams.get("serviceCategory");
  const mechanic = searchParams.get("mechanic");
  const workStatus = searchParams.get("workStatus");
  const paymentStatus = searchParams.get("paymentStatus");

  if (motorcycleId && motorcycleId !== "all") {
    records = records.filter((r) => r.motorcycleId === motorcycleId);
  }
  if (make && make !== "Semua Merek") {
    records = records.filter((r) => r.make.toLowerCase() === make.toLowerCase());
  }
  if (serviceCategory && serviceCategory !== "Semua") {
    records = records.filter((r) => r.serviceCategory === serviceCategory);
  }
  if (mechanic && mechanic !== "Semua") {
    records = records.filter((r) => r.handledByStaffName === mechanic);
  }
  if (workStatus && workStatus !== "Semua") {
    records = records.filter((r) => r.workStatus === workStatus);
  }
  if (paymentStatus && paymentStatus !== "Semua") {
    records = records.filter((r) => r.paymentStatus === paymentStatus);
  }
  if (q) {
    records = records.filter((r) =>
      `${r.customerName} ${r.plateNumber} ${r.bikeLabel} ${r.workOrderNumber} ${r.invoiceNumber || ""} ${r.serviceTypeLabel} ${r.handledByStaffName}`
        .toLowerCase()
        .includes(q)
    );
  }

  return NextResponse.json({
    role,
    userId: user.id,
    ownershipScoped: role === "customer",
    total: records.length,
    history: records,
  });
}
