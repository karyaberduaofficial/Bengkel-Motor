import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildConversationId,
  claimConversationDb,
  createStaffNotification,
  ensureCustomerConversation,
  formatStaffRoleLabel,
  getConversationById,
  listScopedConversations,
  markStaffNotificationsReadDb,
  persistChatMessage,
  selectActiveMechanic,
} from "@/lib/chat-db";
import { publishChatEvent } from "@/lib/chat-bus";
import { getServerSession } from "@/lib/session-server";
import { USER_ACCOUNTS } from "@/data/motocraft-data";
import { nowTimeWib } from "@/lib/format";
import type { ChatMessage, RoleCode } from "@/lib/types";

export const dynamic = "force-dynamic";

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

const ChatPostSchema = z.object({
  action: z.enum([
    "send_customer",
    "send_ai",
    "request_mechanic",
    "claim",
    "send_staff",
    "escalate",
    "resolve",
    "mark_notifications_read",
    // Legacy compatibility aliases
    "message",
    "handover",
  ]),
  conversationId: z.string().optional(),
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  vehicleContext: z.string().optional(),
  targetMake: z.string().nullable().optional(),
  targetStaffId: z.string().nullable().optional(),
  notificationId: z.string().optional(),
  status: z.enum(["bot", "waiting_staff", "in_progress", "resolved"]).optional(),
  assignedStaffId: z.string().nullable().optional(),
  assignedStaffName: z.string().nullable().optional(),
  reason: z.string().max(400).optional(),
  message: z
    .object({
      id: z.string().min(1),
      senderId: z.string().optional(),
      senderType: z.enum(["customer", "ai", "staff", "system"]),
      senderName: z.string().min(1),
      senderRoleLabel: z.string().optional(),
      text: z.string().min(1).max(6000),
      safetyWarning: z.string().optional(),
      recommendationId: z.string().optional(),
      recommendationTitle: z.string().optional(),
      recommendationRationale: z.string().optional(),
      oemProducts: z.array(z.any()).optional(),
      aftermarketProducts: z.array(z.any()).optional(),
      oemEmptyNote: z.string().optional(),
      aftermarketEmptyNote: z.string().optional(),
      products: z.array(z.any()).optional(),
      detailingServices: z.array(z.any()).optional(),
      actions: z.array(z.any()).optional(),
      attachments: z.array(AttachmentSchema).optional(),
      timestamp: z.string().optional(),
      deliveryStatus: z.enum(["sending", "sent", "delivered", "read", "failed"]).optional(),
      read: z.boolean().optional(),
    })
    .optional(),
});

const STAFF_ROLES: RoleCode[] = ["mechanic", "head_mechanic", "admin", "owner"];

