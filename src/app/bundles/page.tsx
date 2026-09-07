import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, PackagePlus } from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { toBundleListItems } from "@/lib/serialize";

export const metadata: Metadata = {
  title: "Bundles",
  description: "Curated sets with a built-in discount — made for pairing.",
};

export const revalidate = 60;

export default async function BundlesPage() {
  const bundles = await prisma.bundle.findMany({
    where: { isActive: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    include: {
      items: {
        include: {
          product: { select: { name: true, slug: true, price: true, images: true } },
        },
      },
    },
  });

  const list = toBundleListItems(bundles);

  if (list.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <PackagePlus className="text-muted-foreground size-12" />
        <h1 className="text-2xl font-bold tracking-tight">Bundles</h1>
        <p className="text-muted-foreground text-sm">
          No bundles available right now — check back soon.
        </p>
        <Link
          href="/products"
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
        >
          Browse the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Bundles</h1>
        <p className="text-muted-foreground">
          Curated sets, usually cheaper than the sum of their parts.
        </p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((bundle) => (
          <Link
            key={bundle.id}
            href={`/bundles/${bundle.slug}`}
            className="hover:border-primary group flex flex-col overflow-hidden rounded-xl border transition-colors"
          >
            <div className="w-full overflow-hidden bg-muted">
              <ProductImage
                src={bundle.image ?? bundle.items[0]?.productImage ?? null}
                alt={bundle.name}
                className="aspect-[16/9] transition-transform group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold group-hover:underline">{bundle.name}</h2>
                {bundle.savings > 0 && (
                  <Badge variant="success">
                    <BadgePercent className="size-3" />−{formatPrice(bundle.savings)}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground line-clamp-2 text-sm">
                {bundle.description}
              </p>
              <p className="text-muted-foreground text-xs">
                {bundle.itemCount} items from {bundle.items.length} products
              </p>
              <div className="mt-auto flex items-baseline gap-2 pt-2">
                <span className="text-xl font-bold">{formatPrice(bundle.finalPrice)}</span>
                {bundle.savings > 0 && (
                  <span className="text-muted-foreground line-through text-sm">
                    {formatPrice(bundle.itemsTotal)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}