import { NextResponse } from "next/server";

import { jsonError, requireAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { serializeOrder } from "@/lib/serialize";

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) return jsonError("Authentication required", 401);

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

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      user: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json({ orders: orders.map(serializeOrder) });
}