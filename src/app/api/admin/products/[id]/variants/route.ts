import { NextResponse } from "next/server";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { variantsBulkSchema } from "@/lib/validations/variant";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VARIANT_SELECT = {
  id: true,
  name: true,
  nameAr: true,
  price: true,
  stock: true,
  sku: true,
  image: true,
  isActive: true,
  createdAt: true,
} as const;

function serialize(variants: Array<{
  id: string;
  name: string;
  nameAr: string | null;
  price: unknown;
  stock: number;
  sku: string | null;
  image: string | null;
  isActive: boolean;
}>): { id: string; name: string; nameAr: string | null; price: number | null; stock: number; sku: string | null; image: string | null; isActive: boolean }[] {
  return variants.map((v) => ({
    id: v.id,
    name: v.name,
    nameAr: v.nameAr,
    price: v.price != null ? Number(v.price) : null,
    stock: v.stock,
    sku: v.sku,
    image: v.image,
    isActive: v.isActive,
  }));
}

export async function GET(request: Request, context: RouteContext) {
  const user = await requireAdmin();
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await context.params;
  const product = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!product) return jsonError("Product not found", 404);

  const variants = await prisma.productVariant.findMany({
    where: { productId: id },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: VARIANT_SELECT,
  });

  return NextResponse.json({ productId: id, variants: serialize(variants) });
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

  const parsed = variantsBulkSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return jsonError("Product not found", 404);

  const incoming = parsed.data.variants;
  const incomingIds = incoming
    .map((v) => v.id ?? null)
    .filter((v): v is string => Boolean(v));

  try {
    await prisma.$transaction(async (tx) => {
      // Remove variants that were deleted in the editor.
      await tx.productVariant.deleteMany({
        where: { productId: id, NOT: incomingIds.length ? { id: { in: incomingIds } } : undefined },
      });

      for (const v of incoming) {
        const data = {
          productId: id,
          name: v.name,
          nameAr: v.nameAr ?? null,
          price: v.price ?? null,
          stock: v.stock,
          sku: v.sku ?? null,
          image: v.image ?? null,
          isActive: v.isActive,
        };
        // Only touch a variant if it genuinely belongs to this product.
        const variant = v.id
          ? await tx.productVariant.findUnique({ where: { id: v.id } })
          : null;
        if (variant?.productId === id) {
          await tx.productVariant.update({ where: { id: variant.id }, data });
        } else {
          await tx.productVariant.create({ data });
        }
      }
    });

    const variants = await prisma.productVariant.findMany({
      where: { productId: id },
      orderBy: { name: "asc" },
      select: VARIANT_SELECT,
    });

    return NextResponse.json({ productId: id, variants: serialize(variants) });
  } catch (error) {
    return handleZodError(error);
  }
}