import { NextResponse } from "next/server";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { buildProductWhere, SORT_MAP, type ProductSort } from "@/lib/product-query";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { toProductListItems } from "@/lib/serialize";
import { uniqueSlug } from "@/lib/slugify";
import { productSchema } from "@/lib/validations/product";

export async function GET(request: Request) {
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

  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const category = url.searchParams.get("category") ?? "";
  const min = Number(url.searchParams.get("min")) || undefined;
  const max = Number(url.searchParams.get("max")) || undefined;
  const sort = (url.searchParams.get("sort") ?? "featured") as ProductSort;
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const perPage = Math.min(48, Math.max(1, Number(url.searchParams.get("perPage")) || 12));

  const where = buildProductWhere({ q, category, min, max });
  const orderBy = SORT_MAP[sort] ?? SORT_MAP.featured;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
      include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    products: toProductListItems(products),
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  });
}

export async function POST(request: Request) {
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

  try {
    const slug = await uniqueSlug(parsed.data.name, async (candidate) =>
      Boolean(await prisma.product.findUnique({ where: { slug: candidate } })),
    );

    const product = await prisma.product.create({
      data: {
        ...parsed.data,
        slug,
        compareAtPrice: parsed.data.compareAtPrice ?? null,
        categoryId: parsed.data.categoryId || null,
      },
      include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
    });

    return NextResponse.json({ product: toProductListItems([product])[0] }, { status: 201 });
  } catch (error) {
    return handleZodError(error);
  }
}