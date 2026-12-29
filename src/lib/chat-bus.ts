import type { ChatMessage, ChatSessionStatus } from "@/lib/types";

export interface ChatBusEvent {
  type: "message" | "meta" | "notification" | "connected" | "sync";
  timestamp: string;
  conversationId?: string;
  message?: ChatMessage;
  status?: ChatSessionStatus;
  assignedStaffId?: string | null;
  assignedStaffName?: string | null;
  note?: string;
}

interface ChatBusState {
  messages: ChatMessage[];
  status: ChatSessionStatus;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  listeners: Set<(evt: ChatBusEvent) => void>;
  idempotencyCache: Map<string, { createdAt: number; payload: Record<string, unknown> }>;
}

declare global {
  // eslint-disable-next-line no-var
  var __MOTOCRAFT_CHAT_BUS__: ChatBusState | undefined;
}

function getBus(): ChatBusState {
  if (!globalThis.__MOTOCRAFT_CHAT_BUS__) {
    globalThis.__MOTOCRAFT_CHAT_BUS__ = {
      messages: [],
      status: "bot",
      assignedStaffId: null,
      assignedStaffName: null,
      listeners: new Set(),
      idempotencyCache: new Map(),
    };
  }
  return globalThis.__MOTOCRAFT_CHAT_BUS__;
}

export function publishChatEvent(evt: ChatBusEvent) {
  const bus = getBus();
  for (const listener of Array.from(bus.listeners)) {
    try {
      listener(evt);
    } catch {
      bus.listeners.delete(listener);
    }
  }
}

export function subscribeChatEvents(listener: (evt: ChatBusEvent) => void): () => void {
  const bus = getBus();
  bus.listeners.add(listener);
  return () => {
    bus.listeners.delete(listener);
  };
}

export function appendServerChatMessage(msg: ChatMessage): boolean {
  const bus = getBus();
  const exists = bus.messages.some((m) => m.id === msg.id);
  if (exists) return false;
  bus.messages.push(msg);
  if (bus.messages.length > 150) {
    bus.messages = bus.messages.slice(-150);
  }
  publishChatEvent({
    type: "message",
    timestamp: new Date().toISOString(),
    message: msg,
    status: bus.status,
    assignedStaffId: bus.assignedStaffId,
    assignedStaffName: bus.assignedStaffName,
  });
  return true;
}

export function updateServerChatMeta(patch: {
  status?: ChatSessionStatus;
  assignedStaffId?: string | null;
  assignedStaffName?: string | null;
  note?: string;
}) {
  const bus = getBus();
  if (patch.status !== undefined) bus.status = patch.status;
  if (patch.assignedStaffId !== undefined) bus.assignedStaffId = patch.assignedStaffId;
  if (patch.assignedStaffName !== undefined) bus.assignedStaffName = patch.assignedStaffName;

  publishChatEvent({
    type: "meta",
    timestamp: new Date().toISOString(),
    status: bus.status,
    assignedStaffId: bus.assignedStaffId,
    assignedStaffName: bus.assignedStaffName,
    note: patch.note,
  });
}

export function getServerChatSnapshot() {
  const bus = getBus();
  return {
    messages: bus.messages,
    status: bus.status,
    assignedStaffId: bus.assignedStaffId,
    assignedStaffName: bus.assignedStaffName,
    activeSubscribers: bus.listeners.size,
  };
}

const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000;

export function getCachedIdempotentAiReply(key: string): Record<string, unknown> | null {
  const bus = getBus();
  const entry = bus.idempotencyCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > IDEMPOTENCY_TTL_MS) {
    bus.idempotencyCache.delete(key);
    return null;
  }
  return entry.payload;
}

export function setCachedIdempotentAiReply(key: string, payload: Record<string, unknown>) {
  const bus = getBus();
  if (bus.idempotencyCache.size >= 200) {
    const oldestKey = bus.idempotencyCache.keys().next().value;
    if (oldestKey) bus.idempotencyCache.delete(oldestKey);
  }
  bus.idempotencyCache.set(key, { createdAt: Date.now(), payload });
}
