import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_WORKSHOP_SETTINGS } from "@/data/motocraft-data";
import { requireApiAuth } from "@/lib/session-server";
import type { WorkshopSettings } from "@/lib/types";

let settingsState: WorkshopSettings = { ...INITIAL_WORKSHOP_SETTINGS };

const SettingsPatchSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .max(24)
    .refine(
      (v) => v === "" || /^\+?[0-9\s\-]{9,20}$/.test(v),
      "Nomor WhatsApp harus berupa angka internasional valid (contoh: 62812xxxxxxx) atau dikosongkan."
    )
    .optional(),
  whatsappDefaultMessage: z.string().trim().min(5).max(300).optional(),
  staffChatOnline: z.boolean().optional(),
  workshopHours: z.string().trim().min(5).max(120).optional(),
});

export async function GET() {
  const digits = settingsState.whatsappNumber.replace(/\D/g, "");
  return NextResponse.json({
    settings: settingsState,
    whatsappConfigured: digits.length >= 9,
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
    const parsed = SettingsPatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Format pengaturan layanan tidak valid.", issues: parsed.error.flatten() },
        { status: 422 }
      );
    }

    settingsState = {
      ...settingsState,
      whatsappNumber:
        parsed.data.whatsappNumber !== undefined
          ? parsed.data.whatsappNumber
          : settingsState.whatsappNumber,
      whatsappDefaultMessage:
        parsed.data.whatsappDefaultMessage ?? settingsState.whatsappDefaultMessage,
      staffChatOnline:
        parsed.data.staffChatOnline !== undefined
          ? parsed.data.staffChatOnline
          : settingsState.staffChatOnline,
      workshopHours: parsed.data.workshopHours ?? settingsState.workshopHours,
      updatedAt: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      updatedBy: auth.session.user.fullName,
    };

    const digits = settingsState.whatsappNumber.replace(/\D/g, "");
    return NextResponse.json({
      ok: true,
      settings: settingsState,
      whatsappConfigured: digits.length >= 9,
    });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
