import type { Metadata } from "next";
import { Search } from "lucide-react";

import { Pagination } from "@/components/shared/pagination";
import { ProductCard } from "@/components/shared/product-card";
import { ProductFilters } from "@/components/storefront/product-filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { prisma } from "@/lib/prisma";
import { buildProductWhere, PRODUCTS_PER_PAGE, SORT_MAP, type ProductSort } from "@/lib/product-query";
import { toProductListItems } from "@/lib/serialize";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse our full catalog with search, filtering and sorting.",
};

interface CatalogSearchParams {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
}

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const category = sp.category ?? "";
  const min = sp.min ? Number(sp.min) : undefined;
  const max = sp.max ? Number(sp.max) : undefined;
  const sort = (sp.sort ?? "featured") as ProductSort;
  const page = Math.max(1, Number(sp.page) || 1);

  const where = buildProductWhere({ q, category, min, max });
  const orderBy = SORT_MAP[sort] ?? SORT_MAP.featured;

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PRODUCTS_PER_PAGE,
      take: PRODUCTS_PER_PAGE,
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Shop</h1>
        <p className="text-muted-foreground text-sm">
          {total} product{total === 1 ? "" : "s"}
          {q && (
            <>
              {" "}
              matching <span className="font-medium text-foreground">“{q}”</span>
            </>
          )}
        </p>
      </div>

      {/* Search */}
      <form action="/products" method="get" className="relative mt-6 md:max-w-md">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          name="q"
          type="search"
          placeholder="Search products…"
          defaultValue={q}
          className="pl-9 pr-24"
        />
        <Button type="submit" size="sm" className="absolute top-1 right-1 h-7">
          Search
        </Button>
      </form>

      <div className="mt-8 grid gap-10 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <ProductFilters categories={categories} />
          <Separator className="my-5 lg:hidden" />
        </aside>

        {/* Grid */}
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
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border py-24 text-center">
            <p className="font-semibold">No products found</p>
            <p className="text-muted-foreground text-sm">
              Try adjusting your search or filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}