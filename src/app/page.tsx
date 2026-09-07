import Link from "next/link";
import { ArrowRight, BadgePercent } from "lucide-react";

import { Hero } from "@/components/storefront/hero";
import { ProductCard } from "@/components/shared/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { toBundleListItems, toProductListItems } from "@/lib/serialize";

export const revalidate = 300;

export default async function HomePage() {
  const [featured, categories, newArrivals, bundles] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.bundle.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 3,
      include: {
        items: {
          include: {
            product: { select: { name: true, slug: true, price: true, images: true } },
          },
        },
      },
    }),
  ]);

  const featuredProducts = toProductListItems(featured);
  const newProducts = toProductListItems(newArrivals);
  const bundleDeals = toBundleListItems(bundles);

  return (
    <>
      <Hero />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Shop by category
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Find exactly what you&apos;re looking for.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/products">
              All products <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.id}`}
              className="group rounded-lg border bg-card p-5 transition-colors hover:bg-accent"
            >
              <p className="font-medium group-hover:underline">{category.name}</p>
              <p className="text-muted-foreground mt-1 text-xs">
                {category._count.products} products
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Featured products
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Hand-picked favorites, updated weekly.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products?sort=featured">View all</Link>
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Bundle deals */}
      {bundleDeals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Bundle &amp; save
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Curated sets at a better price.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/bundles">
                All bundles <ArrowRight />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bundleDeals.map((bundle) => (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="hover:border-primary group flex flex-col gap-2 rounded-xl border p-5 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold group-hover:underline">{bundle.name}</h3>
                  {bundle.savings > 0 && (
                    <Badge variant="success">
                      <BadgePercent className="size-3" />
                      Save {formatPrice(bundle.savings)}
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground line-clamp-2 text-sm">
                  {bundle.description}
                </p>
                <div className="mt-auto flex items-baseline gap-2 pt-2">
                  <span className="text-lg font-bold">{formatPrice(bundle.finalPrice)}</span>
                  {bundle.savings > 0 && (
                    <span className="text-muted-foreground line-through text-sm">
                      {formatPrice(bundle.itemsTotal)}
                    </span>
                  )}
                  <span className="text-muted-foreground text-xs">
                    · {bundle.itemCount} items
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              New arrivals
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              The latest additions to the store.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/products?sort=newest">See more</Link>
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}