const CANONICAL_ORIGIN =
  process.env.NEXT_PUBLIC_APP_URL || "https://motocraft-bengkel-motor.vercel.app";

export function buildInvoiceVerifyUrl(invoiceNumber: string, workOrderNumber: string): string {
  const params = new URLSearchParams({
    type: "invoice",
    code: invoiceNumber,
    ref: workOrderNumber,
  });
  return `${CANONICAL_ORIGIN}/verifikasi?${params.toString()}`;
}

export function buildBookingVerifyUrl(bookingNumber: string, qrToken: string): string {
  const params = new URLSearchParams({
    type: "booking",
    code: bookingNumber,
    token: qrToken,
  });
  return `${CANONICAL_ORIGIN}/verifikasi?${params.toString()}`;
}

export function buildReservationVerifyUrl(reservationCode: string, sku: string): string {
  const params = new URLSearchParams({
    type: "reservation",
    code: reservationCode,
    sku,
  });
  return `${CANONICAL_ORIGIN}/verifikasi?${params.toString()}`;
}
