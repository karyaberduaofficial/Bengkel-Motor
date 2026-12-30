import { getNeonSql } from "@/lib/db";
import { USER_ACCOUNTS } from "@/data/motocraft-data";
import { nowTimeWib, nowWibLabel } from "@/lib/format";
import type {
  ChatConversationSummary,
  ChatMessage,
  ChatSessionStatus,
  RoleCode,
  StaffNotification,
  UserAccount,
} from "@/lib/types";

const DEFAULT_MECHANIC_ID = "usr-mech-4"; // Andi Kusnadi (Spesialis Ducati)

interface FallbackChatStore {
  conversations: Map<string, ChatConversationSummary>;
  notifications: StaffNotification[];
}

declare global {
  // eslint-disable-next-line no-var
  var __MOTOCRAFT_SCHEMA_V2_READY__: boolean | undefined;
  // eslint-disable-next-line no-var
  var __MOTOCRAFT_FALLBACK_CHAT_DB_V2__: FallbackChatStore | undefined;
}

function getFallbackStore(): FallbackChatStore {
  if (!globalThis.__MOTOCRAFT_FALLBACK_CHAT_DB_V2__) {
    globalThis.__MOTOCRAFT_FALLBACK_CHAT_DB_V2__ = {
      conversations: new Map(),
      notifications: [],
    };
  }
  return globalThis.__MOTOCRAFT_FALLBACK_CHAT_DB_V2__;
}

export function resolveMechanicAccount(mechanicId?: string | null): UserAccount {
  if (mechanicId) {
    const exact = USER_ACCOUNTS.find(
      (u) =>
        u.id === mechanicId &&
        (u.role === "mechanic" || u.role === "head_mechanic" || u.role === "admin")
    );
    if (exact) return exact;
  }
  return (
    USER_ACCOUNTS.find((u) => u.id === DEFAULT_MECHANIC_ID) ??
    USER_ACCOUNTS.find((u) => u.role === "mechanic") ??
    USER_ACCOUNTS[0]
  );
}

export function buildConversationId(customerId: string, mechanicId?: string | null): string {
  const cleanCust = customerId.trim().replace(/[^a-zA-Z0-9_-]/g, "") || "usr-cust-1";
  const mech = resolveMechanicAccount(mechanicId);
  return `conv-${cleanCust}-${mech.id}`;
}

export function formatMechanicSenderName(user: Pick<UserAccount, "fullName" | "role">): string {
  if (user.role === "head_mechanic") return `${user.fullName} – Kepala Mekanik Jati Motor Atelier`;
  if (user.role === "admin") return `${user.fullName} – Admin Jati Motor Atelier`;
  return `${user.fullName} – Mekanik Jati Motor Atelier`;
}

export function formatStaffRoleLabel(user: Pick<UserAccount, "role" | "specialtyMake" | "department">): string {
  if (user.role === "mechanic") {
    return `Mekanik ${user.specialtyMake || "Spesialis"}`;
  }
  if (user.role === "head_mechanic") return "Kepala Mekanik";
  if (user.role === "admin") return "Admin Operasional";
  if (user.role === "owner") return "Owner / Manajemen";
  return user.department || "Staf Bengkel";
}

