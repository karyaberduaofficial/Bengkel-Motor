import { NextResponse } from "next/server";
import { z } from "zod";
import { generateMotocraftAiReply } from "@/lib/chat-ai-engine";
import { USER_ACCOUNTS } from "@/data/motocraft-data";

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(1500),
  vehicleContext: z.string().optional(),
  turnCount: z.number().int().min(0).optional(),
  idempotencyKey: z.string().max(120).optional(),
  seenProductIds: z.array(z.string()).max(120).optional(),
  mechanicId: z.string().optional(),
  history: z
    .array(
      z.object({
        senderType: z.string(),
        text: z.string(),
      })
    )
    .max(16)
    .optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pesan tidak valid." }, { status: 400 });
    }

    const mechanic = parsed.data.mechanicId
      ? USER_ACCOUNTS.find((u) => u.id === parsed.data.mechanicId) ?? null
      : USER_ACCOUNTS.find((u) => u.id === "usr-mech-4") ?? null;

    const result = generateMotocraftAiReply({
      message: parsed.data.message,
      vehicleContext: parsed.data.vehicleContext,
      turnCount: parsed.data.turnCount,
      idempotencyKey: parsed.data.idempotencyKey,
      seenProductIds: parsed.data.seenProductIds,
      history: parsed.data.history,
      mechanic,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Gagal memproses pesan chat." }, { status: 500 });
  }
}
