import { getNeonSql } from "@/lib/db";
import { INITIAL_CHAT_MESSAGES, USER_ACCOUNTS } from "@/data/motocraft-data";
import { nowTimeWib, nowWibLabel } from "@/lib/format";
import type {
  ChatConversationSummary,
  ChatMessage,
  ChatSessionStatus,
  RoleCode,
  StaffNotification,
  UserAccount,
} from "@/lib/types";

const SLA_ESCALATION_SECONDS = 5;
const ESCALATION_COOLDOWN_SECONDS = 12;

interface FallbackChatStore {
  conversations: Map<string, ChatConversationSummary & { escalatedFromIds: string[]; lastEscalatedAt: string | null }>;
  notifications: StaffNotification[];
}

declare global {
  // eslint-disable-next-line no-var
  var __MOTOCRAFT_SCHEMA_READY__: boolean | undefined;
  // eslint-disable-next-line no-var
  var __MOTOCRAFT_FALLBACK_CHAT_DB__: FallbackChatStore | undefined;
}

function getFallbackStore(): FallbackChatStore {
  if (!globalThis.__MOTOCRAFT_FALLBACK_CHAT_DB__) {
    globalThis.__MOTOCRAFT_FALLBACK_CHAT_DB__ = {
      conversations: new Map(),
      notifications: [],
    };
  }
  return globalThis.__MOTOCRAFT_FALLBACK_CHAT_DB__;
}

export function buildConversationId(customerId: string): string {
  const clean = customerId.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return clean.startsWith("conv-") ? clean : `conv-${clean || "usr-cust-1"}`;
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

/**
 * Selects the best available specialist mechanic/staff matching the target motorcycle make,
 * excluding staff IDs that already missed the 5-second SLA window.
 */
export function selectActiveMechanic(options: {
  targetMake?: string | null;
  preferredStaffId?: string | null;
  excludeIds?: string[];
}): UserAccount | null {
  const excluded = new Set(options.excludeIds ?? []);
  const staffPool = USER_ACCOUNTS.filter(
    (u) =>
      (u.role === "mechanic" || u.role === "head_mechanic" || u.role === "admin") &&
      !excluded.has(u.id)
  );
  if (staffPool.length === 0) return null;

  if (options.preferredStaffId) {
    const exact = staffPool.find((u) => u.id === options.preferredStaffId);
    if (exact) return exact;
  }

  // Priority 1: Available specialist mechanic matching the motorcycle manufacturer
  if (options.targetMake) {
    const makeLower = options.targetMake.toLowerCase();
    const sameMakeAvailable = staffPool.find(
      (u) =>
        u.role === "mechanic" &&
        u.specialtyMake?.toLowerCase() === makeLower &&
        u.availabilityStatus === "Tersedia"
    );
    if (sameMakeAvailable) return sameMakeAvailable;

    const sameMakeAny = staffPool.find(
      (u) => u.role === "mechanic" && u.specialtyMake?.toLowerCase() === makeLower
    );
    if (sameMakeAny) return sameMakeAny;
  }

  // Priority 2: Any available active mechanic
  const anyAvailableMech = staffPool.find(
    (u) => u.role === "mechanic" && u.availabilityStatus === "Tersedia"
  );
  if (anyAvailableMech) return anyAvailableMech;

  // Priority 3: Head Mechanic (QA & escalation lead)
  const headMech = staffPool.find((u) => u.role === "head_mechanic");
  if (headMech) return headMech;

  // Priority 4: Admin Operasional
  return staffPool.find((u) => u.role === "admin") ?? staffPool[0];
}

export async function ensureChatSchema(): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;
  if (globalThis.__MOTOCRAFT_SCHEMA_READY__) return true;

  await sql`
    CREATE TABLE IF NOT EXISTS mc_chat_conversations (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      vehicle_context TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'bot',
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

  await sql`
    CREATE INDEX IF NOT EXISTS idx_mc_chat_conv_customer
    ON mc_chat_conversations (customer_id)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_mc_chat_conv_staff_status
    ON mc_chat_conversations (assigned_staff_id, status, updated_at DESC)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS mc_chat_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES mc_chat_conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL,
      sender_type TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role_label TEXT,
      text TEXT NOT NULL,
      payload_json JSONB,
      delivery_status TEXT NOT NULL DEFAULT 'delivered',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      timestamp_label TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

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

  globalThis.__MOTOCRAFT_SCHEMA_READY__ = true;
  return true;
}

