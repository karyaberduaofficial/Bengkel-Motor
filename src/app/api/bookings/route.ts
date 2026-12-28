import { NextResponse } from "next/server";
import { z } from "zod";

const BookingCreateSchema = z.object({
  motorcycleId: z.string().min(1),
  serviceTypes: z.array(z.string()).min(1),
  odometerAtBooking: z.number().int().min(0).max(500000),
  symptoms: z.string().min(3).max(1500),
  scheduledDate: z.string().min(8),
  slotTime: z.string().min(4),
  // Explicit server rejection if client attempts to pass mechanicId (PRD Core Business Rule #1)
  mechanicId: z.undefined({
    invalid_type_error: "Pelanggan tidak diperkenankan memilih mekanik secara manual.",
  }),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    if ("mechanicId" in raw && raw.mechanicId) {
      return NextResponse.json(
        {
          error:
            "Aturan bisnis MOTOCRAFT: Pelanggan tidak dapat memilih mekanik. Penugasan dilakukan internal oleh Kepala Mekanik.",
        },
        { status: 400 }
      );
    }
    const parsed = BookingCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data booking tidak lengkap atau tidak valid.", issues: parsed.error.flatten() },
        { status: 422 }
      );
    }
    const bookingNumber = `MC-BK-2026-${Math.floor(430 + Math.random() * 500)}`;
    const qrToken = `MC-QR-${bookingNumber.slice(-4)}-${Date.now().toString(36).toUpperCase()}`;
    return NextResponse.json(
      {
        status: "PENDING_VERIFICATION",
        bookingNumber,
        qrToken,
        message: "Booking diterima dan menunggu verifikasi slot oleh Admin.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Gagal memproses booking." }, { status: 500 });
  }
}
