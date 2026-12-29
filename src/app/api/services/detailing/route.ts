import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_DETAILING_SERVICES } from "@/data/detailing-services";
import { requireApiAuth } from "@/lib/session-server";
import type { DetailingServiceItem } from "@/lib/types";

// In-memory runtime overrides synced with initial catalog (backed by Prisma schema in DB mode)
const detailingState: DetailingServiceItem[] = INITIAL_DETAILING_SERVICES.map((s) => ({ ...s }));

const DetailingPatchSchema = z.object({
  id: z.string().min(1),
  priceMin: z.number().int().min(10000).max(100000000).optional(),
  priceMax: z.number().int().min(10000).max(150000000).nullable().optional(),
  estimatedDuration: z.string().min(2).max(120).optional(),
  priceNote: z.string().max(400).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  let items = detailingState;
  if (category && category !== "Semua Layanan") {
    items = items.filter((s) => s.category === category);
  }
  if (q) {
    items = items.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    total: items.length,
    services: items,
  });
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["admin", "owner"],
    requiredPermission: "admin.services",
  });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = DetailingPatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data pembaruan layanan detailing tidak valid.", issues: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const idx = detailingState.findIndex((s) => s.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Layanan detailing tidak ditemukan." }, { status: 404 });
    }

    const cur = detailingState[idx];
    const updated: DetailingServiceItem = {
      ...cur,
      priceMin: parsed.data.priceMin ?? cur.priceMin,
      priceMax:
        parsed.data.priceMax === null ? undefined : parsed.data.priceMax ?? cur.priceMax,
      estimatedDuration: parsed.data.estimatedDuration ?? cur.estimatedDuration,
      priceNote: parsed.data.priceNote ?? cur.priceNote,
    };
    detailingState[idx] = updated;

    return NextResponse.json({
      ok: true,
      service: updated,
      updatedBy: auth.session.user.fullName,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui layanan detailing." }, { status: 500 });
  }
}
