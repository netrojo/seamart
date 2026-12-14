import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { toProductListItems } from "@/lib/serialize";
import { uniqueSlug } from "@/lib/slugify";
import { productSchema } from "@/lib/validations/product";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const product = await prisma.product.findFirst({
    where: { id, isActive: true },
    include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
  });

  if (!product) return jsonError("Product not found", 404);

  return NextResponse.json({ product: toProductListItems([product])[0] });
}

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return jsonError("Product not found", 404);

  try {
    let slug = existing.slug;
    if (parsed.data.name.toLowerCase() !== existing.name.toLowerCase()) {
      slug = await uniqueSlug(parsed.data.name, async (candidate) => {
        if (candidate === existing.slug) return false;
        return Boolean(await prisma.product.findUnique({ where: { slug: candidate } }));
      });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...parsed.data,
        slug,
        compareAtPrice: parsed.data.compareAtPrice ?? null,
        categoryId: parsed.data.categoryId || null,
      },
      include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
    });

    return NextResponse.json({ product: toProductListItems([product])[0] });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return jsonError("A product with this slug already exists", 409);
    }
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

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Product not found", 404);
  }
}