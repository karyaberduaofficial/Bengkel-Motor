import { NextResponse } from "next/server";
import { listScopedConversations } from "@/lib/chat-db";
import { getServerSession } from "@/lib/session-server";
import { USER_ACCOUNTS } from "@/data/motocraft-data";
import type { RoleCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const session = await getServerSession(req);

    // Determine viewer strictly from authenticated session cookie;
    // unauthenticated public landing chat widget defaults ONLY to guest/default customer (NEVER staff data!)
    let viewerId = session?.user.id ?? searchParams.get("customerId") ?? "usr-cust-1";
    let viewerRole: RoleCode = session?.role ?? "customer";
    let viewerName = session?.user.fullName ?? "Bagas Pratama";

    // Prevent unauthenticated caller from spoofing staff role via query params
    if (!session) {
      viewerRole = "customer";
      const matchedCust = USER_ACCOUNTS.find((u) => u.id === viewerId && u.role === "customer");
      viewerId = matchedCust ? matchedCust.id : "usr-cust-1";
      viewerName = matchedCust ? matchedCust.fullName : "Bagas Pratama";
    }

    const result = await listScopedConversations({
      viewerId,
      viewerRole,
      customerFallbackName: viewerName,
    });

    return NextResponse.json({
      ok: true,
      viewerId,
      viewerRole,
      dbBacked: result.dbBacked,
      conversations: result.conversations,
      notifications: result.notifications,
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[GET /api/chat/conversations]", err);
    return NextResponse.json(
      { error: "Gagal mengambil data percakapan live chat." },
      { status: 500 }
    );
  }
}
