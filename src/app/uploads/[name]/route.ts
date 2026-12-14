import { readFile, stat } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

const FILE_NAME_PATTERN = /^[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif|avif)$/i;

/**
 * `next start` snapshots the contents of `public/` when the server boots, so
 * files written to `public/uploads` after startup are not served (they 404
 * until a restart). This route reads the uploads directory from disk on every
 * request so freshly uploaded images are available immediately.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (!FILE_NAME_PATTERN.test(name)) {
    return new NextResponse(null, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", "uploads", name);

  try {
    const info = await stat(filePath);
    if (!info.isFile()) return new NextResponse(null, { status: 404 });

    const contentType =
      CONTENT_TYPES[path.extname(name).toLowerCase()] ?? "application/octet-stream";
    const data = await readFile(filePath);

    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