export async function ensureChatSchema(): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  if (globalThis.__MOTOCRAFT_SCHEMA_V2_READY__) return true;

  await sql`
    CREATE TABLE IF NOT EXISTS mc_chat_conversations (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      vehicle_context TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'bot',
      mechanic_id TEXT NOT NULL DEFAULT 'usr-mech-4',
      mechanic_name TEXT NOT NULL DEFAULT 'Andi Kusnadi',
      mechanic_avatar_url TEXT,
      mechanic_specialty TEXT,
      ai_autopilot_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      assigned_staff_id TEXT,
      assigned_staff_name TEXT,
      target_make TEXT,
      unanswered_since TIMESTAMPTZ,
      escalation_count INT NOT NULL DEFAULT 0,
      escalated_from_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
      last_escalated_at TIMESTAMPTZ,
      staff_viewing_by TEXT,
      staff_viewing_at TIMESTAMPTZ,
      unread_for_staff INT NOT NULL DEFAULT 0,
      unread_for_customer INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Safe idempotent migrations for existing tables
  await sql`ALTER TABLE mc_chat_conversations ADD COLUMN IF NOT EXISTS mechanic_id TEXT NOT NULL DEFAULT 'usr-mech-4'`;
  await sql`ALTER TABLE mc_chat_conversations ADD COLUMN IF NOT EXISTS mechanic_name TEXT NOT NULL DEFAULT 'Andi Kusnadi'`;
  await sql`ALTER TABLE mc_chat_conversations ADD COLUMN IF NOT EXISTS mechanic_avatar_url TEXT`;
  await sql`ALTER TABLE mc_chat_conversations ADD COLUMN IF NOT EXISTS mechanic_specialty TEXT`;
  await sql`ALTER TABLE mc_chat_conversations ADD COLUMN IF NOT EXISTS ai_autopilot_enabled BOOLEAN NOT NULL DEFAULT TRUE`;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_mc_chat_conv_customer
    ON mc_chat_conversations (customer_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_mc_chat_conv_mechanic
    ON mc_chat_conversations (mechanic_id, updated_at DESC)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS mc_chat_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES mc_chat_conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL,
      sender_type TEXT NOT NULL,
      sender_source TEXT,
      sender_name TEXT NOT NULL,
      sender_role_label TEXT,
      sender_avatar_url TEXT,
      text TEXT NOT NULL,
      payload_json JSONB,
      delivery_status TEXT NOT NULL DEFAULT 'delivered',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      timestamp_label TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`ALTER TABLE mc_chat_messages ADD COLUMN IF NOT EXISTS sender_source TEXT`;
  await sql`ALTER TABLE mc_chat_messages ADD COLUMN IF NOT EXISTS sender_avatar_url TEXT`;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_mc_chat_msg_conv_created
    ON mc_chat_messages (conversation_id, created_at ASC)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS mc_staff_notifications (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES mc_chat_conversations(id) ON DELETE CASCADE,
      target_staff_id TEXT,
      type TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      vehicle_context TEXT NOT NULL,
      preview TEXT NOT NULL,
      target_route TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at_label TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_mc_staff_notif_target_unread
    ON mc_staff_notifications (target_staff_id, is_read, created_at DESC)
  `;

  globalThis.__MOTOCRAFT_SCHEMA_V2_READY__ = true;
  return true;
}

