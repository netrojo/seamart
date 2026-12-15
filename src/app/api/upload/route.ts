import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

import { jsonError, requireAdmin } from "@/lib/api-helpers";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

/**
 * Sniff the real image type from the leading bytes instead of trusting the
 * browser-supplied Content-Type. This prevents corrupt/mismatched files from
 * being stored (a file declared as PNG but actually JPEG, empty payloads,
 * HTML payloads from aborting proxy scans, etc.) which is what produced the
 * "broken/damaged image" symptoms.
 */
function sniffImageType(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (bytes.length < 8) return null;

  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (jpeg) return { mime: "image/jpeg", ext: "jpg" };

  const png =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  if (png) return { mime: "image/png", ext: "png" };

  const gif =
    (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) ||
    (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x39);
  if (gif) return { mime: "image/gif", ext: "gif" };

  // WebP: "RIFF" .... "WEBP"
  const webp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  if (webp) return { mime: "image/webp", ext: "webp" };

  // AVIF/HEIC: ISO BMFF box ("ftyp")
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (["avif", "avis"].includes(brand)) return { mime: "image/avif", ext: "avif" };
  }

  return null;
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return jsonError("Unauthorized", 401);

  const limited = rateLimit({
    ip: getClientIp(request),
    identifier: "upload",
    limit: 10,
    windowMs: 60_000,
  });
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many uploads, please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  let file: File | null = null;
  try {
    const formData = await request.formData();
    file = formData.get("file") as File | null;
  } catch {
    return jsonError("Invalid upload", 400);
  }

  if (!file || file.size === 0) return jsonError("No file provided", 400);
  if (file.size > MAX_SIZE_BYTES) {
    return jsonError("File too large. Maximum size is 5MB.", 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const sniffed = sniffImageType(bytes);
  if (!sniffed) {
    return jsonError("File type not supported. Use JPEG, PNG, WebP, GIF or AVIF.", 400);
  }

  // Reject files where the declared type doesn't match the real bytes.
  if (file.type && file.type !== "application/octet-stream" && file.type !== sniffed.mime) {
    return jsonError(
      "This file looks damaged or its contents do not match its type. Please re-export and try again.",
      400,
    );
  }

  const filename = `${randomUUID()}.${sniffed.ext}`;

  // On Vercel, use Vercel Blob (supports OIDC when Blob store is connected).
  // Local/dev fallback writes to public/uploads.
  try {
    if (process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN) {
      const token =
        process.env.SEAMART_PUBLIC_BLOB_READ_WRITE_TOKEN ||
        process.env.BLOB_READ_WRITE_TOKEN;
      const blob = await put(`uploads/${filename}`, Buffer.from(bytes), {
        access: "public",
        contentType: sniffed.mime,
        addRandomSuffix: false,
        ...(token ? { token } : {}),
      });
      return NextResponse.json({ url: blob.url });
    }

    const directory = path.join(process.cwd(), "public", "uploads");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), Buffer.from(bytes));

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (error) {
    console.error("Upload failed:", error);
    const detail = error instanceof Error ? error.message : String(error);
    // Return a specific message to make Vercel Blob/OIDC misconfig obvious in UI.
    return jsonError(`Upload failed: ${detail.slice(0, 180)}`, 500);
  }
}
