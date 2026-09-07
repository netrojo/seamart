import { NextResponse } from "next/server";

import { jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);

  const limited = rateLimit({
    ip: getClientIp(request),
    ...RATE_LIMITS.reads,
  });
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests, please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      image: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  return NextResponse.json({
    users: users.map(({ _count, ...user }) => ({
      ...user,
      createdAt: user.createdAt.toISOString(),
      orderCount: _count.orders,
    })),
  });
}