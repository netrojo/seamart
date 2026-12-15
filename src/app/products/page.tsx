import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { PackageSearch, Search } from "lucide-react";

import { Pagination } from "@/components/shared/pagination";
import { ProductCard } from "@/components/shared/product-card";
import { ProductFilters } from "@/components/storefront/product-filters";
import { Button } from "@/components/ui/button";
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
  sale?: string;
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
  const sale = sp.sale === "1";
  const page = Math.max(1, Number(sp.page) || 1);

  const where = buildProductWhere({ q, category, min, max, sale });
  const orderBy =
    sort === "name" ? localizedNameSort(locale) : (SORT_MAP[sort] ?? SORT_MAP.featured);

  let products: Prisma.ProductGetPayload<{
    include: { category: { select: { id: true; name: true; nameAr: true; slug: true } } };
  }>[] = [];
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
  const heading = q
    ? t("products.resultsFor", { query: q })
    : sale
      ? t("nav.offers")
      : t("products.title");

  return (
    <>
      {/* Page head */}
      <div className="border-b border-border bg-muted/40">
        <div className="container-x py-8">
          <nav className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-primary">
              {t("nav.home")}
            </Link>
            <span className="text-primary">/</span>
            <span className="text-foreground">{sale ? t("nav.offers") : t("nav.shop")}</span>
          </nav>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {heading}
              </h1>
              <p className="text-muted-foreground mt-1.5 text-sm">
                {total === 1
                  ? t("products.countProductsOne", { count: String(total) })
                  : t("products.countProducts", { count: String(total) })}
              </p>
            </div>
          </div>

          <form
            action="/products"
            method="get"
            className="relative mt-6 max-w-2xl"
            role="search"
          >
            {category && <input type="hidden" name="category" value={category} />}
            {sale && <input type="hidden" name="sale" value="1" />}
            {sort !== "featured" && <input type="hidden" name="sort" value={sort} />}
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 start-4 size-4 -translate-y-1/2" />
            <input
              name="q"
              type="search"
              placeholder={t("products.searchPlaceholder")}
              defaultValue={q}
              className="h-12 w-full rounded-full border border-border bg-white ps-11 pe-28 text-sm shadow-sm outline-none transition-colors placeholder:text-muted-foreground/80 focus:border-primary"
            />
            <Button
              type="submit"
              size="sm"
              className="absolute top-1.5 end-1.5 h-9 rounded-full px-5"
            >
              {t("products.search")}
            </Button>
          </form>
        </div>
      </div>

      <div className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-36 lg:self-start">
            <ProductFilters categories={categories} />
          </aside>

          {products.length > 0 ? (
            <div className="flex min-w-0 flex-col gap-10">
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                {toProductListItems(products).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-white px-6 py-24 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-muted">
                <PackageSearch className="size-6 text-muted-foreground" />
              </span>
              <p className="font-display text-xl font-bold text-ink">{t("products.nothingHere")}</p>
              <p className="text-muted-foreground max-w-sm text-sm">
                {t("products.nothingHereHint")}
              </p>
              <Button asChild variant="outline" className="mt-2">
                <Link href="/products">{t("products.clearFilters")}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
