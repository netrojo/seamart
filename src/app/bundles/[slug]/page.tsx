import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Check, ChevronLeft, Package, Truck } from "lucide-react";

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
    <div className="container-x py-6 sm:py-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <Link href="/bundles" className="transition-colors hover:text-primary">
          {t("nav.bundles")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <span className="line-clamp-1 text-foreground">{bundleName}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="lg:sticky lg:top-36 lg:self-start">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#718479] to-[#b22222] p-2">
            <div className="overflow-hidden rounded-lg bg-white">
              <ProductImage
                src={bundle.image ?? summary.items[0]?.productImage ?? null}
                alt={bundleName}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="aspect-[4/3] rounded-none"
              />
            </div>
            {summary.savings > 0 && (
              <span className="absolute top-4 start-4 rounded-md bg-gold px-2.5 py-1.5 text-[12px] font-extrabold text-accent-foreground shadow-md">
                {t("bundles.save", { price: formatPrice(summary.savings, locale) })}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="kicker">
              <span className="h-px w-6 bg-primary" />
              {t("bundles.bundleOf", { count: String(summary.itemCount) })}
            </p>
            <h1 className="font-display mt-2.5 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              {bundleName}
            </h1>
            <p className="text-muted-foreground mt-3 text-[13.5px] leading-relaxed">
              {localized(locale, bundle.description, bundle.descriptionAr)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums">
              {formatPrice(summary.finalPrice, locale)}
            </span>
            {summary.savings > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through tabular-nums">
                  {formatPrice(summary.itemsTotal, locale)}
                </span>
                <span className="rounded-md bg-primary px-2 py-1 text-[11px] font-extrabold text-primary-foreground">
                  {t("bundles.save", { price: formatPrice(summary.savings, locale) })}
                </span>
              </>
            )}
          </div>

          <p className="text-muted-foreground text-[11.5px]">
            {t("bundles.countItems", {
              count: String(summary.itemCount),
              products: String(summary.items.length),
            })}
          </p>

          <AddBundleToCart
            bundleName={bundle.name}
            bundleNameAr={bundle.nameAr}
            className="w-full sm:max-w-sm"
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

          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              { icon: Truck, label: t("trust.fastShipping") },
              { icon: BadgeCheck, label: t("bundles.shipsTogether") },
              { icon: Check, label: t("bundles.allItemsAdded") },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-[11.5px] font-semibold text-ink"
              >
                <Icon className="size-4 shrink-0 text-primary" />
                <span className="line-clamp-2">{label}</span>
              </div>
            ))}
          </div>

          <Separator />

          <div>
            <p className="mb-3 flex items-center gap-2 text-[12px] font-bold text-foreground/70">
              <Package className="size-4 text-primary" />
              {t("admin.includedProducts")}
            </p>
            <ul className="space-y-2.5">
              {summary.items.map((item) => {
                const stock =
                  bundle.items.find((bi) => bi.productId === item.productId)?.product.stock ?? 0;
                return (
                  <li
                    key={item.productId}
                    className="flex items-center gap-3 rounded-lg border border-border bg-white p-2.5"
                  >
                    <Link href={`/products/${item.productSlug}`} className="w-16 shrink-0">
                      <ProductImage
                        src={item.productImage}
                        alt={localized(locale, item.productName, item.productNameAr)}
                        sizes="64px"
                        className="rounded-md"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="font-display line-clamp-1 text-[13.5px] font-bold text-ink hover:text-primary"
                      >
                        {localized(locale, item.productName, item.productNameAr)}
                      </Link>
                      <p className="text-muted-foreground mt-0.5 text-[11px]">
                        {t("bundles.qty", { quantity: String(item.quantity) })} ·{" "}
                        {t("bundles.each", { price: formatPrice(item.productPrice, locale) })}
                        {stock <= 0 ? (
                          <span className="text-destructive ms-1">
                            {t("bundles.outOfStock")}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <p className="text-[13px] font-bold text-ink tabular-nums">
                      {formatPrice(item.productPrice * item.quantity, locale)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
