import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ChevronLeft,
  MessageCircle,
  Package,
  ShieldCheck,
  Truck,
  Undo2,
} from "lucide-react";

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
    <div className="container-x py-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <Link href="/products" className="transition-colors hover:text-primary">
          {t("nav.shop")}
        </Link>
        {product.category && (
          <>
            <ChevronLeft className="size-3.5 rtl:rotate-180" />
            <Link
              href={`/products?category=${product.category.id}`}
              className="transition-colors hover:text-primary"
            >
              {categoryName}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="lg:sticky lg:top-36 lg:self-start">
          <ProductGallery images={item.images} name={itemName} />
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.category && (
                <Link
                  href={`/products?category=${product.category.id}`}
                  className="rounded-md bg-primary/[0.07] px-2.5 py-1 text-[11px] font-bold text-primary transition-colors hover:bg-primary/10"
                >
                  {categoryName}
                </Link>
              )}
              {product.isFeatured && (
                <span className="rounded-md bg-gold-soft px-2.5 py-1 text-[11px] font-bold text-[#7a4d00]">
                  {t("admin.featured")}
                </span>
              )}
            </div>

            <h1 className="font-display mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              {itemName}
            </h1>
            <p className="text-muted-foreground mt-1.5 text-[11.5px]">
              {t("productDetail.brandLabel")} · {t("productDetail.addedOn", { date: formatDate(product.createdAt, locale) })}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
            {hasVariants ? (
              <span className="font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums">
                {t("productDetail.from", { price: formatPrice(fromPrice!, locale) })}
              </span>
            ) : (
              <>
                <span className="font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums">
                  {formatPrice(item.price, locale)}
                </span>
                {onSale && (
                  <>
                    <span className="text-lg text-muted-foreground line-through tabular-nums">
                      {formatPrice(item.compareAtPrice!, locale)}
                    </span>
                    <span className="rounded-md bg-primary px-2 py-1 text-[11px] font-extrabold text-primary-foreground">
                      {t("productDetail.discount", { percent: String(discount) })}
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          {/* Stock */}
          {!hasVariants && (
            <div>
              {item.stock > 0 ? (
                <p className="flex items-center gap-2 text-[12.5px] font-semibold text-sage">
                  <BadgeCheck className="size-4" />
                  {t("productDetail.inStockAvailable", { count: String(item.stock) })}
                </p>
              ) : (
                <p className="text-destructive flex items-center gap-2 text-[12.5px] font-semibold">
                  <Package className="size-4" />
                  {t("productDetail.outOfStock")}
                </p>
              )}
            </div>
          )}

          <div className="border-y border-border py-5">
            <ProductBuyBox product={item} variants={variants} size="lg" />
          </div>

          {/* Reassurance */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              { icon: Truck, title: t("productDetail.fastDelivery"), hint: t("trust.fastShippingHint") },
              { icon: Undo2, title: t("trust.returns"), hint: t("trust.returnsHint") },
              { icon: ShieldCheck, title: t("productDetail.codTitle"), hint: t("productDetail.codHint") },
            ].map(({ icon: Icon, title, hint }) => (
              <div
                key={title}
                className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 p-3"
              >
                <Icon className="size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-[11.5px] font-bold text-ink">{title}</p>
                  <p className="text-[10.5px] text-muted-foreground">{hint}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-white p-5">
            <h2 className="font-display text-base font-bold text-ink">
              {t("productDetail.aboutThisProduct")}
            </h2>
            <p className="text-muted-foreground mt-2 text-[13.5px] leading-relaxed">
              {localized(locale, item.description, item.descriptionAr)}
            </p>
            {item.sku && (
              <p className="mt-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
                {t("productDetail.sku", { sku: item.sku })}
              </p>
            )}
          </div>

          <a
            href={`https://wa.me/201080683081?text=${encodeURIComponent(
              `${t("productDetail.askWhatsapp")} — ${itemName}`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg bg-[#25d366]/10 py-3 text-[12.5px] font-bold text-[#1b7a42] transition-colors hover:bg-[#25d366]/20"
          >
            <MessageCircle className="size-4" />
            {t("productDetail.askWhatsapp")}
          </a>
        </div>
      </div>

      {bundlesForProduct.length > 0 && (
        <section className="mt-16">
          <SectionTitle
            kicker={t("home.bundles.kicker")}
            title={t("productDetail.availableInBundles")}
            description={t("productDetail.bundlesDescription")}
          />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {bundlesForProduct.map((bundle) => (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="group rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/40 hover:shadow-md"
              >
                <h3 className="font-display text-lg font-bold text-ink transition-colors group-hover:text-primary">
                  {localized(locale, bundle.name, bundle.nameAr)}
                </h3>
                <p className="text-muted-foreground mt-1.5 line-clamp-2 text-[13px] leading-relaxed">
                  {localized(locale, bundle.description, bundle.descriptionAr)}
                </p>
                <p className="text-muted-foreground mt-3 text-[11px]">
                  {t("productDetail.bundleProducts", { count: String(bundle.items.length) })} ·{" "}
                  {bundle.items
                    .map((i) => `${i.quantity}× ${localized(locale, i.product.name, i.product.nameAr)}`)
                    .join(", ")}
                </p>
                <p className="mt-3 font-display text-base font-extrabold text-ink tabular-nums">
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
        <section className="mt-16">
          <SectionTitle
            kicker={t("productDetail.keepBrowsing")}
            title={t("productDetail.youMightAlsoLike")}
            href="/products"
            linkLabel={t("productDetail.allProducts")}
          />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {toProductListItems(related).map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
