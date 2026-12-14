import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Package, Truck } from "lucide-react";

import { ProductBuyBox } from "@/components/storefront/product-buy-box";
import { ProductCard } from "@/components/shared/product-card";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { SectionTitle } from "@/components/shared/section-title";
import { formatDate, formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { prisma } from "@/lib/prisma";
import { toProductListItems } from "@/lib/serialize";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { t, locale } = await getTranslate();
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: { name: true, nameAr: true, description: true, descriptionAr: true, images: true },
  });

  if (!product) return { title: t("meta.productNotFound") };

  const name = localized(locale, product.name, product.nameAr);
  const description = localized(locale, product.description, product.descriptionAr);

  return {
    title: name,
    description,
    openGraph: {
      title: name,
      description,
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export const revalidate = 60;

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const { t, locale } = await getTranslate();

  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { id: true, name: true, nameAr: true, slug: true } },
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
    include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
  });

  const bundlesForProduct = await prisma.bundle.findMany({
    where: {
      isActive: true,
      items: { some: { productId: product.id } },
    },
    include: {
      items: { include: { product: { select: { name: true, nameAr: true } } } },
    },
    take: 3,
  });

  const item = toProductListItems([product])[0];
  const itemName = localized(locale, item.name, item.nameAr);
  const categoryName = localized(
    locale,
    product.category?.name ?? "",
    product.category?.nameAr,
  );
  const variants = product.variants.map((v) => ({
    id: v.id,
    name: v.name,
    nameAr: v.nameAr,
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
      <nav className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <span className="text-primary">/</span>
        <Link href="/products" className="transition-colors hover:text-primary">
          {t("nav.shop")}
        </Link>
        {product.category && (
          <>
            <span className="text-primary">/</span>
            <Link
              href={`/products?category=${product.category.id}`}
              className="transition-colors hover:text-primary"
            >
              {categoryName}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={item.images} name={itemName} />

        <div className="flex flex-col gap-6">
          <div>
            {product.category && (
              <Link
                href={`/products?category=${product.category.id}`}
                className="kicker text-primary transition-opacity hover:opacity-70"
              >
                {categoryName}
              </Link>
            )}
            <h1 className="font-display mt-2 text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              {itemName}
            </h1>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            {hasVariants ? (
              <span className="font-display text-3xl font-semibold">
                {t("productDetail.from", { price: formatPrice(fromPrice!, locale) })}
              </span>
            ) : (
              <span className="font-display text-3xl font-semibold">
                {formatPrice(item.price, locale)}
              </span>
            )}
            {onSale && !hasVariants && (
              <>
                <span className="text-muted-foreground text-xl line-through">
                  {formatPrice(item.compareAtPrice!, locale)}
                </span>
                <span className="bg-primary text-primary-foreground rounded-full px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em]">
                  −{discount}%
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          {!hasVariants && (
            <div>
              {item.stock > 0 ? (
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-primary">
                  <BadgeCheck className="size-4" />
                  {t("productDetail.inStockAvailable", { count: String(item.stock) })}
                </p>
              ) : (
                <p className="text-destructive flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em]">
                  <Package className="size-4" />
                  {t("productDetail.outOfStock")}
                </p>
              )}
            </div>
          )}

          <div className="border-y border-border py-6">
            <ProductBuyBox product={item} variants={variants} size="lg" />
          </div>

          {/* Reassurance */}
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="bg-muted/50 flex items-center gap-3 rounded-xl border border-border p-4">
              <Truck className="text-primary size-5" />
              <div>
                <p className="font-medium">{t("productDetail.fastDelivery")}</p>
                <p className="text-muted-foreground text-xs">
                  {t("productDetail.freeShippingOver")}
                </p>
              </div>
            </div>
            <div className="bg-muted/50 flex items-center gap-3 rounded-xl border border-border p-4">
              <BadgeCheck className="text-primary size-5" />
              <div>
                <p className="font-medium">{t("productDetail.hassleFreeReturns")}</p>
                <p className="text-muted-foreground text-xs">{t("productDetail.returnsHint")}</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="kicker text-muted-foreground">{t("productDetail.aboutThisProduct")}</h2>
            <p className="text-muted-foreground mt-3 leading-relaxed">
              {localized(locale, item.description, item.descriptionAr)}
            </p>
          </div>

          <p className="text-muted-foreground font-mono text-[11px] uppercase tracking-[0.14em]">
            {t("productDetail.addedOn", { date: formatDate(product.createdAt) })}
          </p>
        </div>
      </div>

      {bundlesForProduct.length > 0 && (
        <section className="mt-20">
          <SectionTitle
            kicker={t("home.bundles.kicker")}
            title={t("productDetail.availableInBundles")}
            description={t("productDetail.bundlesDescription")}
          />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {bundlesForProduct.map((bundle) => (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="group rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg"
              >
                <h3 className="font-display text-xl font-medium tracking-tight group-hover:text-primary">
                  {localized(locale, bundle.name, bundle.nameAr)}
                </h3>
                <p className="text-muted-foreground mt-1.5 line-clamp-2 text-sm">
                  {localized(locale, bundle.description, bundle.descriptionAr)}
                </p>
                <p className="text-muted-foreground mt-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                  {t("productDetail.bundleProducts", { count: String(bundle.items.length) })} ·{" "}
                  {bundle.items
                    .map(
                      (i) =>
                        `${i.quantity}× ${localized(locale, i.product.name, i.product.nameAr)}`,
                    )
                    .join(", ")}
                </p>
                <p className="mt-3 font-display text-lg font-semibold">
                  {bundle.price != null
                    ? formatPrice(Number(bundle.price), locale)
                    : t("productDetail.bundlePricing")}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-20">
          <SectionTitle
            kicker={t("productDetail.keepBrowsing")}
            title={t("productDetail.youMightAlsoLike")}
            href="/products"
            linkLabel={t("productDetail.allProducts")}
          />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {toProductListItems(related).map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}