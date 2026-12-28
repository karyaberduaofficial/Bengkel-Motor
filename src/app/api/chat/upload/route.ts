import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { requireApiAuth } from "@/lib/session-server";
import {
  sanitizeFileName,
  saveChatFileToDisk,
  validateMagicBytes,
} from "@/lib/chat-files-store";
import { nowWibLabel } from "@/lib/format";

const ALLOWED_MIME_MAP: Record<string, { kind: "image" | "video" | "document"; exts: string[]; maxBytes: number }> = {
  "image/jpeg": { kind: "image", exts: [".jpg", ".jpeg"], maxBytes: 5 * 1024 * 1024 },
  "image/png": { kind: "image", exts: [".png"], maxBytes: 5 * 1024 * 1024 },
  "image/webp": { kind: "image", exts: [".webp"], maxBytes: 5 * 1024 * 1024 },
  "application/pdf": { kind: "document", exts: [".pdf"], maxBytes: 5 * 1024 * 1024 },
  "text/plain": { kind: "document", exts: [".txt"], maxBytes: 1 * 1024 * 1024 },
  "video/mp4": { kind: "video", exts: [".mp4"], maxBytes: 15 * 1024 * 1024 },
  "video/webm": { kind: "video", exts: [".webm"], maxBytes: 15 * 1024 * 1024 },
};

export async function POST(req: Request) {
  // Backend RBAC: only roles with live chat access may upload attachments
  const auth = await requireApiAuth(req, {
    allowedRoles: ["customer", "admin", "head_mechanic", "mechanic", "owner"],
  });
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const conversationOwnerId =
      String(formData.get("conversationOwnerId") || "").trim() ||
      (auth.session.role === "customer" ? auth.session.user.id : "usr-cust-1");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File lampiran tidak ditemukan dalam permintaan." },
        { status: 400 }
      );
    }

    const mimeType = (file.type || "").toLowerCase();
    const rule = ALLOWED_MIME_MAP[mimeType];
    if (!rule) {
      return NextResponse.json(
        {
          error:
            "Format file tidak didukung. Gunakan gambar (JPG, JPEG, PNG, WEBP), dokumen (PDF, TXT), atau video (MP4, WEBM).",
        },
        { status: 400 }
      );
    }

    const cleanName = sanitizeFileName(file.name);
    const lowerName = cleanName.toLowerCase();
    if (!rule.exts.some((ext) => lowerName.endsWith(ext))) {
      return NextResponse.json(
        {
          error: `Ekstensi file '${cleanName}' tidak sesuai dengan tipe konten (${mimeType}).`,
        },
        { status: 400 }
      );
    }

    if (file.size <= 0) {
      return NextResponse.json({ error: "File kosong tidak dapat diunggah." }, { status: 400 });
    }

    if (file.size > rule.maxBytes) {
      const maxMb = Math.round(rule.maxBytes / (1024 * 1024));
      return NextResponse.json(
        {
          error: `Ukuran file melebihi batas maksimal ${maxMb} MB untuk tipe ${rule.kind}.`,
        },
        { status: 413 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    if (!validateMagicBytes(mimeType, buffer)) {
      return NextResponse.json(
        {
          error:
            "Validasi keamanan gagal: isi biner file tidak sesuai dengan format yang dinyatakan.",
        },
        { status: 400 }
      );
    }

    const id = `att_${Date.now()}_${crypto.randomBytes(5).toString("hex")}`;
    const uploadedAt = nowWibLabel();
    const ownerId =
      auth.session.role === "customer" ? auth.session.user.id : conversationOwnerId;

    saveChatFileToDisk(
      {
        id,
        fileName: cleanName,
        mimeType,
        sizeBytes: buffer.length,
        kind: rule.kind,
        ownerId,
        uploadedBy: auth.session.user.fullName,
        uploadedByRole: auth.session.role,
        uploadedAt,
      },
      buffer
    );

    // Include safe inline data preview for small images (<= 1.2 MB) so serverless cold reads remain instant
    const previewDataUrl =
      rule.kind === "image" && buffer.length <= 1.2 * 1024 * 1024
        ? `data:${mimeType};base64,${buffer.toString("base64")}`
        : undefined;

    return NextResponse.json(
      {
        ok: true,
        attachment: {
          id,
          fileName: cleanName,
          mimeType,
          sizeBytes: buffer.length,
          kind: rule.kind,
          url: `/api/chat/files/${id}`,
          previewDataUrl,
          uploadedAt,
          uploadedBy: auth.session.user.fullName,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Terjadi kendala saat memproses unggahan lampiran." },
      { status: 500 }
    );
  }
}
