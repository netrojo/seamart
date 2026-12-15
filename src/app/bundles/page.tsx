import type { Metadata } from "next";
import Link from "next/link";
import { PackagePlus } from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { SectionTitle } from "@/components/shared/section-title";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { prisma } from "@/lib/prisma";
import { toBundleListItems } from "@/lib/serialize";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("bundles.title"),
    description: t("meta.bundlesDescription"),
  };
}

export const revalidate = 60;

export default async function BundlesPage() {
  const { t, locale } = await getTranslate();
  let bundles: any[] = [];
  try {
    bundles = await prisma.bundle.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        items: {
          include: {
            product: {
              select: { name: true, nameAr: true, slug: true, price: true, images: true },
            },
          },
        },
      },
    });
  } catch (error) {
    console.error("Bundles page data fetch failed:", error);
  }

  const list = toBundleListItems(bundles);

  if (list.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <PackagePlus className="text-muted-foreground size-12" />
        <h1 className="font-display text-3xl font-medium tracking-tight">{t("bundles.title")}</h1>
        <p className="text-muted-foreground text-sm">
          {t("bundles.emptyText")}
        </p>
        <Link
          href="/products"
          className="bg-primary text-primary-foreground rounded-full px-5 py-2.5 text-sm font-medium"
        >
          {t("bundles.browseCatalog")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionTitle
        kicker={t("bundles.kicker")}
        title={t("bundles.title")}
        description={t("bundles.description")}
      />

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((bundle) => (
          <Link
            key={bundle.id}
            href={`/bundles/${bundle.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
          >
            <div className="relative overflow-hidden bg-muted">
              <ProductImage
                src={bundle.image ?? bundle.items[0]?.productImage ?? null}
                alt={localized(locale, bundle.name, bundle.nameAr)}
                sizes="(max-width: 640px) 100vw, 33vw"
                className="aspect-[16/9] rounded-none transition-transform duration-500 group-hover:scale-105"
              />
              {bundle.savings > 0 && (
                <span className="bg-primary text-primary-foreground absolute top-3 start-3 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em]">
                  {t("bundles.save", { price: formatPrice(bundle.savings, locale) })}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <h2 className="font-display text-xl font-medium tracking-tight group-hover:text-primary">
                {localized(locale, bundle.name, bundle.nameAr)}
              </h2>
              <p className="text-muted-foreground line-clamp-2 text-sm">
                {localized(locale, bundle.description, bundle.descriptionAr)}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                <p className="text-muted-foreground font-mono text-[11px] uppercase tracking-[0.14em]">
                  {t("bundles.countItems", {
                    count: String(bundle.itemCount),
                    products: String(bundle.items.length),
                  })}
                </p>
                <div className="flex items-baseline gap-1.5 text-end">
                  {bundle.savings > 0 && (
                    <span className="text-muted-foreground line-through text-xs">
                      {formatPrice(bundle.itemsTotal, locale)}
                    </span>
                  )}
                  <span className="font-display text-lg font-semibold">
                    {formatPrice(bundle.finalPrice, locale)}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}