import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { adminResetPasswordSchema } from "@/lib/validations/admin/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);

  const limited = rateLimit({
    ip: getClientIp(request),
    ...RATE_LIMITS.mutations,
  });
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests, please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  const { id } = await context.params;

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!target) return jsonError("User not found", 404);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const parsed = adminResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  const password = await bcrypt.hash(parsed.data.password, 10);

  const user = await prisma.user.update({
    where: { id },
    data: { password },
    select: { id: true, updatedAt: true },
  });

  return NextResponse.json({
    ok: true,
    updatedAt: user.updatedAt.toISOString(),
  });
}