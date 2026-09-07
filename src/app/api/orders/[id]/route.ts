import { NextResponse } from "next/server";

import { getSessionUser, jsonError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serialize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const user = await getSessionUser();
  if (!user) return jsonError("Authentication required", 401);

  const { id } = await context.params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      user: { select: { name: true, email: true } },
    },
  });

  if (!order) return jsonError("Order not found", 404);

  // Admins may view any order; customers only their own.
  if (user.role !== "ADMIN" && order.userId !== user.id) {
    return jsonError("Forbidden", 403);
  }

  return NextResponse.json({ order: serializeOrder(order) });
}