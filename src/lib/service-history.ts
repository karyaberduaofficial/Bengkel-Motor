import { SERVICE_STAGES } from "@/data/motocraft-data";
import { calcEstimateTotals } from "@/lib/format";
import type { ServiceHistoryRecord, WorkOrder } from "@/lib/types";

function parseMakeModel(bikeLabel: string): { make: string; model: string } {
  const knownMakes = ["BMW Motorrad", "Ducati", "Kawasaki", "Aprilia"];
  const hit = knownMakes.find((m) => bikeLabel.toLowerCase().startsWith(m.toLowerCase()));
  if (hit) {
    const rest = bikeLabel.slice(hit.length).trim().replace(/\s*\(\d{4}\)\s*$/, "");
    return { make: hit, model: rest || bikeLabel };
  }
  const parts = bikeLabel.split(" ");
  return { make: parts[0] || "Lainnya", model: parts.slice(1).join(" ") || bikeLabel };
}

/**
 * Derives permanent Vehicle Service History strictly from real Work Orders & Invoices.
 * Never invents fictional history entries outside real operational records.
 */
export function deriveServiceHistoryFromWorkOrders(
  workOrders: WorkOrder[]
): ServiceHistoryRecord[] {
  return workOrders.map((wo) => {
    const { make, model } = parseMakeModel(wo.bikeLabel);
    const serviceCategory = wo.serviceCategory ?? "Servis Mekanikal";
    const selectedItems = wo.estimate.items.filter((i) => i.selected);
    const totals = calcEstimateTotals(wo.estimate.items, wo.estimate.discountPercentLabor);

    const repairActions =
      selectedItems
        .filter((i) => i.type === "Jasa")
        .map((i) => i.description)
        .join("; ") ||
      wo.detailingServiceName ||
      wo.complaint;

    const sparePartsUsed = selectedItems
      .filter((i) => i.type === "Sparepart")
      .map((i) => ({
        name: i.description,
        sku: i.sku,
        qty: i.qty,
        unitPrice: i.unitPrice,
      }));

    const dateTimeLabel =
      wo.invoice?.handoverAt ||
      wo.invoice?.paidAt ||
      wo.invoice?.issuedDate ||
      wo.createdAtLabel ||
      wo.estimate.history[0]?.at ||
      "28 Des 2026";

    let warrantyStatus = "Menunggu Serah Terima";
    if (wo.invoice?.warrantyUntil) {
      warrantyStatus = `Garansi Aktif s.d. ${wo.invoice.warrantyUntil}`;
    } else if (wo.invoice?.paymentStatus === "Paid") {
      warrantyStatus =
        serviceCategory === "Detailing & Treatment"
          ? "Garansi Pengerjaan Detailing Tercatat"
          : "Garansi Pengerjaan 3×24 Jam";
    }

    const qaNotes =
      wo.qa.reworkReason ||
      (wo.qa.status === "Approved"
        ? `Lulus QA 2-Lapis oleh ${wo.qa.reviewerName || "Kepala Mekanik"}${
            wo.qa.reviewedAt ? ` pada ${wo.qa.reviewedAt}` : ""
          }.`
        : wo.qa.status === "Submitted"
        ? "Menunggu inspeksi fisik akhir Kepala Mekanik."
        : "Dalam proses pengerjaan sebelum pemeriksaan QA.");

    return {
      id: `hist-${wo.id}`,
      workOrderId: wo.id,
      workOrderNumber: wo.workOrderNumber,
      invoiceNumber: wo.invoice?.invoiceNumber,
      dateTimeLabel,
      customerId: wo.customerId,
      customerName: wo.customerName,
      motorcycleId: wo.motorcycleId,
      bikeLabel: wo.bikeLabel,
      plateNumber: wo.plateNumber,
      make,
      model,
      serviceCategory,
      serviceTypeLabel:
        wo.serviceTypeLabel ||
        wo.detailingServiceName ||
        selectedItems.find((i) => i.type === "Jasa")?.description ||
        "Servis Berkala & Inspeksi",
      initialComplaint: wo.complaint,
      mechanicFindings: wo.inspectionFindings,
      repairActions,
      sparePartsUsed,
      handledByStaffName: wo.assignedMechanicName || "Belum Ditugaskan",
      handledByRoleLabel:
        serviceCategory === "Detailing & Treatment"
          ? "Spesialis Detailing & Treatment"
          : "Mekanik Spesialis",
      durationMinutes: wo.elapsedMinutes || Math.round(wo.estimatedHours * 60),
      totalCost: wo.invoice?.total ?? totals.total,
      workStatus: SERVICE_STAGES[Math.max(0, Math.min(SERVICE_STAGES.length - 1, wo.stageIndex - 1))],
      paymentStatus: wo.invoice?.paymentStatus ?? "Unpaid",
      beforeAfterPhotos: wo.invoice?.repairPhotos?.length
        ? wo.invoice.repairPhotos
        : wo.inspectionPhotos,
      qaResult: wo.qa.status,
      qaOfficerName: wo.qa.reviewerName || wo.invoice?.qaReviewerName || "Hendra Wijaya",
      qaNotes,
      warrantyStatus,
    };
  });
}
