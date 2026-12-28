import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_PRODUCTS } from "@/data/motocraft-data";
import { getAvailableStock } from "@/lib/format";
import { requireApiAuth } from "@/lib/session-server";

const InventoryUpdateSchema = z.object({
  productId: z.string().min(1),
  deltaPhysical: z.number().int().min(-500).max(500).optional(),
  price: z.number().int().min(10000).optional(),
  reason: z.string().min(2).max(200),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const type = searchParams.get("type");
  const make = searchParams.get("make");

  let items = INITIAL_PRODUCTS;
  if (category && category !== "Semua Kategori") {
    items = items.filter((p) => p.category === category);
  }
  if (type && type !== "Semua") {
    items = items.filter((p) => p.type === type);
  }
  if (make && make !== "Semua Merek") {
    items = items.filter(
      (p) => p.featuredForMake === make || p.fitments.some((f) => f.make === make)
    );
  }

  return NextResponse.json({
    total: items.length,
    products: items.slice(0, 50).map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      subcategory: p.subcategory,
      type: p.type,
      price: p.price,
      availableStock: getAvailableStock(p),
    })),
  });
}

export async function POST(req: Request) {
  // Strictly Admin & Owner ONLY (Mechanic, Cashier, Customer get 403)
  const auth = await requireApiAuth(req, {
    allowedRoles: ["admin", "owner"],
    requiredPermission: "inventory.manage",
  });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = InventoryUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload inventori tidak valid." }, { status: 422 });
    }
    const target = INITIAL_PRODUCTS.find((p) => p.id === parsed.data.productId);
    if (!target) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      ok: true,
      sku: target.sku,
      updatedBy: auth.session.user.fullName,
      role: auth.session.role,
      reason: parsed.data.reason,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui inventori." }, { status: 500 });
  }
}
