import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_WORK_ORDERS } from "@/data/motocraft-data";
import { requireApiAuth } from "@/lib/session-server";

const QaReviewSchema = z.object({
  workOrderId: z.string().min(1),
  approved: z.boolean(),
  reworkReason: z.string().max(800).optional(),
});

export async function GET(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["head_mechanic", "owner"],
    requiredPermission: "qa.approve_final",
  });
  if (auth.errorResponse) return auth.errorResponse;

  return NextResponse.json({
    role: auth.session.role,
    queue: INITIAL_WORK_ORDERS.map((w) => ({
      id: w.id,
      workOrderNumber: w.workOrderNumber,
      bikeLabel: w.bikeLabel,
      assignedMechanicName: w.assignedMechanicName,
      qaStatus: w.qa.status,
    })),
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["head_mechanic", "owner"],
    requiredPermission: "qa.approve_final",
  });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = QaReviewSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload review QA tidak valid." }, { status: 422 });
    }
    const wo = INITIAL_WORK_ORDERS.find((w) => w.id === parsed.data.workOrderId);
    if (!wo) {
      return NextResponse.json({ error: "Work Order tidak ditemukan." }, { status: 404 });
    }
    if (wo.assignedMechanicId === auth.session.user.id && auth.session.role !== "owner") {
      return NextResponse.json(
        { error: "Pemisahan tugas: Mekanik pelaksana tidak dapat menyetujui QA hasil kerjanya sendiri." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      workOrderNumber: wo.workOrderNumber,
      decision: parsed.data.approved ? "APPROVED" : "REJECTED_REWORK",
      reviewedBy: auth.session.user.fullName,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses keputusan QA." }, { status: 500 });
  }
}
