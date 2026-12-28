export function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("id-ID").format(n);
}

export function getAvailableStock(p: {
  physicalStock: number;
  reservedStock: number;
  allocatedStock: number;
}): number {
  return Math.max(0, p.physicalStock - p.reservedStock - p.allocatedStock);
}

export function nowWibLabel(): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date());
  } catch {
    return "Baru saja";
  }
}

export function nowTimeWib(): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date());
  } catch {
    return "Sekarang";
  }
}

export function calcEstimateTotals(
  items: { type: "Jasa" | "Sparepart"; qty: number; unitPrice: number; selected: boolean }[],
  discountPercentLabor: number
) {
  const active = items.filter((i) => i.selected);
  const laborSubtotal = active
    .filter((i) => i.type === "Jasa")
    .reduce((acc, i) => acc + i.qty * i.unitPrice, 0);
  const partsSubtotal = active
    .filter((i) => i.type === "Sparepart")
    .reduce((acc, i) => acc + i.qty * i.unitPrice, 0);
  const subtotal = laborSubtotal + partsSubtotal;
  const discount = Math.round((laborSubtotal * discountPercentLabor) / 100);
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.11);
  const total = taxable + tax;
  return { laborSubtotal, partsSubtotal, subtotal, discount, tax, total };
}
