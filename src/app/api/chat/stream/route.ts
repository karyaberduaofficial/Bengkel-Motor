import { subscribeChatEvents } from "@/lib/chat-bus";
import {
  evaluateAndEscalateOverdueConversations,
  getLatestDbChatTimestamp,
} from "@/lib/chat-db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      let lastDbStamp = "";

      const sendChunk = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          closed = true;
        }
      };

      try {
        lastDbStamp = await getLatestDbChatTimestamp();
      } catch {
        lastDbStamp = new Date().toISOString();
      }

      // Immediate handshake so client knows SSE is live
      sendChunk("connected", {
        type: "connected",
        timestamp: new Date().toISOString(),
        lastDbStamp,
      });

      const unsubscribe = subscribeChatEvents((evt) => {
        sendChunk(evt.type, evt);
      });

      // Cross-instance serverless Postgres change detector & 5-second SLA watchdog (every 1.5s)
      const dbSyncInterval = setInterval(async () => {
        if (closed) return;
        try {
          const escalated = await evaluateAndEscalateOverdueConversations();
          if (escalated.length > 0) {
            for (const esc of escalated) {
              sendChunk("meta", {
                type: "meta",
                conversationId: esc.conversationId,
                status: "waiting_staff",
                assignedStaffId: esc.newStaffId,
                assignedStaffName: esc.newStaffName,
                message: esc.systemMessage,
                timestamp: new Date().toISOString(),
              });
            }
          }

          const latest = await getLatestDbChatTimestamp();
          if (latest && latest !== lastDbStamp) {
            lastDbStamp = latest;
            sendChunk("sync", {
              type: "sync",
              timestamp: latest,
            });
          }
        } catch {
          // Keep stream alive even on transient DB hiccup
        }
      }, 1500);

      const keepAlive = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`: keepalive ${Date.now()}\n\n`));
        } catch {
          closed = true;
        }
      }, 15000);

      const cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(dbSyncInterval);
        clearInterval(keepAlive);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      req.signal.addEventListener("abort", cleanup, { once: true });
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
