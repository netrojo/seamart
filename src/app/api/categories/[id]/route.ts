import { NextResponse } from "next/server";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { uniqueSlug } from "@/lib/slugify";
import { categorySchema } from "@/lib/validations/category";

interface RouteContext {
  params: Promise<{ id: string }>;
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

  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return jsonError("Category not found", 404);

  try {
    let slug = existing.slug;
    if (parsed.data.name.toLowerCase() !== existing.name.toLowerCase()) {
      slug = await uniqueSlug(parsed.data.name, async (candidate) => {
        if (candidate === existing.slug) return false;
        return Boolean(await prisma.category.findUnique({ where: { slug: candidate } }));
      });
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        descriptionAr: parsed.data.descriptionAr ?? null,
        nameAr: parsed.data.nameAr ?? null,
        image: parsed.data.image ?? null,
      },
    });

    return NextResponse.json({
      category: { id: category.id, name: category.name, slug: category.slug },
    });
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

  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    return jsonError(
      "Cannot delete this category — it still has products. Move or delete them first.",
      409,
    );
  }

  try {
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Category not found", 404);
  }
}