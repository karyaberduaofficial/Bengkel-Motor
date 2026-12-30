import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addLiveCatalogProduct,
  getLiveCatalogPhotoAudit,
  getLiveCatalogProducts,
  updateLiveCatalogProduct,
} from "@/lib/catalog-service";
import { getAvailableStock } from "@/lib/format";
import { requireApiAuth } from "@/lib/session-server";
import type { ProductItem } from "@/lib/types";

const InventoryPatchSchema = z.object({
  productId: z.string().min(1),
  deltaPhysical: z.number().int().min(-500).max(500).optional(),
  physicalStock: z.number().int().min(0).max(9999).optional(),
  price: z.number().int().min(10000).optional(),
  imageUrl: z.string().max(400).optional(),
  reason: z.string().min(2).max(200).optional(),
});

const InventoryCreateSchema = z.object({
  action: z.literal("create"),
  sku: z.string().min(3).max(40),
  name: z.string().min(3).max(180),
  brand: z.string().min(2).max(80),
  category: z.string().min(2).max(80),
  subcategory: z.string().min(2).max(80).default("Umum"),
  type: z.enum(["Genuine OEM", "Aftermarket", "Modifikasi"]),
  featuredForMake: z.enum(["Ducati", "BMW Motorrad", "Kawasaki", "Aprilia"]),
  model: z.string().min(2).max(80),
  price: z.number().int().min(10000),
  physicalStock: z.number().int().min(0).max(9999),
  description: z.string().min(5).max(800),
  imageUrl: z.string().max(400).optional().default(""),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const type = searchParams.get("type");
  const make = searchParams.get("make");
  const model = searchParams.get("model");
  const brand = searchParams.get("brand");
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const q = searchParams.get("q")?.trim().toLowerCase();
  const limitParam = searchParams.get("limit");

  let items = getLiveCatalogProducts();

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
  if (model && model !== "Semua Model") {
    const mLower = model.toLowerCase();
    items = items.filter((p) =>
      p.fitments.some((f) => f.model.toLowerCase().includes(mLower))
    );
  }
  if (brand && brand !== "Semua Produsen") {
    items = items.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }
  if (minPrice > 0) {
    items = items.filter((p) => p.price >= minPrice);
  }
  if (maxPrice > 0) {
    items = items.filter((p) => p.price <= maxPrice);
  }
  if (q) {
    items = items.filter((p) => {
      const hay = `${p.sku} ${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.fitments
        .map((f) => `${f.make} ${f.model}`)
        .join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }

  const limit = limitParam === "all" ? items.length : Math.min(Number(limitParam) || 60, 500);

  return NextResponse.json({
    total: items.length,
    photoAudit: getLiveCatalogPhotoAudit(),
    products: items.slice(0, limit).map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      brand: p.brand,
      category: p.category,
      subcategory: p.subcategory,
      type: p.type,
      featuredForMake: p.featuredForMake,
      price: p.price,
      imageUrl: p.imageUrl,
      needsProductPhoto: Boolean(p.needsProductPhoto || !p.imageUrl),
      physicalStock: p.physicalStock,
      reservedStock: p.reservedStock,
      availableStock: getAvailableStock(p),
      fitments: p.fitments,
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

    if (raw?.action === "create") {
      const parsedCreate = InventoryCreateSchema.safeParse(raw);
      if (!parsedCreate.success) {
        return NextResponse.json(
          { error: "Data produk baru tidak valid atau belum lengkap." },
          { status: 422 }
        );
      }
      const d = parsedCreate.data;
      const created: ProductItem = {
        id: `prd-adm-${Date.now()}`,
        sku: d.sku.trim().toUpperCase(),
        name: d.name.trim(),
        brand: d.brand.trim(),
        featuredForMake: d.featuredForMake,
        category: d.category,
        subcategory: d.subcategory,
        type: d.type,
        price: d.price,
        imageUrl: d.imageUrl.trim(),
        needsProductPhoto: !d.imageUrl.trim(),
        description: d.description.trim(),
        specs: [
          `Produsen: ${d.brand.trim()}`,
          `Kompatibilitas utama: ${d.featuredForMake} ${d.model.trim()}`,
        ],
        warrantyLabel: "Garansi Resmi Bengkel & Distributor",
        warehouseBin: "RAK-ADM-01",
        physicalStock: d.physicalStock,
        reservedStock: 0,
        allocatedStock: 0,
        reorderLevel: 2,
        safetyCritical: d.category === "Brake System" || d.category === "Wheels & Tires",
        fitments: [
          {
            make: d.featuredForMake,
            model: d.model.trim(),
            yearFrom: 2021,
            yearTo: 2025,
            state: "Exact Fit",
            reviewer: auth.session.user.fullName,
            verifiedAt: new Date().toISOString().slice(0, 10),
          },
        ],
      };

      const res = addLiveCatalogProduct(created);
      if (!res.ok) {
        return NextResponse.json({ error: res.error }, { status: res.status });
      }
      return NextResponse.json(
        {
          ok: true,
          product: res.product,
          photoAudit: getLiveCatalogPhotoAudit(),
          updatedBy: auth.session.user.fullName,
        },
        { status: 201 }
      );
    }

    const parsed = InventoryPatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload inventori tidak valid." }, { status: 422 });
    }

    const res = updateLiveCatalogProduct(parsed.data.productId, {
      deltaPhysical: parsed.data.deltaPhysical,
      physicalStock: parsed.data.physicalStock,
      price: parsed.data.price,
      imageUrl: parsed.data.imageUrl,
    });
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({
      ok: true,
      sku: res.product.sku,
      product: res.product,
      photoAudit: getLiveCatalogPhotoAudit(),
      updatedBy: auth.session.user.fullName,
      role: auth.session.role,
      reason: parsed.data.reason || "UPDATE-INVENTORI",
    });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui inventori." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  return POST(req);
}
