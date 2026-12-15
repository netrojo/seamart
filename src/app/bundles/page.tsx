import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { ChevronLeft, PackagePlus } from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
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

type BundleSummary = Prisma.BundleGetPayload<{
  include: {
    items: {
      include: {
        product: {
          select: { name: true; nameAr: true; slug: true; price: true; images: true };
        };
      };
    };
  };
}>;

export default async function BundlesPage() {
  const { t, locale } = await getTranslate();
  let bundles: BundleSummary[] = [];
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
      <div className="container-x flex flex-col items-center justify-center gap-4 py-24 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted">
          <PackagePlus className="size-6 text-muted-foreground" />
        </span>
        <h1 className="font-display text-2xl font-bold text-ink">{t("bundles.title")}</h1>
        <p className="text-muted-foreground max-w-sm text-sm">{t("bundles.emptyText")}</p>
        <Button asChild className="mt-1">
          <Link href="/products">{t("bundles.browseCatalog")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-x py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <span className="text-foreground">{t("nav.bundles")}</span>
      </nav>

      <div className="mt-3 max-w-2xl">
        <p className="kicker">
          <span className="h-px w-6 bg-primary" />
          {t("bundles.kicker")}
        </p>
        <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t("bundles.title")}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {t("bundles.description")}
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((bundle) => (
          <Link
            key={bundle.id}
            href={`/bundles/${bundle.slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(14,14,14,0.35)]"
          >
            <div className="relative overflow-hidden bg-muted">
              <ProductImage
                src={bundle.image ?? bundle.items[0]?.productImage ?? null}
                alt={localized(locale, bundle.name, bundle.nameAr)}
                sizes="(max-width: 640px) 100vw, 33vw"
                className="aspect-[16/10] rounded-none transition-transform duration-500 group-hover:scale-[1.04]"
              />
              {bundle.savings > 0 && (
                <span className="absolute top-3 start-3 rounded-md bg-gold px-2 py-1 text-[11px] font-extrabold text-accent-foreground">
                  {t("bundles.save", { price: formatPrice(bundle.savings, locale) })}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="font-display line-clamp-1 text-lg font-bold text-ink transition-colors group-hover:text-primary">
                {localized(locale, bundle.name, bundle.nameAr)}
              </h2>
              <p className="text-muted-foreground mt-1.5 line-clamp-2 text-[13px] leading-relaxed">
                {localized(locale, bundle.description, bundle.descriptionAr)}
              </p>
              <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                <p className="text-[11px] text-muted-foreground">
                  {t("bundles.countItems", {
                    count: String(bundle.itemCount),
                    products: String(bundle.items.length),
                  })}
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                    {formatPrice(bundle.finalPrice, locale)}
                  </span>
                  {bundle.savings > 0 && (
                    <span className="text-[11px] text-muted-foreground line-through tabular-nums">
                      {formatPrice(bundle.itemsTotal, locale)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