export async function GET(req: Request) {
  const session = await getServerSession(req);
  const viewerId = session?.user.id ?? "usr-cust-1";
  const viewerRole: RoleCode = session?.role ?? "customer";
  const scoped = await listScopedConversations({
    viewerId,
    viewerRole,
    customerFallbackName: session?.user.fullName ?? "Bagas Pratama",
  });
  const primary = scoped.conversations[0];
  return NextResponse.json({
    ok: true,
    dbBacked: scoped.dbBacked,
    conversations: scoped.conversations,
    notifications: scoped.notifications,
    messages: primary?.messages ?? [],
    status: primary?.status ?? "bot",
    assignedStaffId: primary?.assignedStaffId ?? null,
    assignedStaffName: primary?.assignedStaffName ?? null,
  });
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = ChatPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload live chat tidak valid.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const session = await getServerSession(req);

    // 1. Mark notifications read (staff only)
    if (d.action === "mark_notifications_read") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json({ error: "Akses ditolak (RBAC)." }, { status: 403 });
      }
      await markStaffNotificationsReadDb({
        notificationId: d.notificationId,
        conversationId: d.conversationId,
        staffId: session.user.id,
      });
      return NextResponse.json({ ok: true });
    }

    // Resolve strict conversation owner (prevent customer A from writing into customer B's thread!)
    const isStaffCaller = Boolean(session && STAFF_ROLES.includes(session.role));
    let convId: string;
    let custId: string;
    let custName: string;

    if (isStaffCaller && d.conversationId) {
      const existing = await getConversationById(d.conversationId);
      convId = d.conversationId;
      custId = existing?.customerId ?? d.customerId ?? "usr-cust-1";
      custName = existing?.customerName ?? d.customerName ?? "Bagas Pratama";
    } else if (session?.role === "customer") {
      custId = session.user.id;
      custName = session.user.fullName;
      convId = buildConversationId(custId);
    } else {
      custId = d.customerId && USER_ACCOUNTS.some((u) => u.id === d.customerId && u.role === "customer")
        ? d.customerId
        : "usr-cust-1";
      const found = USER_ACCOUNTS.find((u) => u.id === custId);
      custName = found?.fullName ?? d.customerName ?? "Bagas Pratama";
      convId = buildConversationId(custId);
    }

    const vehicleContext =
      d.vehicleContext || "Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392";

    await ensureCustomerConversation({
      customerId: custId,
      customerName: custName,
      vehicleContext,
      targetMake: d.targetMake ?? null,
    });

    // 2. CUSTOMER SENDS MESSAGE
    if (d.action === "send_customer" || (d.action === "message" && d.message?.senderType === "customer")) {
      if (!d.message) {
        return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
      }
      const existingConv = await getConversationById(convId);
      const isRoutedToStaff =
        existingConv?.status === "waiting_staff" ||
        existingConv?.status === "in_progress" ||
        d.status === "waiting_staff";

      const msg: ChatMessage = {
        ...(d.message as ChatMessage),
        conversationId: convId,
        senderId: custId,
        senderType: "customer",
        senderName: custName,
        senderRoleLabel: "Pelanggan",
        timestamp: d.message.timestamp || nowTimeWib(),
        deliveryStatus: "delivered",
        read: false,
      };

      const saved = await persistChatMessage({
        conversationId: convId,
        message: msg,
        senderId: custId,
        setStatus: isRoutedToStaff ? existingConv?.status || "waiting_staff" : undefined,
        markUnanswered: isRoutedToStaff,
        incrementUnreadForStaff: isRoutedToStaff,
      });

      if (isRoutedToStaff && saved.inserted) {
        const targetStaff = existingConv?.assignedStaffId || null;
        await createStaffNotification({
          conversationId: convId,
          targetStaffId: targetStaff,
          type: "chat_customer_message",
          customerId: custId,
          customerName: custName,
          vehicleContext,
          preview: msg.text,
          targetRoute: "/mekanik?tab=chat",
        });
      }

      publishChatEvent({
        type: "message",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: saved.message,
        status: existingConv?.status ?? "bot",
        assignedStaffId: existingConv?.assignedStaffId ?? null,
        assignedStaffName: existingConv?.assignedStaffName ?? null,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        appended: saved.inserted,
        deduplicated: !saved.inserted,
        conversation: updated,
      });
    }

    // 3. PERSIST AI ASSISTANT REPLY
    if (d.action === "send_ai") {
      if (!d.message) {
        return NextResponse.json({ error: "Payload balasan AI tidak lengkap." }, { status: 400 });
      }
      const msg: ChatMessage = {
        ...(d.message as ChatMessage),
        conversationId: convId,
        senderId: "ai-assistant",
        senderType: "ai",
        senderRoleLabel: "AI Assistant",
        timestamp: d.message.timestamp || nowTimeWib(),
        deliveryStatus: "read",
        read: true,
      };
      const saved = await persistChatMessage({
        conversationId: convId,
        message: msg,
        senderId: "ai-assistant",
      });
      publishChatEvent({
        type: "message",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: saved.message,
      });
      const updated = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        appended: saved.inserted,
        deduplicated: !saved.inserted,
        conversation: updated,
      });
    }

    // 4. REQUEST MECHANIC / STAFF HANDOVER (routes to specialist mechanic + starts 5s SLA escalation timer!)
    if (d.action === "request_mechanic" || d.action === "handover") {
      const targetMechanic = selectActiveMechanic({
        targetMake: d.targetMake ?? "Ducati",
        preferredStaffId: d.targetStaffId ?? null,
      });
      const assignedId = targetMechanic?.id ?? null;
      const assignedLabel = targetMechanic
        ? `${targetMechanic.fullName} (${formatStaffRoleLabel(targetMechanic)})`
        : "Tim Mekanik Aktif";

      const sysMsg: ChatMessage = d.message
        ? {
            ...(d.message as ChatMessage),
            conversationId: convId,
            senderId: "system",
            senderType: "system",
            timestamp: d.message.timestamp || nowTimeWib(),
            deliveryStatus: "delivered",
            read: true,
          }
        : {
            id: `sys-handover-${convId}-${Date.now()}`,
            conversationId: convId,
            senderId: "system",
            senderType: "system",
            senderName: "Jati Motor Atelier (MOTOCRAFT)",
            text: `Percakapan & seluruh riwayat Anda diteruskan ke ${assignedLabel} (Status: Menunggu Petugas). Target respons awal maksimal 5 detik saat petugas aktif; jika belum dibalas dalam 5 detik, sistem otomatis mengeskalasi ke mekanik aktif berikutnya.`,
            timestamp: nowTimeWib(),
            deliveryStatus: "delivered",
            read: true,
          };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
        senderId: "system",
        setStatus: "waiting_staff",
        assignedStaffId: assignedId,
        assignedStaffName: assignedLabel,
        markUnanswered: true,
        incrementUnreadForStaff: true,
        staffViewingBy: null,
      });

      await createStaffNotification({
        conversationId: convId,
        targetStaffId: assignedId,
        type: "chat_handover",
        customerId: custId,
        customerName: custName,
        vehicleContext,
        preview:
          d.reason ||
          `Permintaan konsultasi mekanik dari ${custName} — segera tanggapi (target SLA 5 detik).`,
        targetRoute: targetMechanic?.role === "mechanic" ? "/mekanik?tab=chat" : "/admin?tab=chat",
      });

      publishChatEvent({
        type: "meta",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: sysMsg,
        status: "waiting_staff",
        assignedStaffId: assignedId,
        assignedStaffName: assignedLabel,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        conversation: updated,
        assignedStaffId: assignedId,
        assignedStaffName: assignedLabel,
      });
    }

    // 5. STAFF CLAIM / OPEN CONVERSATION (RBAC enforced — only genuine staff opening updates status!)
    if (d.action === "claim") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json(
          { error: "Hanya mekanik, kepala mekanik, admin, atau owner yang dapat mengambil alih percakapan." },
          { status: 403 }
        );
      }
      const { systemMessage } = await claimConversationDb({
        conversationId: convId,
        staff: session.user,
      });
      const assignedLabel = `${session.user.fullName} (${formatStaffRoleLabel(session.user)})`;
      publishChatEvent({
        type: "meta",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: systemMessage,
        status: "in_progress",
        assignedStaffId: session.user.id,
        assignedStaffName: assignedLabel,
      });
      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    // 6. MECHANIC / STAFF SENDS REPLY (RBAC enforced — clears unanswered SLA timer & pushes live to customer!)
    if (d.action === "send_staff" || (d.action === "message" && d.message?.senderType === "staff")) {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json(
          { error: "Akses ditolak (403). Hanya mekanik atau staf berwenang yang dapat mengirim balasan staf." },
          { status: 403 }
        );
      }
      if (!d.message) {
        return NextResponse.json({ error: "Balasan tidak boleh kosong." }, { status: 400 });
      }
      const roleLabel = formatStaffRoleLabel(session.user);
      const assignedLabel = `${session.user.fullName} (${roleLabel})`;

      const staffMsg: ChatMessage = {
        ...(d.message as ChatMessage),
        conversationId: convId,
        senderId: session.user.id,
        senderType: "staff",
        senderName: session.user.fullName,
        senderRoleLabel: roleLabel,
        timestamp: d.message.timestamp || nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };

      const saved = await persistChatMessage({
        conversationId: convId,
        message: staffMsg,
        senderId: session.user.id,
        setStatus: "in_progress",
        assignedStaffId: session.user.id,
        assignedStaffName: assignedLabel,
        clearUnanswered: true,
        markCustomerMessagesRead: true,
        incrementUnreadForCustomer: true,
        staffViewingBy: assignedLabel,
      });

      await markStaffNotificationsReadDb({ conversationId: convId });

      publishChatEvent({
        type: "message",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: saved.message,
        status: "in_progress",
        assignedStaffId: session.user.id,
        assignedStaffName: assignedLabel,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        appended: saved.inserted,
        deduplicated: !saved.inserted,
        conversation: updated,
      });
    }

    // 7. MANUAL ESCALATION / REASSIGNMENT TO ANOTHER ACTIVE MECHANIC/STAFF
    if (d.action === "escalate") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json({ error: "Akses ditolak (403)." }, { status: 403 });
      }
      const target = USER_ACCOUNTS.find((u) => u.id === d.targetStaffId);
      if (!target) {
        return NextResponse.json({ error: "Mekanik/staf tujuan tidak ditemukan." }, { status: 404 });
      }
      const targetRole = formatStaffRoleLabel(target);
      const assignedLabel = `${target.fullName} (${targetRole})`;
      const sysMsg: ChatMessage = {
        id: `sys-esc-${convId}-${Date.now()}`,
        conversationId: convId,
        senderId: session.user.id,
        senderType: "system",
        senderName: "Jati Motor Atelier (MOTOCRAFT)",
        text: `Percakapan dialihkan oleh ${session.user.fullName} kepada ${assignedLabel} yang sedang aktif agar pelanggan segera memperoleh jawaban teknis.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
        senderId: session.user.id,
        setStatus: "waiting_staff",
        assignedStaffId: target.id,
        assignedStaffName: assignedLabel,
        markUnanswered: true,
        staffViewingBy: null,
      });

      await createStaffNotification({
        conversationId: convId,
        targetStaffId: target.id,
        type: "chat_escalated",
        customerId: custId,
        customerName: custName,
        vehicleContext,
        preview: `Dialihkan dari ${session.user.fullName} kepada ${target.fullName}`,
        targetRoute: target.role === "mechanic" ? "/mekanik?tab=chat" : "/admin?tab=chat",
      });

      publishChatEvent({
        type: "meta",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: sysMsg,
        status: "waiting_staff",
        assignedStaffId: target.id,
        assignedStaffName: assignedLabel,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    // 8. RESOLVE STAFF SESSION (returns to AI Assistant ready mode while keeping full DB history)
    if (d.action === "resolve") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json({ error: "Akses ditolak (403)." }, { status: 403 });
      }
      const sysMsg: ChatMessage = {
        id: `sys-res-${convId}-${Date.now()}`,
        conversationId: convId,
        senderId: session.user.id,
        senderType: "system",
        senderName: "Jati Motor Atelier (MOTOCRAFT)",
        text: `Sesi konsultasi staf ditandai Selesai oleh ${session.user.fullName}. Seluruh riwayat tetap tersimpan aman di database, dan AI Assistant siap membantu kembali kapan saja.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "read",
        read: true,
      };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
        senderId: session.user.id,
        setStatus: "resolved",
        assignedStaffId: null,
        assignedStaffName: null,
        clearUnanswered: true,
        markCustomerMessagesRead: true,
        staffViewingBy: null,
      });

      await markStaffNotificationsReadDb({ conversationId: convId });

      publishChatEvent({
        type: "meta",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: sysMsg,
        status: "resolved",
        assignedStaffId: null,
        assignedStaffName: null,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[POST /api/chat/messages]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pesan live chat ke database." },
      { status: 500 }
    );
  }
}
