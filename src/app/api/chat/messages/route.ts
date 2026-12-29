import { NextResponse } from "next/server";
import { z } from "zod";
import { generateMotocraftAiReply } from "@/lib/chat-ai-engine";
import {
  createStaffNotification,
  ensureCustomerMechanicConversation,
  formatMechanicSenderName,
  formatStaffRoleLabel,
  getConversationById,
  listScopedConversations,
  markStaffNotificationsReadDb,
  persistChatMessage,
  resolveMechanicAccount,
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
    "connect_mechanic",
    "send_customer",
    "request_mechanic",
    "claim",
    "takeover",
    "resume_ai",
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
  mechanicId: z.string().optional(),
  vehicleContext: z.string().optional(),
  targetStaffId: z.string().nullable().optional(),
  notificationId: z.string().optional(),
  idempotencyKey: z.string().max(120).optional(),
  seenProductIds: z.array(z.string()).max(150).optional(),
  reason: z.string().max(400).optional(),
  message: z
    .object({
      id: z.string().min(1),
      senderId: z.string().optional(),
      senderType: z.enum(["customer", "ai", "staff", "system"]),
      senderName: z.string().min(1),
      senderRoleLabel: z.string().optional(),
      text: z.string().min(1).max(6000),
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
    mechanicId: primary?.mechanicId ?? "usr-mech-4",
    mechanicName: primary?.mechanicName ?? "Andi Kusnadi",
    aiAutopilotEnabled: primary?.aiAutopilotEnabled ?? true,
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

    // Strict ownership resolution: customers can NEVER access another customer's conversation
    const isStaffCaller = Boolean(session && STAFF_ROLES.includes(session.role));
    let convId: string;
    let custId: string;
    let custName: string;
    let mechanic = resolveMechanicAccount(d.mechanicId);

    if (isStaffCaller && d.conversationId) {
      const existing = await getConversationById(d.conversationId);
      if (existing) {
        convId = existing.id;
        custId = existing.customerId;
        custName = existing.customerName;
        mechanic = resolveMechanicAccount(existing.mechanicId);
      } else {
        const created = await ensureCustomerMechanicConversation({
          customerId: d.customerId || "usr-cust-1",
          customerName: d.customerName || "Bagas Pratama",
          mechanicId: d.mechanicId || session!.user.id,
          vehicleContext: d.vehicleContext,
        });
        convId = created.conversationId;
        mechanic = created.mechanic;
        custId = d.customerId || "usr-cust-1";
        custName = d.customerName || "Bagas Pratama";
      }
    } else {
      if (session?.role === "customer") {
        custId = session.user.id;
        custName = session.user.fullName;
      } else {
        const foundCust = d.customerId
          ? USER_ACCOUNTS.find((u) => u.id === d.customerId && u.role === "customer")
          : undefined;
        custId = foundCust ? foundCust.id : "usr-cust-1";
        custName = foundCust?.fullName ?? d.customerName ?? "Bagas Pratama";
      }

      // If caller passed a conversationId belonging to this exact customer, honor its mechanic
      if (d.conversationId && d.conversationId.startsWith(`conv-${custId}-`)) {
        const existing = await getConversationById(d.conversationId);
        if (existing) {
          convId = existing.id;
          mechanic = resolveMechanicAccount(existing.mechanicId);
        } else {
          const ensured = await ensureCustomerMechanicConversation({
            customerId: custId,
            customerName: custName,
            mechanicId: d.mechanicId,
            vehicleContext: d.vehicleContext,
          });
          convId = ensured.conversationId;
          mechanic = ensured.mechanic;
        }
      } else {
        const ensured = await ensureCustomerMechanicConversation({
          customerId: custId,
          customerName: custName,
          mechanicId: d.mechanicId,
          vehicleContext: d.vehicleContext,
        });
        convId = ensured.conversationId;
        mechanic = ensured.mechanic;
      }
    }

    const vehicleContext =
      d.vehicleContext || "Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392";

    // 2. CUSTOMER CONNECTS / SWITCHES TO A SPECIFIC MECHANIC CHANNEL
    if (d.action === "connect_mechanic") {
      const conv = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        conversation: conv,
      });
    }

    // 3. CUSTOMER SENDS MESSAGE -> BACKEND PERSISTS + NOTIFIES MECHANIC + AI RESPONDS THROUGH MECHANIC ACCOUNT!
    if (
      d.action === "send_customer" ||
      (d.action === "message" && d.message?.senderType === "customer")
    ) {
      if (!d.message) {
        return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
      }
      const beforeConv = await getConversationById(convId);
      const aiAutopilot = beforeConv ? beforeConv.aiAutopilotEnabled : true;
      const connectedMechanic = resolveMechanicAccount(beforeConv?.mechanicId ?? mechanic.id);

      const deterministicCustId = d.idempotencyKey
        ? `msg-cust-${d.idempotencyKey}`
        : d.message.id;

      const customerMsg: ChatMessage = {
        ...(d.message as ChatMessage),
        id: deterministicCustId,
        conversationId: convId,
        senderId: custId,
        senderType: "customer",
        senderSource: "customer",
        senderName: custName,
        senderRoleLabel: "Pelanggan",
        timestamp: d.message.timestamp || nowTimeWib(),
        deliveryStatus: aiAutopilot ? "read" : "delivered",
        read: aiAutopilot,
      };

      const savedCust = await persistChatMessage({
        conversationId: convId,
        message: customerMsg,
        senderId: custId,
        markUnanswered: !aiAutopilot,
        incrementUnreadForStaff: true,
      });

      // Always notify the connected mechanic in real time when a customer sends a new message
      if (savedCust.inserted) {
        await createStaffNotification({
          conversationId: convId,
          targetStaffId: connectedMechanic.id,
          type: "chat_customer_message",
          customerId: custId,
          customerName: custName,
          vehicleContext,
          preview: customerMsg.text,
          targetRoute:
            connectedMechanic.role === "mechanic"
              ? "/mekanik?tab=chat"
              : connectedMechanic.role === "head_mechanic"
              ? "/kepala-mekanik?tab=chat"
              : "/admin?tab=chat",
        });
      }

      publishChatEvent({
        type: "message",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: savedCust.message,
      });

      let aiMessage: ChatMessage | null = null;

      // CORE MODEL (RANUM): If mechanic has NOT manually taken over (aiAutopilot === true),
      // backend processes message through AI Assistant & sends reply via connected mechanic's profile!
      if (aiAutopilot && savedCust.inserted) {
        const currentMessages = beforeConv?.messages ?? [];
        const dbSeenProductIds = Array.from(
          new Set([
            ...(d.seenProductIds ?? []),
            ...currentMessages.flatMap((m) => [
              ...(m.oemProducts ?? []).map((p) => p.id),
              ...(m.aftermarketProducts ?? []).map((p) => p.id),
              ...(m.products ?? []).map((p) => p.id),
            ]),
          ])
        );

        const aiResult = generateMotocraftAiReply({
          message: customerMsg.text,
          vehicleContext,
          turnCount: currentMessages.filter((m) => m.senderType === "customer").length,
          idempotencyKey: d.idempotencyKey || deterministicCustId,
          seenProductIds: dbSeenProductIds,
          history: currentMessages.slice(-14).map((m) => ({
            senderType: m.senderType,
            text: m.text,
          })),
          mechanic: connectedMechanic,
        });

        const builtAiMsg: ChatMessage = {
          id: `msg-ai-${deterministicCustId}`, // Deterministic ID prevents ANY duplicate AI reply on retry!
          conversationId: convId,
          senderId: connectedMechanic.id,
          senderType: "ai",
          senderSource: "ai_via_mechanic",
          senderName: formatMechanicSenderName(connectedMechanic),
          senderRoleLabel: "Asisten AI Mekanik",
          senderAvatarUrl: connectedMechanic.avatarUrl,
          senderSpecialty: connectedMechanic.specialtyMake || "Big Bike",
          text: aiResult.reply,
          safetyWarning: aiResult.safetyWarning,
          recommendationId: aiResult.recommendationId,
          recommendationTitle: aiResult.recommendationTitle,
          recommendationRationale: aiResult.recommendationRationale,
          oemProducts: aiResult.oemProducts,
          aftermarketProducts: aiResult.aftermarketProducts,
          oemEmptyNote: aiResult.oemEmptyNote,
          aftermarketEmptyNote: aiResult.aftermarketEmptyNote,
          detailingServices: aiResult.detailingServices,
          actions: aiResult.actions,
          timestamp: nowTimeWib(),
          deliveryStatus: "read",
          read: true,
        };

        const savedAi = await persistChatMessage({
          conversationId: convId,
          message: builtAiMsg,
          senderId: connectedMechanic.id,
          setStatus: aiResult.autoForwardToMechanic ? "waiting_staff" : "bot",
          markUnanswered: Boolean(aiResult.autoForwardToMechanic),
          markCustomerMessagesRead: !aiResult.autoForwardToMechanic,
        });

        if (savedAi.inserted) {
          aiMessage = savedAi.message;
          publishChatEvent({
            type: "message",
            timestamp: new Date().toISOString(),
            conversationId: convId,
            message: savedAi.message,
          });
        }
      }

      const updated = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        appended: savedCust.inserted,
        deduplicated: !savedCust.inserted,
        aiHandled: Boolean(aiMessage),
        customerMessage: savedCust.message,
        aiMessage,
        conversation: updated,
      });
    }

    // 4. CUSTOMER REQUESTS DIRECT HUMAN MECHANIC ATTENTION (keeps AI transparent until mechanic takes over)
    if (d.action === "request_mechanic" || d.action === "handover") {
      const targetMechanic = resolveMechanicAccount(d.targetStaffId || d.mechanicId || mechanic.id);
      const mechLabel = formatMechanicSenderName(targetMechanic);

      const sysMsg: ChatMessage = {
        id: `sys-req-${convId}-${Date.now()}`,
        conversationId: convId,
        senderId: "system",
        senderType: "system",
        senderSource: "system",
        senderName: "Jati Motor Atelier (MOTOCRAFT)",
        text: `Permintaan penanganan langsung telah dikirimkan kepada **${mechLabel}**. Notifikasi prioritas masuk ke dashboard mekanik; selama mekanik belum mengambil alih, Asisten AI Mekanik tetap siap membantu pertanyaan Anda.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
        senderId: "system",
        setStatus: "waiting_staff",
        assignedStaffId: targetMechanic.id,
        assignedStaffName: mechLabel,
        markUnanswered: true,
        incrementUnreadForStaff: true,
      });

      await createStaffNotification({
        conversationId: convId,
        targetStaffId: targetMechanic.id,
        type: "chat_handover",
        customerId: custId,
        customerName: custName,
        vehicleContext,
        preview: d.reason || `${custName} meminta penanganan langsung dari ${targetMechanic.fullName}.`,
        targetRoute: targetMechanic.role === "mechanic" ? "/mekanik?tab=chat" : "/admin?tab=chat",
      });

      publishChatEvent({
        type: "meta",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: sysMsg,
        status: "waiting_staff",
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    // 5. MECHANIC / STAFF TAKES OVER CONVERSATION (disables AI autopilot so zero double answers!)
    if (d.action === "claim" || d.action === "takeover") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json(
          { error: "Akses ditolak (403). Hanya mekanik atau staf berwenang yang dapat mengambil alih percakapan." },
          { status: 403 }
        );
      }
      const staffLabel = formatMechanicSenderName(session.user);
      const sysMsg: ChatMessage = {
        id: `sys-takeover-${convId}-${Date.now()}`,
        conversationId: convId,
        senderId: session.user.id,
        senderType: "system",
        senderSource: "system",
        senderName: "Jati Motor Atelier (MOTOCRAFT)",
        text: `${staffLabel} mengambil alih percakapan secara langsung. Asisten AI Mekanik dinonaktifkan sementara agar balasan tidak bertabrakan.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "read",
        read: true,
      };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
        senderId: session.user.id,
        setStatus: "in_progress",
        setAiAutopilot: false,
        assignedStaffId: session.user.id,
        assignedStaffName: staffLabel,
        markCustomerMessagesRead: true,
        staffViewingBy: staffLabel,
      });

      await markStaffNotificationsReadDb({ conversationId: convId });

      publishChatEvent({
        type: "meta",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: sysMsg,
        status: "in_progress",
        assignedStaffId: session.user.id,
        assignedStaffName: staffLabel,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    // 6. MECHANIC / STAFF SENDS MANUAL HUMAN REPLY (auto-takes over & suppresses AI!)
    if (d.action === "send_staff" || (d.action === "message" && d.message?.senderType === "staff")) {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json(
          { error: "Akses ditolak (403). Hanya mekanik atau staf berwenang yang dapat mengirim balasan manual." },
          { status: 403 }
        );
      }
      if (!d.message) {
        return NextResponse.json({ error: "Balasan tidak boleh kosong." }, { status: 400 });
      }
      const staffLabel = formatMechanicSenderName(session.user);
      const staffMsg: ChatMessage = {
        ...(d.message as ChatMessage),
        conversationId: convId,
        senderId: session.user.id,
        senderType: "staff",
        senderSource: "mechanic_manual",
        senderName: staffLabel,
        senderRoleLabel: "Balasan Langsung Mekanik",
        senderAvatarUrl: session.user.avatarUrl,
        senderSpecialty: session.user.specialtyMake || formatStaffRoleLabel(session.user),
        timestamp: d.message.timestamp || nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };

      const saved = await persistChatMessage({
        conversationId: convId,
        message: staffMsg,
        senderId: session.user.id,
        setStatus: "in_progress",
        setAiAutopilot: false, // Mechanic manual reply automatically disables AI to prevent duplicate responses
        assignedStaffId: session.user.id,
        assignedStaffName: staffLabel,
        clearUnanswered: true,
        markCustomerMessagesRead: true,
        incrementUnreadForCustomer: true,
        staffViewingBy: staffLabel,
      });

      await markStaffNotificationsReadDb({ conversationId: convId });

      publishChatEvent({
        type: "message",
        timestamp: new Date().toISOString(),
        conversationId: convId,
        message: saved.message,
        status: "in_progress",
        assignedStaffId: session.user.id,
        assignedStaffName: staffLabel,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({
        ok: true,
        appended: saved.inserted,
        deduplicated: !saved.inserted,
        conversation: updated,
      });
    }

    // 7. RE-ENABLE AI AUTOPILOT OR RESOLVE SESSION
    if (d.action === "resume_ai" || d.action === "resolve") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json({ error: "Akses ditolak (403)." }, { status: 403 });
      }
      const isResolve = d.action === "resolve";
      const sysMsg: ChatMessage = {
        id: `sys-${d.action}-${convId}-${Date.now()}`,
        conversationId: convId,
        senderId: session.user.id,
        senderType: "system",
        senderSource: "system",
        senderName: "Jati Motor Atelier (MOTOCRAFT)",
        text: isResolve
          ? `Sesi penanganan langsung selesai oleh ${session.user.fullName}. Asisten AI Mekanik diaktifkan kembali untuk merespons cepat pesan berikutnya.`
          : `Asisten AI Mekanik diaktifkan kembali oleh ${session.user.fullName}. Pertanyaan berikutnya akan langsung dijawab otomatis melalui akun mekanik ini.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "read",
        read: true,
      };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
        senderId: session.user.id,
        setStatus: isResolve ? "resolved" : "bot",
        setAiAutopilot: true,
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
        status: isResolve ? "resolved" : "bot",
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    // 8. ESCALATE / TRANSFER TO ANOTHER ACTIVE MECHANIC
    if (d.action === "escalate") {
      if (!session || !STAFF_ROLES.includes(session.role)) {
        return NextResponse.json({ error: "Akses ditolak (403)." }, { status: 403 });
      }
      const target = USER_ACCOUNTS.find((u) => u.id === d.targetStaffId);
      if (!target) {
        return NextResponse.json({ error: "Mekanik/staf tujuan tidak ditemukan." }, { status: 404 });
      }
      const targetLabel = formatMechanicSenderName(target);
      const sysMsg: ChatMessage = {
        id: `sys-esc-${convId}-${Date.now()}`,
        conversationId: convId,
        senderId: session.user.id,
        senderType: "system",
        senderSource: "system",
        senderName: "Jati Motor Atelier (MOTOCRAFT)",
        text: `Percakapan diteruskan oleh ${session.user.fullName} kepada ${targetLabel} untuk peninjauan lanjutan.`,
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
        assignedStaffName: targetLabel,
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
        assignedStaffName: targetLabel,
      });

      const updated = await getConversationById(convId);
      return NextResponse.json({ ok: true, conversation: updated });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[POST /api/chat/messages]", err);
    return NextResponse.json(
      { error: "Gagal memproses pesan live chat." },
      { status: 500 }
    );
  }
}
