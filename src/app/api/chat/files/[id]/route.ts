import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/session-server";
import { loadChatFileMeta, readChatFileBuffer } from "@/lib/chat-files-store";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(req, {
    allowedRoles: ["customer", "admin", "head_mechanic", "mechanic", "owner"],
  });
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const meta = loadChatFileMeta(id);
  if (!meta) {
    return NextResponse.json(
      { error: "Lampiran tidak ditemukan atau masa penyimpanan sementara telah berakhir." },
      { status: 404 }
    );
  }

  // Strict RBAC & Ownership control: Customers may ONLY access attachments belonging to their own conversation
  if (auth.session.role === "customer" && meta.ownerId !== auth.session.user.id) {
    return NextResponse.json(
      {
        error: "Akses ditolak (403 Forbidden). Anda tidak memiliki izin membuka lampiran percakapan pengguna lain.",
      },
      { status: 403 }
    );
  }

  const buffer = readChatFileBuffer(meta);
  if (!buffer) {
    return NextResponse.json({ error: "Konten file tidak tersedia." }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const download = searchParams.get("download") === "1";
  const disposition = download ? "attachment" : "inline";

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": meta.mimeType,
      "Content-Length": String(buffer.length),
      "Content-Disposition": `${disposition}; filename="${meta.fileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
}
