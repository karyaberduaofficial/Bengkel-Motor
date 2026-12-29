import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendServerChatMessage,
  getServerChatSnapshot,
  updateServerChatMeta,
} from "@/lib/chat-bus";
import type { ChatMessage } from "@/lib/types";

const AttachmentSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  kind: z.enum(["image", "video", "document"]),
  url: z.string(),
  previewDataUrl: z.string().optional(),
  uploadedAt: z.string(),
  uploadedBy: z.string(),
});

const ChatActionSchema = z.object({
  action: z.enum(["message", "handover", "claim", "escalate", "resolve"]),
  message: z
    .object({
      id: z.string().min(1),
      senderType: z.enum(["customer", "ai", "staff", "system"]),
      senderName: z.string().min(1),
      senderRoleLabel: z.string().optional(),
      text: z.string().min(1).max(3000),
      attachments: z.array(AttachmentSchema).optional(),
      timestamp: z.string(),
      deliveryStatus: z.enum(["sending", "sent", "delivered", "read", "failed"]).optional(),
      read: z.boolean().default(false),
    })
    .optional(),
  status: z.enum(["bot", "waiting_staff", "in_progress", "resolved"]).optional(),
  assignedStaffId: z.string().nullable().optional(),
  assignedStaffName: z.string().nullable().optional(),
  note: z.string().max(400).optional(),
});

export async function GET() {
  return NextResponse.json({
    ok: true,
    ...getServerChatSnapshot(),
  });
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = ChatActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload pesan real-time tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let appended = false;

    if (d.status !== undefined || d.assignedStaffName !== undefined || d.assignedStaffId !== undefined) {
      updateServerChatMeta({
        status: d.status,
        assignedStaffId: d.assignedStaffId,
        assignedStaffName: d.assignedStaffName,
        note: d.note,
      });
    }

    if (d.message) {
      appended = appendServerChatMessage(d.message as ChatMessage);
    }

    return NextResponse.json({
      ok: true,
      appended,
      deduplicated: d.message ? !appended : false,
      snapshot: getServerChatSnapshot(),
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengirim event chat real-time." },
      { status: 500 }
    );
  }
}