function mapMessageRow(row: Record<string, unknown>, mechFallback?: { avatarUrl?: string; specialty?: string }): ChatMessage {
  const payload = (row.payload_json && typeof row.payload_json === "object"
    ? row.payload_json
    : {}) as Record<string, unknown>;
  const senderType = row.sender_type as ChatMessage["senderType"];
  const rawSource = row.sender_source ? String(row.sender_source) : undefined;
  const senderSource = (rawSource ??
    (senderType === "ai"
      ? "ai_via_mechanic"
      : senderType === "staff"
      ? "mechanic_manual"
      : senderType === "customer"
      ? "customer"
      : "system")) as ChatMessage["senderSource"];

  return {
    id: String(row.id),
    conversationId: String(row.conversation_id),
    senderId: String(row.sender_id),
    senderType,
    senderSource,
    senderName: String(row.sender_name),
    senderRoleLabel: row.sender_role_label
      ? String(row.sender_role_label)
      : senderType === "ai"
      ? "Asisten AI Mekanik"
      : senderType === "staff"
      ? "Balasan Langsung Mekanik"
      : undefined,
    senderAvatarUrl: row.sender_avatar_url
      ? String(row.sender_avatar_url)
      : typeof payload.senderAvatarUrl === "string"
      ? payload.senderAvatarUrl
      : senderType === "ai" || senderType === "staff"
      ? mechFallback?.avatarUrl
      : undefined,
    senderSpecialty:
      typeof payload.senderSpecialty === "string"
        ? payload.senderSpecialty
        : mechFallback?.specialty,
    text: String(row.text),
    safetyWarning: typeof payload.safetyWarning === "string" ? payload.safetyWarning : undefined,
    recommendationId:
      typeof payload.recommendationId === "string" ? payload.recommendationId : undefined,
    recommendationTitle:
      typeof payload.recommendationTitle === "string" ? payload.recommendationTitle : undefined,
    recommendationRationale:
      typeof payload.recommendationRationale === "string"
        ? payload.recommendationRationale
        : undefined,
    oemProducts: Array.isArray(payload.oemProducts)
      ? (payload.oemProducts as ChatMessage["oemProducts"])
      : undefined,
    aftermarketProducts: Array.isArray(payload.aftermarketProducts)
      ? (payload.aftermarketProducts as ChatMessage["aftermarketProducts"])
      : undefined,
    oemEmptyNote: typeof payload.oemEmptyNote === "string" ? payload.oemEmptyNote : undefined,
    aftermarketEmptyNote:
      typeof payload.aftermarketEmptyNote === "string"
        ? payload.aftermarketEmptyNote
        : undefined,
    products: Array.isArray(payload.products)
      ? (payload.products as ChatMessage["products"])
      : undefined,
    detailingServices: Array.isArray(payload.detailingServices)
      ? (payload.detailingServices as ChatMessage["detailingServices"])
      : undefined,
    actions: Array.isArray(payload.actions)
      ? (payload.actions as ChatMessage["actions"])
      : undefined,
    attachments: Array.isArray(payload.attachments)
      ? (payload.attachments as ChatMessage["attachments"])
      : undefined,
    timestamp: String(row.timestamp_label),
    deliveryStatus: (row.delivery_status as ChatMessage["deliveryStatus"]) || "delivered",
    read: Boolean(row.is_read),
  };
}

function buildSeedWelcomeMessage(convId: string, mechanic: UserAccount): ChatMessage {
  const spec = mechanic.specialtyMake || "Big Bike";
  return {
    id: `${convId}-welcome`,
    conversationId: convId,
    senderId: mechanic.id,
    senderType: "ai",
    senderSource: "ai_via_mechanic",
    senderName: formatMechanicSenderName(mechanic),
    senderRoleLabel: "Asisten AI Mekanik",
    senderAvatarUrl: mechanic.avatarUrl,
    senderSpecialty: spec,
    text: `Halo! Anda terhubung ke ruang konsultasi **${mechanic.fullName} (Spesialis ${spec})** di Jati Motor Atelier.\n\nRespons awal pada percakapan ini diproses otomatis oleh **Asisten AI Mekanik** agar pertanyaan Anda mengenai keluhan motor, servis berkala, modifikasi, maupun perbandingan spare part OEM & Aftermarket langsung terjawab cepat. **${mechanic.fullName}** juga menerima notifikasi dan dapat mengambil alih percakapan secara langsung kapan saja.`,
    actions: [
      {
        label: "Knalpot Ninja ZX-4RR",
        actionType: "quick_reply",
        prompt: "Saya ingin mengganti knalpot Kawasaki Ninja ZX-4RR. Bagusnya pakai OEM atau aftermarket?",
      },
      {
        label: "Keluhan Mesin / Rem",
        actionType: "quick_reply",
        prompt: "Motor saya suara rantai keteng agak berisik saat mesin dingin, kira-kira penyebabnya apa?",
      },
      { label: "Booking Servis", href: "/portal?tab=booking", actionType: "booking" },
    ],
    timestamp: nowTimeWib(),
    deliveryStatus: "read",
    read: true,
  };
}

