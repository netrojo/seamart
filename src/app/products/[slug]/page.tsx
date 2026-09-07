import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Package, Truck } from "lucide-react";

import { ProductBuyBox } from "@/components/storefront/product-buy-box";
import { ProductCard } from "@/components/shared/product-card";
import { ProductImage } from "@/components/shared/product-image";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { toProductListItems } from "@/lib/serialize";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: { name: true, description: true, images: true },
  });

  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export const revalidate = 60;

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      variants: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      ...(product.categoryId
        ? { OR: [{ categoryId: product.categoryId }, { isFeatured: true }] }
        : { isFeatured: true }),
    },
    orderBy: { createdAt: "desc" },
    take: 4,
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  const bundlesForProduct = await prisma.bundle.findMany({
    where: {
      isActive: true,
      items: { some: { productId: product.id } },
    },
    include: {
      items: { include: { product: { select: { name: true } } } },
    },
    take: 3,
  });

  const item = toProductListItems([product])[0];
  const variants = product.variants.map((v) => ({
    id: v.id,
    name: v.name,
    price: v.price != null ? Number(v.price) : null,
    stock: v.stock,
    sku: v.sku,
    image: v.image,
    isActive: v.isActive,
  }));
  const hasVariants = variants.length > 0;
  const fromPrice = hasVariants
    ? Math.min(...variants.map((v) => v.price ?? item.price))
    : null;

  const onSale = item.compareAtPrice != null && item.compareAtPrice > item.price;
  const discount =
    onSale && item.compareAtPrice
      ? Math.round((1 - item.price / item.compareAtPrice) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground">
          Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/products?category=${product.category.id}`}
              className="hover:text-foreground"
            >
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery images={item.images} name={item.name} />

        <div className="flex flex-col gap-5">
          <div>
            {product.category && (
              <Link
                href={`/products?category=${product.category.id}`}
                className="text-muted-foreground text-sm hover:text-foreground"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="mt-1 text-3xl font-bold tracking-tight">{item.name}</h1>
          </div>

          <div className="flex items-baseline gap-3">
            {hasVariants ? (
              <span className="text-3xl font-bold">
                From {formatPrice(fromPrice!)}
              </span>
            ) : (
              <span className="text-3xl font-bold">{formatPrice(item.price)}</span>
            )}
            {onSale && !hasVariants && (
              <>
                <span className="text-muted-foreground line-through">
                  {formatPrice(item.compareAtPrice!)}
                </span>
                <Badge variant="success">Save {discount}%</Badge>
              </>
            )}
          </div>

          {/* Stock */}
          {!hasVariants && (
            <div>
              {item.stock > 0 ? (
                <p className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  <BadgeCheck className="size-4" />
                  In stock · {item.stock} available
                </p>
              ) : (
                <p className="text-destructive flex items-center gap-2 text-sm font-medium">
                  <Package className="size-4" />
                  Out of stock
                </p>
              )}
            </div>
          )}

          <Separator />

          <ProductBuyBox product={item} variants={variants} size="lg" />

          {/* Reassurance */}
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Truck className="text-muted-foreground size-5" />
              <div>
                <p className="font-medium">Fast delivery</p>
                <p className="text-muted-foreground text-xs">
                  Free shipping over $100
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <BadgeCheck className="text-muted-foreground size-5" />
              <div>
                <p className="font-medium">Secure checkout</p>
                <p className="text-muted-foreground text-xs">Hassle-free 30-day returns</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="font-semibold">Description</h2>
            <p className="text-muted-foreground mt-2 leading-relaxed">{item.description}</p>
          </div>

          <p className="text-muted-foreground text-xs">
            Added on {formatDate(product.createdAt)}
            {item.compareAtPrice ? "" : ""}
          </p>
        </div>
      </div>

      {bundlesForProduct.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight">Available in bundles</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bundlesForProduct.map((bundle) => (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="hover:border-primary group rounded-xl border p-5 transition-colors"
              >
                <p className="font-semibold group-hover:underline">{bundle.name}</p>
                <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
                  {bundle.description}
                </p>
                <p className="text-muted-foreground mt-3 text-xs">
                  {bundle.items.length} products ·{" "}
                  {bundle.items.map((i) => `${i.quantity}× ${i.product.name}`).join(", ")}
                </p>
                <p className="mt-2 text-sm font-bold">
                  {bundle.price != null
                    ? formatPrice(Number(bundle.price))
                    : "Bundle pricing"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight">You might also like</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {toProductListItems(related).map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}