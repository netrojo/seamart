import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { jsonError, requireAdmin } from "@/lib/api-helpers";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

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
  if (!ALLOWED_TYPES.has(file.type)) {
    return jsonError("File type not supported. Use JPEG, PNG, WebP, GIF or AVIF.", 400);
  }
  if (file.size > MAX_SIZE_BYTES) {
    return jsonError("File too large. Maximum size is 5MB.", 400);
  }

  const extension = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), "public", "uploads");

  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${filename}` });
}