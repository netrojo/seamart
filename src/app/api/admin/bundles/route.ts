import { NextResponse } from "next/server";

import { handleZodError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { toBundleListItems } from "@/lib/serialize";
import { uniqueSlug } from "@/lib/slugify";
import { bundleSchema } from "@/lib/validations/bundle";

const BUNDLE_INCLUDE = {
  items: {
    include: {
      product: { select: { id: true, name: true, nameAr: true, slug: true, price: true, images: true } },
    },
  },
} as const;

export async function GET(request: Request) {
  const user = await requireAdmin();
  if (!user) return jsonError("Unauthorized", 401);

  const bundles = await prisma.bundle.findMany({
    orderBy: { createdAt: "desc" },
    include: BUNDLE_INCLUDE,
  });

  return NextResponse.json({ bundles: toBundleListItems(bundles) });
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

  const parsed = bundleSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  try {
    const slug = await uniqueSlug(parsed.data.name, async (candidate) =>
      Boolean(await prisma.bundle.findUnique({ where: { slug: candidate } })),
    );

    const bundle = await prisma.bundle.create({
      data: {
        name: parsed.data.name,
        nameAr: parsed.data.nameAr ?? null,
        slug,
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

    return NextResponse.json({ bundle: toBundleListItems([bundle])[0] }, { status: 201 });
  } catch (error) {
    return handleZodError(error);
  }
}