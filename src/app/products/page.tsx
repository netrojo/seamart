import type { Metadata } from "next";
import { Search } from "lucide-react";

import { Pagination } from "@/components/shared/pagination";
import { ProductCard } from "@/components/shared/product-card";
import { ProductFilters } from "@/components/storefront/product-filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";
import {
  buildProductWhere,
  localizedNameSort,
  PRODUCTS_PER_PAGE,
  SORT_MAP,
  type ProductSort,
} from "@/lib/product-query";
import { toProductListItems } from "@/lib/serialize";

interface CatalogSearchParams {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("products.title"),
    description: t("meta.productsDescription"),
  };
}

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const sp = await searchParams;
  const { t, locale } = await getTranslate();
  const q = (sp.q ?? "").trim();
  const category = sp.category ?? "";
  const min = sp.min ? Number(sp.min) : undefined;
  const max = sp.max ? Number(sp.max) : undefined;
  const sort = (sp.sort ?? "featured") as ProductSort;
  const page = Math.max(1, Number(sp.page) || 1);

  const where = buildProductWhere({ q, category, min, max });
  const orderBy = sort === "name" ? localizedNameSort(locale) : SORT_MAP[sort] ?? SORT_MAP.featured;

  let products: any[] = [];
  let total = 0;
  let categories: Array<{ id: string; name: string; nameAr: string | null }> = [];
  try {
    [products, total, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * PRODUCTS_PER_PAGE,
        take: PRODUCTS_PER_PAGE,
        include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
      }),
      prisma.product.count({ where }),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, nameAr: true },
      }),
    ]);
  } catch (error) {
    console.error("Products page data fetch failed:", error);
  }

  const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="kicker text-primary">{t("products.kicker")}</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
          {q ? t("products.resultsFor", { query: q }) : t("products.title")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {total === 1
            ? t("products.countProductsOne", { count: String(total) })
            : t("products.countProducts", { count: String(total) })}
        </p>
      </div>

      {/* Search */}
      <form action="/products" method="get" className="relative mt-8 md:max-w-lg">
        <Search className="text-muted-foreground absolute top-1/2 start-4 size-4 -translate-y-1/2" />
        <Input
          name="q"
          type="search"
          placeholder={t("products.searchPlaceholder")}
          defaultValue={q}
          className="h-11 rounded-full ps-11 pe-24"
        />
        <Button
          type="submit"
          size="sm"
          className="absolute top-1 end-1 h-9 rounded-full px-4 font-mono text-xs uppercase tracking-[0.14em]"
        >
          {t("products.search")}
        </Button>
      </form>

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ProductFilters categories={categories} />
        </aside>

        {products.length > 0 ? (
          <div className="flex flex-col gap-10">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {toProductListItems(products).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card py-24 text-center">
            <p className="font-display text-2xl font-medium">{t("products.nothingHere")}</p>
            <p className="text-muted-foreground text-sm">
              {t("products.nothingHereHint")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}