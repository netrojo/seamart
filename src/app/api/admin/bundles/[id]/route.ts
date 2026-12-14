import { NextResponse } from "next/server";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { toBundleListItems } from "@/lib/serialize";
import { bundleSchema } from "@/lib/validations/bundle";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const BUNDLE_INCLUDE = {
  items: {
    include: {
      product: { select: { id: true, name: true, nameAr: true, slug: true, price: true, images: true } },
    },
  },
} as const;

export async function PUT(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return jsonError("Unauthorized", 401);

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

  const existing = await prisma.bundle.findUnique({ where: { id } });
  if (!existing) return jsonError("Bundle not found", 404);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const parsed = bundleSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  try {
    const bundle = await prisma.$transaction(async (tx) => {
      await tx.bundleItem.deleteMany({ where: { bundleId: id } });

      const updated = await tx.bundle.update({
        where: { id },
        data: {
          name: parsed.data.name,
          nameAr: parsed.data.nameAr ?? null,
          description: parsed.data.description ?? "",
          descriptionAr: parsed.data.descriptionAr ?? null,
          price: parsed.data.price ?? null,
          image: parsed.data.image || null,
          isActive: parsed.data.isActive ?? true,
          isFeatured: parsed.data.isFeatured ?? false,
          items: {
            create: parsed.data.items.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
            })),
          },
        },
        include: BUNDLE_INCLUDE,
      });

      return updated;
    });

    return NextResponse.json({ bundle: toBundleListItems([bundle])[0] });
  } catch (error) {
    return handleZodError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return jsonError("Unauthorized", 401);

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

  const existing = await prisma.bundle.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return jsonError("Bundle not found", 404);

  await prisma.bundle.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}