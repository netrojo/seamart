import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Check } from "lucide-react";

import { AddBundleToCart } from "@/components/storefront/add-bundle-to-cart";
import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { toBundleListItems } from "@/lib/serialize";

interface BundlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BundlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await prisma.bundle.findFirst({
    where: { slug, isActive: true },
    select: { name: true, description: true },
  });
  if (!bundle) return { title: "Bundle not found" };
  return { title: bundle.name, description: bundle.description };
}

export const revalidate = 60;

export default async function BundlePage({ params }: BundlePageProps) {
  const { slug } = await params;

  const bundle = await prisma.bundle.findFirst({
    where: { slug, isActive: true },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, slug: true, price: true, images: true, stock: true } },
        },
      },
    },
  });

  if (!bundle) notFound();

  const summary = toBundleListItems([bundle])[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/bundles" className="hover:text-foreground">Bundles</Link>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border bg-muted">
          <ProductImage
            src={bundle.image ?? summary.items[0]?.productImage ?? null}
            alt={bundle.name}
            className="aspect-[4/3]"
          />
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{bundle.name}</h1>
            <p className="text-muted-foreground mt-2 leading-relaxed">
              {bundle.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold">{formatPrice(summary.finalPrice)}</span>
            {summary.savings > 0 && (
              <>
                <span className="text-muted-foreground line-through">
                  {formatPrice(summary.itemsTotal)}
                </span>
                <Badge variant="success">
                  Save {formatPrice(summary.savings)}
                </Badge>
              </>
            )}
          </div>

          <p className="text-muted-foreground text-sm">
            {summary.itemCount} items · {summary.items.length} products
          </p>

          <AddBundleToCart
            bundleName={bundle.name}
            className="w-full sm:max-w-sm"
            items={summary.items.map((i) => ({
              productId: i.productId,
              slug: i.productSlug,
              name: i.productName,
              image: i.productImage,
              price: i.productPrice,
              stock: bundle.items.find((bi) => bi.productId === i.productId)?.product.stock ?? 0,
              quantity: i.quantity,
            }))}
          />

          <Separator />

          <ul className="space-y-3">
            {summary.items.map((item) => {
              const stock =
                bundle.items.find((bi) => bi.productId === item.productId)?.product.stock ?? 0;
              return (
                <li key={item.productId} className="flex items-center gap-3 rounded-lg border p-3">
                  <Link href={`/products/${item.productSlug}`} className="w-16 shrink-0">
                    <ProductImage src={item.productImage} alt={item.productName} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="line-clamp-1 font-medium hover:underline"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      Qty {item.quantity} · {formatPrice(item.productPrice)} each
                      {stock <= 0 ? (
                        <span className="text-destructive ml-1"> · out of stock</span>
                      ) : null}
                    </p>
                  </div>
                  <p className="font-medium">
                    {formatPrice(item.productPrice * item.quantity)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <BadgeCheck className="text-muted-foreground size-5" />
              <p className="font-medium">All items added to your cart</p>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Check className="text-muted-foreground size-5" />
              <p className="font-medium">Ships together, easily adjusted at checkout</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}