export async function ensureCustomerMechanicConversation(input: {
  customerId: string;
  customerName: string;
  mechanicId?: string | null;
  vehicleContext?: string;
}): Promise<{ conversationId: string; mechanic: UserAccount }> {
  const mechanic = resolveMechanicAccount(input.mechanicId);
  const convId = buildConversationId(input.customerId, mechanic.id);
  const vehicleContext =
    input.vehicleContext || "Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392";
  const specialtyLabel = mechanic.specialtyMake || mechanic.department || "Big Bike";

  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    const existing = await sql`
      SELECT id FROM mc_chat_conversations WHERE id = ${convId} LIMIT 1
    `;
    if (existing.length === 0) {
      await sql`
        INSERT INTO mc_chat_conversations (
          id, customer_id, customer_name, vehicle_context, status,
          mechanic_id, mechanic_name, mechanic_avatar_url, mechanic_specialty,
          ai_autopilot_enabled, assigned_staff_id, assigned_staff_name, target_make
        )
        VALUES (
          ${convId}, ${input.customerId}, ${input.customerName}, ${vehicleContext}, 'bot',
          ${mechanic.id}, ${mechanic.fullName}, ${mechanic.avatarUrl ?? null}, ${specialtyLabel},
          TRUE, ${mechanic.id}, ${formatMechanicSenderName(mechanic)}, ${mechanic.specialtyMake ?? "Ducati"}
        )
        ON CONFLICT (id) DO NOTHING
      `;

      const welcome = buildSeedWelcomeMessage(convId, mechanic);
      const payloadJson = JSON.stringify({
        actions: welcome.actions,
        senderAvatarUrl: welcome.senderAvatarUrl,
        senderSpecialty: welcome.senderSpecialty,
      });
      await sql`
        INSERT INTO mc_chat_messages (
          id, conversation_id, sender_id, sender_type, sender_source, sender_name,
          sender_role_label, sender_avatar_url, text, payload_json, delivery_status,
          is_read, timestamp_label
        )
        VALUES (
          ${welcome.id}, ${convId}, ${mechanic.id}, 'ai', 'ai_via_mechanic', ${welcome.senderName},
          'Asisten AI Mekanik', ${mechanic.avatarUrl ?? null}, ${welcome.text},
          ${payloadJson}::jsonb, 'read', TRUE, ${welcome.timestamp}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }
    return { conversationId: convId, mechanic };
  }

  const fb = getFallbackStore();
  if (!fb.conversations.has(convId)) {
    const welcome = buildSeedWelcomeMessage(convId, mechanic);
    fb.conversations.set(convId, {
      id: convId,
      customerId: input.customerId,
      customerName: input.customerName,
      vehicleContext,
      status: "bot",
      mechanicId: mechanic.id,
      mechanicName: mechanic.fullName,
      mechanicAvatarUrl: mechanic.avatarUrl,
      mechanicSpecialty: specialtyLabel,
      aiAutopilotEnabled: true,
      assignedStaffId: mechanic.id,
      assignedStaffName: formatMechanicSenderName(mechanic),
      targetMake: mechanic.specialtyMake ?? "Ducati",
      unansweredSince: null,
      escalationCount: 0,
      staffViewingBy: null,
      unreadForStaff: 0,
      unreadForCustomer: 0,
      updatedAt: new Date().toISOString(),
      messages: [welcome],
    });
  }
  return { conversationId: convId, mechanic };
}

export async function persistChatMessage(input: {
  conversationId: string;
  message: ChatMessage;
  senderId?: string;
  setStatus?: ChatSessionStatus;
  setAiAutopilot?: boolean;
  assignedStaffId?: string | null;
  assignedStaffName?: string | null;
  markUnanswered?: boolean;
  clearUnanswered?: boolean;
  incrementUnreadForStaff?: boolean;
  incrementUnreadForCustomer?: boolean;
  markCustomerMessagesRead?: boolean;
  staffViewingBy?: string | null;
}): Promise<{ inserted: boolean; message: ChatMessage }> {
  const msg: ChatMessage = {
    ...input.message,
    conversationId: input.conversationId,
    senderId: input.senderId || input.message.senderId || input.message.senderType,
    timestamp: input.message.timestamp || nowTimeWib(),
    deliveryStatus: input.message.deliveryStatus || "delivered",
  };

  const payload = {
    safetyWarning: msg.safetyWarning,
    recommendationId: msg.recommendationId,
    recommendationTitle: msg.recommendationTitle,
    recommendationRationale: msg.recommendationRationale,
    oemProducts: msg.oemProducts,
    aftermarketProducts: msg.aftermarketProducts,
    oemEmptyNote: msg.oemEmptyNote,
    aftermarketEmptyNote: msg.aftermarketEmptyNote,
    products: msg.products,
    detailingServices: msg.detailingServices,
    actions: msg.actions,
    attachments: msg.attachments,
    senderAvatarUrl: msg.senderAvatarUrl,
    senderSpecialty: msg.senderSpecialty,
  };

  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    const res = await sql`
      INSERT INTO mc_chat_messages (
        id, conversation_id, sender_id, sender_type, sender_source, sender_name,
        sender_role_label, sender_avatar_url, text, payload_json, delivery_status,
        is_read, timestamp_label
      )
      VALUES (
        ${msg.id}, ${input.conversationId}, ${msg.senderId}, ${msg.senderType},
        ${msg.senderSource ?? null}, ${msg.senderName}, ${msg.senderRoleLabel ?? null},
        ${msg.senderAvatarUrl ?? null}, ${msg.text}, ${JSON.stringify(payload)}::jsonb,
        ${msg.deliveryStatus}, ${msg.read}, ${msg.timestamp}
      )
      ON CONFLICT (id) DO NOTHING
      RETURNING id
    `;

    if (input.markCustomerMessagesRead) {
      await sql`
        UPDATE mc_chat_messages
        SET is_read = TRUE, delivery_status = 'read'
        WHERE conversation_id = ${input.conversationId}
          AND sender_type = 'customer'
          AND (is_read = FALSE OR delivery_status != 'read')
      `;
    }

    await sql`
      UPDATE mc_chat_conversations
      SET
        status = COALESCE(${input.setStatus ?? null}, status),
        ai_autopilot_enabled = CASE
          WHEN ${input.setAiAutopilot !== undefined} THEN ${Boolean(input.setAiAutopilot)}
          ELSE ai_autopilot_enabled
        END,
        assigned_staff_id = CASE
          WHEN ${input.assignedStaffId !== undefined} THEN ${input.assignedStaffId ?? null}
          ELSE assigned_staff_id
        END,
        assigned_staff_name = CASE
          WHEN ${input.assignedStaffName !== undefined} THEN ${input.assignedStaffName ?? null}
          ELSE assigned_staff_name
        END,
        unanswered_since = CASE
          WHEN ${Boolean(input.clearUnanswered)} THEN NULL
          WHEN ${Boolean(input.markUnanswered)} THEN COALESCE(unanswered_since, NOW())
          ELSE unanswered_since
        END,
        unread_for_staff = CASE
          WHEN ${Boolean(input.markCustomerMessagesRead)} THEN 0
          WHEN ${Boolean(input.incrementUnreadForStaff)} THEN unread_for_staff + 1
          ELSE unread_for_staff
        END,
        unread_for_customer = CASE
          WHEN ${Boolean(input.incrementUnreadForCustomer)} THEN unread_for_customer + 1
          ELSE unread_for_customer
        END,
        staff_viewing_by = CASE
          WHEN ${input.staffViewingBy !== undefined} THEN ${input.staffViewingBy ?? null}
          ELSE staff_viewing_by
        END,
        staff_viewing_at = CASE
          WHEN ${Boolean(input.staffViewingBy)} THEN NOW()
          ELSE staff_viewing_at
        END,
        updated_at = NOW()
      WHERE id = ${input.conversationId}
    `;

    return { inserted: res.length > 0, message: msg };
  }

  const fb = getFallbackStore();
  const conv = fb.conversations.get(input.conversationId);
  if (!conv) return { inserted: false, message: msg };
  if (conv.messages.some((m) => m.id === msg.id)) {
    return { inserted: false, message: msg };
  }
  if (input.markCustomerMessagesRead) {
    conv.messages = conv.messages.map((m) =>
      m.senderType === "customer" ? { ...m, read: true, deliveryStatus: "read" } : m
    );
    conv.unreadForStaff = 0;
  }
  conv.messages.push(msg);
  if (input.setStatus) conv.status = input.setStatus;
  if (input.setAiAutopilot !== undefined) conv.aiAutopilotEnabled = input.setAiAutopilot;
  if (input.assignedStaffId !== undefined) conv.assignedStaffId = input.assignedStaffId;
  if (input.assignedStaffName !== undefined) conv.assignedStaffName = input.assignedStaffName;
  if (input.clearUnanswered) conv.unansweredSince = null;
  else if (input.markUnanswered && !conv.unansweredSince) {
    conv.unansweredSince = new Date().toISOString();
  }
  if (input.incrementUnreadForStaff) conv.unreadForStaff += 1;
  if (input.incrementUnreadForCustomer) conv.unreadForCustomer += 1;
  if (input.staffViewingBy !== undefined) conv.staffViewingBy = input.staffViewingBy;
  conv.updatedAt = new Date().toISOString();
  return { inserted: true, message: msg };
}

export async function createStaffNotification(input: {
  conversationId: string;
  targetStaffId: string | null;
  type: StaffNotification["type"];
  customerId: string;
  customerName: string;
  vehicleContext: string;
  preview: string;
  targetRoute: string;
}): Promise<StaffNotification> {
  const notif: StaffNotification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conversationId: input.conversationId,
    targetStaffId: input.targetStaffId,
    type: input.type,
    customerId: input.customerId,
    customerName: input.customerName,
    vehicleContext: input.vehicleContext,
    preview: input.preview.slice(0, 140),
    createdAt: nowWibLabel(),
    read: false,
    targetRoute: input.targetRoute,
  };

  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    await sql`
      INSERT INTO mc_staff_notifications (
        id, conversation_id, target_staff_id, type, customer_id, customer_name,
        vehicle_context, preview, target_route, is_read, created_at_label
      )
      VALUES (
        ${notif.id}, ${input.conversationId}, ${input.targetStaffId}, ${notif.type},
        ${notif.customerId}, ${notif.customerName}, ${notif.vehicleContext},
        ${notif.preview}, ${notif.targetRoute}, FALSE, ${notif.createdAt}
      )
      ON CONFLICT (id) DO NOTHING
    `;
    return notif;
  }

  const fb = getFallbackStore();
  fb.notifications.unshift(notif);
  fb.notifications = fb.notifications.slice(0, 50);
  return notif;
}

export async function markStaffNotificationsReadDb(options: {
  notificationId?: string;
  conversationId?: string;
  staffId?: string;
}): Promise<void> {
  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    if (options.notificationId) {
      await sql`UPDATE mc_staff_notifications SET is_read = TRUE WHERE id = ${options.notificationId}`;
    } else if (options.conversationId) {
      await sql`UPDATE mc_staff_notifications SET is_read = TRUE WHERE conversation_id = ${options.conversationId}`;
    } else if (options.staffId) {
      await sql`
        UPDATE mc_staff_notifications
        SET is_read = TRUE
        WHERE target_staff_id IS NULL OR target_staff_id = ${options.staffId}
      `;
    } else {
      await sql`UPDATE mc_staff_notifications SET is_read = TRUE`;
    }
    return;
  }

  const fb = getFallbackStore();
  fb.notifications = fb.notifications.map((n) => {
    if (options.notificationId && n.id !== options.notificationId) return n;
    if (options.conversationId && n.conversationId !== options.conversationId) return n;
    return { ...n, read: true };
  });
}

function mapConversationRow(
  r: Record<string, unknown>,
  messages: ChatMessage[]
): ChatConversationSummary {
  const mechId = r.mechanic_id ? String(r.mechanic_id) : DEFAULT_MECHANIC_ID;
  const mechAcc = resolveMechanicAccount(mechId);
  return {
    id: String(r.id),
    customerId: String(r.customer_id),
    customerName: String(r.customer_name),
    vehicleContext: String(r.vehicle_context),
    status: (r.status as ChatSessionStatus) || "bot",
    mechanicId: mechAcc.id,
    mechanicName: r.mechanic_name ? String(r.mechanic_name) : mechAcc.fullName,
    mechanicAvatarUrl: r.mechanic_avatar_url
      ? String(r.mechanic_avatar_url)
      : mechAcc.avatarUrl,
    mechanicSpecialty: r.mechanic_specialty
      ? String(r.mechanic_specialty)
      : mechAcc.specialtyMake || "Big Bike",
    aiAutopilotEnabled:
      r.ai_autopilot_enabled !== undefined ? Boolean(r.ai_autopilot_enabled) : true,
    assignedStaffId: r.assigned_staff_id ? String(r.assigned_staff_id) : mechAcc.id,
    assignedStaffName: r.assigned_staff_name
      ? String(r.assigned_staff_name)
      : formatMechanicSenderName(mechAcc),
    targetMake: r.target_make ? String(r.target_make) : mechAcc.specialtyMake ?? null,
    unansweredSince: r.unanswered_since
      ? new Date(String(r.unanswered_since)).toISOString()
      : null,
    escalationCount: Number(r.escalation_count || 0),
    staffViewingBy: r.staff_viewing_by ? String(r.staff_viewing_by) : null,
    unreadForStaff: Number(r.unread_for_staff || 0),
    unreadForCustomer: Number(r.unread_for_customer || 0),
    updatedAt: r.updated_at
      ? new Date(String(r.updated_at)).toISOString()
      : new Date().toISOString(),
    messages,
  };
}

export async function listScopedConversations(options: {
  viewerId: string;
  viewerRole: RoleCode;
  customerFallbackName?: string;
  preferredMechanicId?: string | null;
}): Promise<{
  conversations: ChatConversationSummary[];
  notifications: StaffNotification[];
  dbBacked: boolean;
}> {
  if (options.viewerRole === "customer") {
    await ensureCustomerMechanicConversation({
      customerId: options.viewerId,
      customerName: options.customerFallbackName || "Bagas Pratama",
      mechanicId: options.preferredMechanicId ?? DEFAULT_MECHANIC_ID,
    });
  } else {
    // Guarantee default flagship customer channel exists for mechanics & staff
    await ensureCustomerMechanicConversation({
      customerId: "usr-cust-1",
      customerName: "Bagas Pratama",
      mechanicId:
        options.viewerRole === "mechanic" ? options.viewerId : DEFAULT_MECHANIC_ID,
    });
  }

  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();

    const convRows =
      options.viewerRole === "customer"
        ? await sql`
            SELECT * FROM mc_chat_conversations
            WHERE customer_id = ${options.viewerId}
            ORDER BY updated_at DESC
          `
        : options.viewerRole === "mechanic"
        ? await sql`
            SELECT * FROM mc_chat_conversations
            WHERE mechanic_id = ${options.viewerId}
               OR assigned_staff_id = ${options.viewerId}
               OR status IN ('waiting_staff', 'in_progress')
            ORDER BY updated_at DESC
            LIMIT 30
          `
        : await sql`
            SELECT * FROM mc_chat_conversations
            ORDER BY updated_at DESC
            LIMIT 40
          `;

    const convIds = convRows.map((r) => String(r.id));
    const messagesByConv = new Map<string, ChatMessage[]>();

    if (convIds.length > 0) {
      const msgRows = await sql`
        SELECT * FROM mc_chat_messages
        WHERE conversation_id = ANY(${convIds}::text[])
        ORDER BY created_at ASC
      `;
      const convMap = new Map(
        convRows.map((r) => {
          const mech = resolveMechanicAccount(r.mechanic_id ? String(r.mechanic_id) : null);
          return [String(r.id), { avatarUrl: mech.avatarUrl, specialty: mech.specialtyMake }];
        })
      );
      for (const mr of msgRows) {
        const cid = String(mr.conversation_id);
        const list = messagesByConv.get(cid) ?? [];
        list.push(mapMessageRow(mr, convMap.get(cid)));
        messagesByConv.set(cid, list);
      }
    }

    const conversations = convRows.map((r) =>
      mapConversationRow(r, messagesByConv.get(String(r.id)) ?? [])
    );

    let notifications: StaffNotification[] = [];
    if (options.viewerRole !== "customer") {
      const notifRows =
        options.viewerRole === "mechanic"
          ? await sql`
              SELECT * FROM mc_staff_notifications
              WHERE target_staff_id IS NULL OR target_staff_id = ${options.viewerId}
              ORDER BY created_at DESC
              LIMIT 30
            `
          : await sql`
              SELECT * FROM mc_staff_notifications
              ORDER BY created_at DESC
              LIMIT 40
            `;
      notifications = notifRows.map((n) => ({
        id: String(n.id),
        conversationId: String(n.conversation_id),
        targetStaffId: n.target_staff_id ? String(n.target_staff_id) : null,
        type: n.type as StaffNotification["type"],
        customerId: String(n.customer_id),
        customerName: String(n.customer_name),
        vehicleContext: String(n.vehicle_context),
        preview: String(n.preview),
        createdAt: String(n.created_at_label),
        read: Boolean(n.is_read),
        targetRoute: String(n.target_route),
      }));
    }

    return { conversations, notifications, dbBacked: true };
  }

  const fb = getFallbackStore();
  const allConvs = Array.from(fb.conversations.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
  const conversations =
    options.viewerRole === "customer"
      ? allConvs.filter((c) => c.customerId === options.viewerId)
      : allConvs;
  const notifications =
    options.viewerRole === "customer"
      ? []
      : options.viewerRole === "mechanic"
      ? fb.notifications.filter((n) => !n.targetStaffId || n.targetStaffId === options.viewerId)
      : fb.notifications;

  return { conversations, notifications, dbBacked: false };
}

export async function getConversationById(
  conversationId: string
): Promise<ChatConversationSummary | null> {
  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    const rows = await sql`
      SELECT * FROM mc_chat_conversations WHERE id = ${conversationId} LIMIT 1
    `;
    if (rows.length === 0) return null;
    const r = rows[0];
    const mech = resolveMechanicAccount(r.mechanic_id ? String(r.mechanic_id) : null);
    const msgRows = await sql`
      SELECT * FROM mc_chat_messages WHERE conversation_id = ${conversationId} ORDER BY created_at ASC
    `;
    return mapConversationRow(
      r,
      msgRows.map((m) => mapMessageRow(m, { avatarUrl: mech.avatarUrl, specialty: mech.specialtyMake }))
    );
  }
  return getFallbackStore().conversations.get(conversationId) ?? null;
}

export async function getLatestDbChatTimestamp(): Promise<string> {
  const sql = getNeonSql();
  if (!sql) return new Date().toISOString();
  await ensureChatSchema();
  const rows = await sql`
    SELECT COALESCE(MAX(updated_at), NOW()) AS latest_at FROM mc_chat_conversations
  `;
  return rows[0]?.latest_at
    ? new Date(String(rows[0].latest_at)).toISOString()
    : new Date().toISOString();
}
