import { NextResponse } from "next/server";

import { jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { adminUpdateUserSchema } from "@/lib/validations/admin/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true, isActive: true },
  });
  if (!target) return jsonError("User not found", 404);

  const isSelf = target.id === admin.id;

  // An admin must never be able to lock themselves out of the panel.
  if (isSelf && (parsed.data.role !== "ADMIN" || !parsed.data.isActive)) {
    return jsonError("You cannot demote or deactivate your own account", 409);
  }

  // The system always needs at least one active administrator.
  const keepsAdminRole = target.role === "ADMIN" && parsed.data.isActive;
  if (!keepsAdminRole && !isSelf) {
    const otherActiveAdmins = await prisma.user.count({
      where: { role: "ADMIN", isActive: true, id: { not: id } },
    });
    if (otherActiveAdmins < 1) {
      return jsonError("Cannot remove the last active admin from the system", 409);
    }
  }

  const user = await prisma.user.update({
    where: { id },
    data: {
      name: parsed.data.name,
      role: parsed.data.role,
      isActive: parsed.data.isActive,
    },
    select: { id: true, name: true, email: true, role: true, isActive: true, updatedAt: true },
  });

  return NextResponse.json({
    ok: true,
    user: { ...user, updatedAt: user.updatedAt.toISOString() },
  });
}

export async function DELETE(request: Request, context: RouteContext) {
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
    select: { id: true, role: true },
  });
  if (!target) return jsonError("User not found", 404);

  if (target.id === admin.id) {
    return jsonError("You cannot delete your own account", 409);
  }

  if (target.role === "ADMIN") {
    const otherAdmins = await prisma.user.count({
      where: { role: "ADMIN", id: { not: id } },
    });
    if (otherAdmins < 1) {
      return jsonError("Cannot delete the last admin", 409);
    }
  }

  // Order history is preserved: orders.userId is set to null (SetNull).
  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}