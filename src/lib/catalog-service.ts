import {
  auditCatalogPhotoUniqueness,
  FULL_CATALOG_PRODUCTS,
} from "@/data/catalog-products";
import type { ProductItem } from "@/lib/types";

declare global {
  // eslint-disable-next-line no-var
  var __MOTOCRAFT_LIVE_CATALOG__: ProductItem[] | undefined;
}

function cloneCatalog(items: ProductItem[]): ProductItem[] {
  return items.map((item) => ({
    ...item,
    specs: [...item.specs],
    fitments: item.fitments.map((f) => ({ ...f })),
  }));
}

/**
 * Shared live catalog source of truth used by BOTH `/api/inventory` (Katalog & Admin)
 * and `/api/chat/ai` (Live Chat product recommendations), ensuring price, stock,
 * compatibility, and photo updates made by Admin immediately reflect in Live Chat.
 */
export function getLiveCatalogProducts(): ProductItem[] {
  if (!globalThis.__MOTOCRAFT_LIVE_CATALOG__) {
    globalThis.__MOTOCRAFT_LIVE_CATALOG__ = cloneCatalog(FULL_CATALOG_PRODUCTS);
  }
  return globalThis.__MOTOCRAFT_LIVE_CATALOG__;
}

export function getLiveCatalogPhotoAudit() {
  return auditCatalogPhotoUniqueness(getLiveCatalogProducts());
}

export function findLiveCatalogProduct(idOrSku: string): ProductItem | undefined {
  const key = idOrSku.trim().toLowerCase();
  return getLiveCatalogProducts().find(
    (p) => p.id.toLowerCase() === key || p.sku.toLowerCase() === key
  );
}

export function updateLiveCatalogProduct(
  productIdOrSku: string,
  patch: {
    deltaPhysical?: number;
    physicalStock?: number;
    price?: number;
    imageUrl?: string;
    name?: string;
  }
): { ok: true; product: ProductItem } | { ok: false; error: string; status: number } {
  const catalog = getLiveCatalogProducts();
  const idx = catalog.findIndex(
    (p) => p.id === productIdOrSku || p.sku === productIdOrSku
  );
  if (idx === -1) {
    return { ok: false, error: "Produk tidak ditemukan di katalog.", status: 404 };
  }

  const current = catalog[idx];
  const nextPhysical =
    patch.physicalStock !== undefined
      ? patch.physicalStock
      : patch.deltaPhysical !== undefined
      ? current.physicalStock + patch.deltaPhysical
      : current.physicalStock;

  if (nextPhysical < current.reservedStock + current.allocatedStock) {
    return {
      ok: false,
      error: "Stok fisik tidak boleh lebih kecil dari stok yang sedang direservasi/dialokasikan.",
      status: 422,
    };
  }

  let nextImageUrl = current.imageUrl;
  let nextNeedsPhoto = current.needsProductPhoto ?? !current.imageUrl;

  if (patch.imageUrl !== undefined) {
    const cleanUrl = patch.imageUrl.trim();
    if (cleanUrl) {
      const conflict = catalog.find(
        (other) => other.id !== current.id && other.imageUrl.trim() === cleanUrl
      );
      if (conflict) {
        return {
          ok: false,
          error: `URL foto tersebut sudah digunakan oleh SKU ${conflict.sku} (${conflict.name}). Setiap produk wajib memakai foto yang unik.`,
          status: 409,
        };
      }
      nextImageUrl = cleanUrl;
      nextNeedsPhoto = false;
    } else {
      nextImageUrl = "";
      nextNeedsPhoto = true;
    }
  }

  const updated: ProductItem = {
    ...current,
    name: patch.name?.trim() ? patch.name.trim() : current.name,
    price: patch.price !== undefined ? patch.price : current.price,
    physicalStock: nextPhysical,
    imageUrl: nextImageUrl,
    needsProductPhoto: nextNeedsPhoto,
  };

  catalog[idx] = updated;
  return { ok: true, product: updated };
}

export function addLiveCatalogProduct(
  newItem: ProductItem
): { ok: true; product: ProductItem } | { ok: false; error: string; status: number } {
  const catalog = getLiveCatalogProducts();
  const skuExists = catalog.some(
    (p) => p.sku.toLowerCase() === newItem.sku.trim().toLowerCase()
  );
  if (skuExists) {
    return { ok: false, error: `SKU ${newItem.sku} sudah terdaftar.`, status: 409 };
  }

  const cleanUrl = newItem.imageUrl.trim();
  if (cleanUrl) {
    const conflict = catalog.find((other) => other.imageUrl.trim() === cleanUrl);
    if (conflict) {
      return {
        ok: false,
        error: `Foto produk sudah digunakan oleh SKU ${conflict.sku}. Gunakan foto produk yang unik atau kosongkan sementara.`,
        status: 409,
      };
    }
  }

  const sanitized: ProductItem = {
    ...newItem,
    imageUrl: cleanUrl,
    needsProductPhoto: !cleanUrl,
  };
  catalog.unshift(sanitized);
  return { ok: true, product: sanitized };
}
