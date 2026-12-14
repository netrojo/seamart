import { NextResponse } from "next/server";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { uniqueSlug } from "@/lib/slugify";
import { categorySchema } from "@/lib/validations/category";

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

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return NextResponse.json({
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      slug: c.slug,
      description: c.description,
      descriptionAr: c.descriptionAr,
      image: c.image,
      productCount: c._count.products,
      createdAt: c.createdAt.toISOString(),
    })),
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

  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  try {
    const slug = await uniqueSlug(parsed.data.name, async (candidate) =>
      Boolean(await prisma.category.findUnique({ where: { slug: candidate } })),
    );

    const category = await prisma.category.create({
      data: {
        name: parsed.data.name,
        nameAr: parsed.data.nameAr ?? null,
        slug,
        description: parsed.data.description ?? null,
        descriptionAr: parsed.data.descriptionAr ?? null,
        image: parsed.data.image ?? null,
      },
    });

    return NextResponse.json(
      { category: { id: category.id, name: category.name, slug: category.slug } },
      { status: 201 },
    );
  } catch (error) {
    return handleZodError(error);
  }
}