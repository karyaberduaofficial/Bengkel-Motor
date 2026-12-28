import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_WORK_ORDERS } from "@/data/motocraft-data";
import { requireApiAuth } from "@/lib/session-server";

const WorkOrderPatchSchema = z.object({
  workOrderId: z.string().min(1),
  action: z.enum(["update_progress", "assign_mechanic", "submit_qa"]),
  mechanicId: z.string().optional(),
  inspectionFindings: z.string().max(1500).optional(),
});

export async function GET(req: Request) {
  const auth = await requireApiAuth(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { role, user } = auth.session;
  // Ownership & role-based data scoping
  let scoped = INITIAL_WORK_ORDERS;
  if (role === "customer") {
    scoped = INITIAL_WORK_ORDERS.filter((w) => w.customerId === user.id);
  } else if (role === "mechanic") {
    scoped = INITIAL_WORK_ORDERS.filter((w) => w.assignedMechanicId === user.id);
  }

  return NextResponse.json({
    role,
    userId: user.id,
    total: scoped.length,
    workOrders: scoped,
  });
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["mechanic", "head_mechanic", "owner"],
  });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = WorkOrderPatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload Work Order tidak valid." }, { status: 422 });
    }

    const wo = INITIAL_WORK_ORDERS.find((w) => w.id === parsed.data.workOrderId);
    if (!wo) {
      return NextResponse.json({ error: "Work Order tidak ditemukan." }, { status: 404 });
    }

    if (parsed.data.action === "assign_mechanic" && auth.session.role === "mechanic") {
      return NextResponse.json(
        { error: "Akses ditolak: Hanya Kepala Mekanik atau Owner yang dapat membagi pekerjaan mekanik." },
        { status: 403 }
      );
    }

    if (
      auth.session.role === "mechanic" &&
      wo.assignedMechanicId !== auth.session.user.id
    ) {
      return NextResponse.json(
        { error: "Akses ditolak: Mekanik hanya diperbolehkan memperbarui Work Order yang ditugaskan kepadanya." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      workOrderNumber: wo.workOrderNumber,
      updatedBy: auth.session.user.fullName,
      role: auth.session.role,
      action: parsed.data.action,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui Work Order." }, { status: 500 });
  }
}
