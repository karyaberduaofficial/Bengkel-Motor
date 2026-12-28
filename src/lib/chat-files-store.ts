import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { RoleCode } from "@/lib/types";

export interface StoredChatFileMeta {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "image" | "video" | "document";
  ownerId: string;
  uploadedBy: string;
  uploadedByRole: RoleCode;
  uploadedAt: string;
  diskPath: string;
}

const UPLOAD_DIR = path.join(os.tmpdir(), "motocraft-chat-uploads");
const META_DIR = path.join(UPLOAD_DIR, "_meta");

function ensureDirs() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(META_DIR, { recursive: true });
}

export function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._\-\s]/g, "_");
  return base.slice(0, 120) || "lampiran";
}

export function saveChatFileToDisk(
  meta: Omit<StoredChatFileMeta, "diskPath">,
  buffer: Buffer
): StoredChatFileMeta {
  ensureDirs();
  const safeId = meta.id.replace(/[^a-zA-Z0-9_-]/g, "");
  const diskPath = path.join(UPLOAD_DIR, `${safeId}.bin`);
  const metaPath = path.join(META_DIR, `${safeId}.json`);
  const fullMeta: StoredChatFileMeta = { ...meta, id: safeId, diskPath };

  fs.writeFileSync(diskPath, buffer);
  fs.writeFileSync(metaPath, JSON.stringify(fullMeta), "utf-8");
  return fullMeta;
}

export function loadChatFileMeta(id: string): StoredChatFileMeta | null {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeId) return null;
  const metaPath = path.join(META_DIR, `${safeId}.json`);
  if (!fs.existsSync(metaPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(metaPath, "utf-8")) as StoredChatFileMeta;
  } catch {
    return null;
  }
}

export function readChatFileBuffer(meta: StoredChatFileMeta): Buffer | null {
  if (!fs.existsSync(meta.diskPath)) return null;
  return fs.readFileSync(meta.diskPath);
}

/**
 * Validates actual file magic bytes against declared MIME type to block spoofed uploads.
 */
export function validateMagicBytes(mimeType: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === "image/webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "application/pdf") {
    return buf.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "video/mp4") {
    return buf.length >= 12 && buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mimeType === "video/webm") {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  if (mimeType === "text/plain") {
    return true;
  }
  return false;
}
