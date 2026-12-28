import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_WORK_ORDERS } from "@/data/motocraft-data";
import { requireApiAuth } from "@/lib/session-server";

const PaymentSchema = z.object({
  workOrderId: z.string().min(1),
  paymentMethod: z.enum([
    "QRIS Dinamis",
    "Virtual Account",
    "Transfer Bank",
    "Kartu Debit/Kredit",
    "Tunai (Kasir)",
  ]),
});

export async function GET(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["cashier", "owner"],
    requiredPermission: "cashier.pos",
  });
  if (auth.errorResponse) return auth.errorResponse;

  const invoices = INITIAL_WORK_ORDERS.filter((w) => w.invoice).map((w) => w.invoice);
  return NextResponse.json({
    role: auth.session.role,
    total: invoices.length,
    invoices,
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["cashier", "owner"],
    requiredPermission: "cashier.pos",
  });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = PaymentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload pembayaran tidak valid." }, { status: 422 });
    }
    const wo = INITIAL_WORK_ORDERS.find((w) => w.id === parsed.data.workOrderId);
    if (!wo || !wo.invoice) {
      return NextResponse.json({ error: "Invoice Work Order tidak ditemukan." }, { status: 404 });
    }
    if (wo.qa.status !== "Approved") {
      return NextResponse.json(
        { error: "Pembayaran ditolak: Work Order belum lulus inspeksi QA Kepala Mekanik." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      ok: true,
      invoiceNumber: wo.invoice.invoiceNumber,
      paymentStatus: "Paid",
      paymentMethod: parsed.data.paymentMethod,
      verifiedBy: auth.session.user.fullName,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memverifikasi pembayaran." }, { status: 500 });
  }
}
