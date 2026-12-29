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
    const preferredMechanicId = searchParams.get("mechanicId");

    let viewerId = session?.user.id ?? searchParams.get("customerId") ?? "usr-cust-1";
    let viewerRole: RoleCode = session?.role ?? "customer";
    let viewerName = session?.user.fullName ?? "Bagas Pratama";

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
      preferredMechanicId,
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
