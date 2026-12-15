import { Prisma } from "@prisma/client";

export type ProductSort = "featured" | "newest" | "price-asc" | "price-desc" | "name";

export const SORT_MAP: Record<
  ProductSort,
  Prisma.ProductOrderByWithRelationInput[]
> = {
  featured: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  newest: [{ createdAt: "desc" }],
  "price-asc": [{ price: "asc" }],
  "price-desc": [{ price: "desc" }],
  name: [{ name: "asc" }],
};

export function localizedNameSort(locale: "ar" | "en"): Prisma.ProductOrderByWithRelationInput[] {
  return locale === "ar"
    ? [{ nameAr: { sort: "asc", nulls: "last" } }, { name: "asc" }]
    : [{ name: "asc" }];
}

export const PRODUCTS_PER_PAGE = 12;

export function buildProductWhere(input: {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  sale?: boolean;
  includeInactive?: boolean;
}): Prisma.ProductWhereInput {
  const { q, category, min, max, sale, includeInactive } = input;
  const where: Prisma.ProductWhereInput = {};

  if (!includeInactive) where.isActive = true;
  if (sale) where.compareAtPrice = { not: null };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { nameAr: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { descriptionAr: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) where.categoryId = category;
  if (min !== undefined || max !== undefined) {
    where.price = {};
    if (min !== undefined) where.price.gte = min;
    if (max !== undefined) where.price.lte = max;
  }

  return where;
}