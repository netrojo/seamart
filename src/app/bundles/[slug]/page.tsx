import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Check } from "lucide-react";

import { AddBundleToCart } from "@/components/storefront/add-bundle-to-cart";
import { ProductImage } from "@/components/shared/product-image";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { prisma } from "@/lib/prisma";
import { toBundleListItems } from "@/lib/serialize";

interface BundlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BundlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { t, locale } = await getTranslate();
  const bundle = await prisma.bundle.findFirst({
    where: { slug, isActive: true },
    select: { name: true, nameAr: true, description: true, descriptionAr: true },
  });
  if (!bundle) return { title: t("meta.bundleNotFound") };
  return {
    title: localized(locale, bundle.name, bundle.nameAr),
    description: localized(locale, bundle.description, bundle.descriptionAr),
  };
}

export const revalidate = 60;

export default async function BundlePage({ params }: BundlePageProps) {
  const { slug } = await params;
  const { t, locale } = await getTranslate();

  const bundle = await prisma.bundle.findFirst({
    where: { slug, isActive: true },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              nameAr: true,
              slug: true,
              price: true,
              images: true,
              stock: true,
            },
          },
        },
      },
    },
  });

  if (!bundle) notFound();

  const summary = toBundleListItems([bundle])[0];
  const bundleName = localized(locale, bundle.name, bundle.nameAr);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <span className="text-primary">/</span>
        <Link href="/bundles" className="transition-colors hover:text-primary">
          {t("nav.bundles")}
        </Link>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
          <ProductImage
            src={bundle.image ?? summary.items[0]?.productImage ?? null}
            alt={bundleName}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="aspect-[4/3] rounded-none"
          />
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <p className="kicker text-muted-foreground">
              {t("bundles.bundleOf", { count: String(summary.itemCount) })}
            </p>
            <h1 className="font-display mt-2 text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              {bundleName}
            </h1>
            <p className="text-muted-foreground mt-4 leading-relaxed">
              {localized(locale, bundle.description, bundle.descriptionAr)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-4xl font-semibold tracking-tight">
              {formatPrice(summary.finalPrice, locale)}
            </span>
            {summary.savings > 0 && (
              <>
                <span className="text-muted-foreground text-xl line-through">
                  {formatPrice(summary.itemsTotal, locale)}
                </span>
                <span className="bg-primary text-primary-foreground rounded-full px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em]">
                  {t("bundles.save", { price: formatPrice(summary.savings, locale) })}
                </span>
              </>
            )}
          </div>

          <p className="text-muted-foreground font-mono text-[11px] uppercase tracking-[0.14em]">
            {t("bundles.countItems", {
              count: String(summary.itemCount),
              products: String(summary.items.length),
            })}
          </p>

          <AddBundleToCart
            bundleName={bundle.name}
            bundleNameAr={bundle.nameAr}
            className="w-full rounded-full sm:max-w-sm"
            items={summary.items.map((i) => ({
              productId: i.productId,
              slug: i.productSlug,
              name: i.productName,
              nameAr: i.productNameAr,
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
                <li
                  key={item.productId}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
                >
                  <Link href={`/products/${item.productSlug}`} className="w-16 shrink-0">
                    <ProductImage
                      src={item.productImage}
                      alt={localized(locale, item.productName, item.productNameAr)}
                      sizes="64px"
                      className="rounded-lg"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="font-display line-clamp-1 text-base font-medium hover:text-primary"
                    >
                      {localized(locale, item.productName, item.productNameAr)}
                    </Link>
                    <p className="text-muted-foreground font-mono text-[11px] uppercase tracking-[0.14em]">
                      {t("bundles.qty", { quantity: String(item.quantity) })} ·{" "}
                      {t("bundles.each", { price: formatPrice(item.productPrice, locale) })}
                      {stock <= 0 ? (
                        <span className="text-destructive ms-1">{t("bundles.outOfStock")}</span>
                      ) : null}
                    </p>
                  </div>
                  <p className="font-medium">
                    {formatPrice(item.productPrice * item.quantity, locale)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="bg-muted/50 flex items-center gap-3 rounded-xl border border-border p-4">
              <BadgeCheck className="text-primary size-5" />
              <p className="font-medium">{t("bundles.allItemsAdded")}</p>
            </div>
            <div className="bg-muted/50 flex items-center gap-3 rounded-xl border border-border p-4">
              <Check className="text-primary size-5" />
              <p className="font-medium">{t("bundles.shipsTogether")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}