function mapMessageRow(row: Record<string, unknown>): ChatMessage {
  const payload = (row.payload_json && typeof row.payload_json === "object"
    ? row.payload_json
    : {}) as Record<string, unknown>;
  return {
    id: String(row.id),
    conversationId: String(row.conversation_id),
    senderId: String(row.sender_id),
    senderType: row.sender_type as ChatMessage["senderType"],
    senderName: String(row.sender_name),
    senderRoleLabel: row.sender_role_label ? String(row.sender_role_label) : undefined,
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

export async function ensureCustomerConversation(input: {
  customerId: string;
  customerName: string;
  vehicleContext?: string;
  targetMake?: string | null;
}): Promise<string> {
  const convId = buildConversationId(input.customerId);
  const vehicleContext =
    input.vehicleContext || "Ducati Panigale V4 S (B 4821 KRX) • WO-2026-0392";
  const sql = getNeonSql();

  if (sql) {
    await ensureChatSchema();
    const existing = await sql`
      SELECT id FROM mc_chat_conversations WHERE id = ${convId} LIMIT 1
    `;
    if (existing.length === 0) {
      await sql`
        INSERT INTO mc_chat_conversations (
          id, customer_id, customer_name, vehicle_context, status, target_make
        )
        VALUES (
          ${convId}, ${input.customerId}, ${input.customerName}, ${vehicleContext}, 'bot', ${input.targetMake ?? "Ducati"}
        )
        ON CONFLICT (id) DO NOTHING
      `;

      // Seed welcome messages once per new conversation
      for (const seed of INITIAL_CHAT_MESSAGES) {
        const seedId = `${convId}-${seed.id}`;
        const payloadJson = JSON.stringify({ actions: seed.actions });
        await sql`
          INSERT INTO mc_chat_messages (
            id, conversation_id, sender_id, sender_type, sender_name, sender_role_label,
            text, payload_json, delivery_status, is_read, timestamp_label
          )
          VALUES (
            ${seedId}, ${convId}, ${seed.senderType}, ${seed.senderType}, ${seed.senderName},
            ${seed.senderType === "ai" ? "AI Assistant" : null},
            ${seed.text}, ${payloadJson}::jsonb, 'read', TRUE, ${seed.timestamp}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
    return convId;
  }

  // Fallback local store
  const fb = getFallbackStore();
  if (!fb.conversations.has(convId)) {
    fb.conversations.set(convId, {
      id: convId,
      customerId: input.customerId,
      customerName: input.customerName,
      vehicleContext,
      status: "bot",
      assignedStaffId: null,
      assignedStaffName: null,
      targetMake: input.targetMake ?? "Ducati",
      unansweredSince: null,
      escalationCount: 0,
      escalatedFromIds: [],
      lastEscalatedAt: null,
      staffViewingBy: null,
      unreadForStaff: 0,
      unreadForCustomer: 0,
      updatedAt: new Date().toISOString(),
      messages: INITIAL_CHAT_MESSAGES.map((m) => ({
        ...m,
        id: `${convId}-${m.id}`,
        conversationId: convId,
      })),
    });
  }
  return convId;
}

export async function persistChatMessage(input: {
  conversationId: string;
  message: ChatMessage;
  senderId?: string;
  setStatus?: ChatSessionStatus;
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
  };

  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    const res = await sql`
      INSERT INTO mc_chat_messages (
        id, conversation_id, sender_id, sender_type, sender_name, sender_role_label,
        text, payload_json, delivery_status, is_read, timestamp_label
      )
      VALUES (
        ${msg.id}, ${input.conversationId}, ${msg.senderId}, ${msg.senderType},
        ${msg.senderName}, ${msg.senderRoleLabel ?? null}, ${msg.text},
        ${JSON.stringify(payload)}::jsonb, ${msg.deliveryStatus}, ${msg.read}, ${msg.timestamp}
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

    // Update conversation state atomically
    await sql`
      UPDATE mc_chat_conversations
      SET
        status = COALESCE(${input.setStatus ?? null}, status),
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

  // Local fallback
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
      await sql`
        UPDATE mc_staff_notifications SET is_read = TRUE WHERE id = ${options.notificationId}
      `;
    } else if (options.conversationId) {
      await sql`
        UPDATE mc_staff_notifications SET is_read = TRUE WHERE conversation_id = ${options.conversationId}
      `;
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

/**
 * 5-Second SLA Auto-Escalation Watchdog:
 * Checks all conversations waiting for mechanic/staff response where unanswered_since >= 5 seconds
 * without a human reply. Automatically escalates to the next active available mechanic/Head Mechanic,
 * records a transparent system audit message, and pushes a new persistent staff notification.
 * NEVER fabricates a human mechanic reply.
 */
export async function evaluateAndEscalateOverdueConversations(): Promise<
  { conversationId: string; newStaffId: string; newStaffName: string; systemMessage: ChatMessage }[]
> {
  const escalatedEvents: {
    conversationId: string;
    newStaffId: string;
    newStaffName: string;
    systemMessage: ChatMessage;
  }[] = [];

  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    const overdueRows = await sql`
      SELECT id, customer_id, customer_name, vehicle_context, assigned_staff_id, assigned_staff_name,
             target_make, escalation_count, escalated_from_ids
      FROM mc_chat_conversations
      WHERE status IN ('waiting_staff', 'in_progress')
        AND unanswered_since IS NOT NULL
        AND unanswered_since <= NOW() - (${SLA_ESCALATION_SECONDS} * INTERVAL '1 second')
        AND (
          last_escalated_at IS NULL
          OR last_escalated_at <= NOW() - (${ESCALATION_COOLDOWN_SECONDS} * INTERVAL '1 second')
        )
        AND escalation_count < 3
    `;

    for (const row of overdueRows) {
      const convId = String(row.id);
      const prevStaffId = row.assigned_staff_id ? String(row.assigned_staff_id) : null;
      const prevStaffName = row.assigned_staff_name ? String(row.assigned_staff_name) : "petugas awal";
      const prevList = Array.isArray(row.escalated_from_ids)
        ? (row.escalated_from_ids as string[])
        : [];
      const excludeIds = prevStaffId ? [...prevList, prevStaffId] : prevList;

      const nextStaff = selectActiveMechanic({
        targetMake: row.target_make ? String(row.target_make) : null,
        excludeIds,
      });
      if (!nextStaff) continue;

      const nextLabel = `${nextStaff.fullName} (${formatStaffRoleLabel(nextStaff)})`;
      const nextEscCount = Number(row.escalation_count || 0) + 1;

      await sql`
        UPDATE mc_chat_conversations
        SET
          status = 'waiting_staff',
          assigned_staff_id = ${nextStaff.id},
          assigned_staff_name = ${nextLabel},
          escalation_count = ${nextEscCount},
          escalated_from_ids = ${excludeIds}::text[],
          last_escalated_at = NOW(),
          updated_at = NOW()
        WHERE id = ${convId}
      `;

      const sysMsg: ChatMessage = {
        id: `sys-sla-${convId}-${nextEscCount}-${Date.now()}`,
        conversationId: convId,
        senderId: "system",
        senderType: "system",
        senderName: "Sistem Eskalasi SLA (5 Detik)",
        text: `Batas respons awal 5 detik belum dibalas oleh ${prevStaffName}. Percakapan otomatis dieskalasi ke ${nextLabel} yang sedang aktif agar segera ditindaklanjuti (Eskalasi #${nextEscCount}). Pesan Anda aman di antrean prioritas.`,
        timestamp: nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };

      await persistChatMessage({
        conversationId: convId,
        message: sysMsg,
      });

      await createStaffNotification({
        conversationId: convId,
        targetStaffId: nextStaff.id,
        type: "chat_escalated",
        customerId: String(row.customer_id),
        customerName: String(row.customer_name),
        vehicleContext: String(row.vehicle_context),
        preview: `ESKALASI SLA >5 dtk dari ${prevStaffName} — segera balas pelanggan.`,
        targetRoute: nextStaff.role === "mechanic" ? "/mekanik?tab=chat" : nextStaff.role === "head_mechanic" ? "/kepala-mekanik?tab=chat" : "/admin?tab=chat",
      });

      escalatedEvents.push({
        conversationId: convId,
        newStaffId: nextStaff.id,
        newStaffName: nextLabel,
        systemMessage: sysMsg,
      });
    }
    return escalatedEvents;
  }

  // Fallback local check
  const fb = getFallbackStore();
  const nowMs = Date.now();
  for (const conv of fb.conversations.values()) {
    if (
      (conv.status === "waiting_staff" || conv.status === "in_progress") &&
      conv.unansweredSince &&
      nowMs - new Date(conv.unansweredSince).getTime() >= SLA_ESCALATION_SECONDS * 1000 &&
      conv.escalationCount < 3 &&
      (!conv.lastEscalatedAt ||
        nowMs - new Date(conv.lastEscalatedAt).getTime() >= ESCALATION_COOLDOWN_SECONDS * 1000)
    ) {
      const prevName = conv.assignedStaffName || "petugas awal";
      const excludeIds = conv.assignedStaffId
        ? [...conv.escalatedFromIds, conv.assignedStaffId]
        : conv.escalatedFromIds;
      const nextStaff = selectActiveMechanic({ targetMake: conv.targetMake, excludeIds });
      if (!nextStaff) continue;
      const nextLabel = `${nextStaff.fullName} (${formatStaffRoleLabel(nextStaff)})`;
      conv.assignedStaffId = nextStaff.id;
      conv.assignedStaffName = nextLabel;
      conv.escalationCount += 1;
      conv.escalatedFromIds = excludeIds;
      conv.lastEscalatedAt = new Date().toISOString();
      conv.status = "waiting_staff";

      const sysMsg: ChatMessage = {
        id: `sys-sla-${conv.id}-${conv.escalationCount}-${Date.now()}`,
        conversationId: conv.id,
        senderId: "system",
        senderType: "system",
        senderName: "Sistem Eskalasi SLA (5 Detik)",
        text: `Batas respons awal 5 detik belum dibalas oleh ${prevName}. Percakapan otomatis dieskalasi ke ${nextLabel} yang sedang aktif agar segera ditindaklanjuti (Eskalasi #${conv.escalationCount}).`,
        timestamp: nowTimeWib(),
        deliveryStatus: "delivered",
        read: true,
      };
      conv.messages.push(sysMsg);
      await createStaffNotification({
        conversationId: conv.id,
        targetStaffId: nextStaff.id,
        type: "chat_escalated",
        customerId: conv.customerId,
        customerName: conv.customerName,
        vehicleContext: conv.vehicleContext,
        preview: `ESKALASI SLA >5 dtk dari ${prevName} — segera balas pelanggan.`,
        targetRoute: nextStaff.role === "mechanic" ? "/mekanik?tab=chat" : "/admin?tab=chat",
      });
      escalatedEvents.push({
        conversationId: conv.id,
        newStaffId: nextStaff.id,
        newStaffName: nextLabel,
        systemMessage: sysMsg,
      });
    }
  }
  return escalatedEvents;
}

/**
 * Fetches RBAC-scoped conversations & notifications from Postgres:
 * - customer: STRICTLY ONLY their own conversation (zero cross-customer exposure!)
 * - mechanic: conversations assigned to them, waiting in queue, or escalated + their notifications
 * - head_mechanic / admin / owner: all conversations + all staff notifications
 */
export async function listScopedConversations(options: {
  viewerId: string;
  viewerRole: RoleCode;
  customerFallbackName?: string;
}): Promise<{
  conversations: ChatConversationSummary[];
  notifications: StaffNotification[];
  dbBacked: boolean;
}> {
  await evaluateAndEscalateOverdueConversations();

  // Always guarantee customer has an active conversation ready
  if (options.viewerRole === "customer") {
    await ensureCustomerConversation({
      customerId: options.viewerId,
      customerName: options.customerFallbackName || "Bagas Pratama",
    });
  } else {
    // Ensure primary flagship customer thread exists so staff inbox always renders cleanly
    await ensureCustomerConversation({
      customerId: "usr-cust-1",
      customerName: "Bagas Pratama",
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
            WHERE assigned_staff_id = ${options.viewerId}
               OR status IN ('waiting_staff', 'in_progress')
               OR assigned_staff_id IS NULL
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
      for (const mr of msgRows) {
        const cid = String(mr.conversation_id);
        const list = messagesByConv.get(cid) ?? [];
        list.push(mapMessageRow(mr));
        messagesByConv.set(cid, list);
      }
    }

    const conversations: ChatConversationSummary[] = convRows.map((r) => ({
      id: String(r.id),
      customerId: String(r.customer_id),
      customerName: String(r.customer_name),
      vehicleContext: String(r.vehicle_context),
      status: (r.status as ChatSessionStatus) || "bot",
      assignedStaffId: r.assigned_staff_id ? String(r.assigned_staff_id) : null,
      assignedStaffName: r.assigned_staff_name ? String(r.assigned_staff_name) : null,
      targetMake: r.target_make ? String(r.target_make) : null,
      unansweredSince: r.unanswered_since ? new Date(String(r.unanswered_since)).toISOString() : null,
      escalationCount: Number(r.escalation_count || 0),
      staffViewingBy: r.staff_viewing_by ? String(r.staff_viewing_by) : null,
      unreadForStaff: Number(r.unread_for_staff || 0),
      unreadForCustomer: Number(r.unread_for_customer || 0),
      updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : new Date().toISOString(),
      messages: messagesByConv.get(String(r.id)) ?? [],
    }));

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

  // Fallback local store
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

export async function getConversationById(conversationId: string): Promise<ChatConversationSummary | null> {
  const sql = getNeonSql();
  if (sql) {
    await ensureChatSchema();
    const rows = await sql`
      SELECT * FROM mc_chat_conversations WHERE id = ${conversationId} LIMIT 1
    `;
    if (rows.length === 0) return null;
    const r = rows[0];
    const msgRows = await sql`
      SELECT * FROM mc_chat_messages WHERE conversation_id = ${conversationId} ORDER BY created_at ASC
    `;
    return {
      id: String(r.id),
      customerId: String(r.customer_id),
      customerName: String(r.customer_name),
      vehicleContext: String(r.vehicle_context),
      status: (r.status as ChatSessionStatus) || "bot",
      assignedStaffId: r.assigned_staff_id ? String(r.assigned_staff_id) : null,
      assignedStaffName: r.assigned_staff_name ? String(r.assigned_staff_name) : null,
      targetMake: r.target_make ? String(r.target_make) : null,
      unansweredSince: r.unanswered_since ? new Date(String(r.unanswered_since)).toISOString() : null,
      escalationCount: Number(r.escalation_count || 0),
      staffViewingBy: r.staff_viewing_by ? String(r.staff_viewing_by) : null,
      unreadForStaff: Number(r.unread_for_staff || 0),
      unreadForCustomer: Number(r.unread_for_customer || 0),
      updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : new Date().toISOString(),
      messages: msgRows.map(mapMessageRow),
    };
  }
  return getFallbackStore().conversations.get(conversationId) ?? null;
}

export async function claimConversationDb(input: {
  conversationId: string;
  staff: UserAccount;
}): Promise<{ systemMessage: ChatMessage }> {
  const staffLabel = `${input.staff.fullName} (${formatStaffRoleLabel(input.staff)})`;
  const sysMsg: ChatMessage = {
    id: `sys-claim-${input.conversationId}-${Date.now()}`,
    conversationId: input.conversationId,
    senderId: input.staff.id,
    senderType: "system",
    senderName: "Jati Motor Atelier (MOTOCRAFT)",
    text: `${staffLabel} telah membuka dan mengambil alih percakapan (Status: Sedang Ditangani). Pesan pelanggan sebelumnya telah ditandai dibaca.`,
    timestamp: nowTimeWib(),
    deliveryStatus: "read",
    read: true,
  };

  await persistChatMessage({
    conversationId: input.conversationId,
    message: sysMsg,
    senderId: input.staff.id,
    setStatus: "in_progress",
    assignedStaffId: input.staff.id,
    assignedStaffName: staffLabel,
    markCustomerMessagesRead: true,
    staffViewingBy: staffLabel,
  });
  await markStaffNotificationsReadDb({ conversationId: input.conversationId });
  return { systemMessage: sysMsg };
}

export async function getLatestDbChatTimestamp(): Promise<string> {
  const sql = getNeonSql();
  if (!sql) return new Date().toISOString();
  await ensureChatSchema();
  const rows = await sql`
    SELECT COALESCE(MAX(updated_at), NOW()) AS latest_at FROM mc_chat_conversations
  `;
  return rows[0]?.latest_at ? new Date(String(rows[0].latest_at)).toISOString() : new Date().toISOString();
}
