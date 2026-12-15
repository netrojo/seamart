import Link from "next/link";
import type { Prisma } from "@prisma/client";
import {
  ArrowLeft,
  Headphones,
  Percent,
  ShieldCheck,
  Sparkles,
  Truck,
  Undo2,
} from "lucide-react";

import { Hero } from "@/components/storefront/hero";
import { ProductCard } from "@/components/shared/product-card";
import { ProductImage } from "@/components/shared/product-image";
import { SectionTitle } from "@/components/shared/section-title";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { prisma } from "@/lib/prisma";
import { toBundleListItems, toProductListItems } from "@/lib/serialize";
import type { ProductListItem } from "@/types";

export const revalidate = 300;

type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: { select: { id: true; name: true; nameAr: true; slug: true } } };
}>;

type CategorySummary = Prisma.CategoryGetPayload<{
  select: {
    id: true;
    name: true;
    nameAr: true;
    slug: true;
    image: true;
    _count: { select: { products: true } };
  };
}>;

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

export default async function HomePage() {
  const { t, locale } = await getTranslate();

  let featured: ProductWithCategory[] = [];
  let categories: CategorySummary[] = [];
  let newArrivals: ProductWithCategory[] = [];
  let bundles: BundleSummary[] = [];
  let saleProducts: ProductWithCategory[] = [];

  const productInclude = {
    category: { select: { id: true, name: true, nameAr: true, slug: true } },
  } as const;

  try {
    [featured, categories, newArrivals, bundles, saleProducts] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: productInclude,
      }),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          nameAr: true,
          slug: true,
          image: true,
          _count: { select: { products: true } },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: productInclude,
      }),
      prisma.bundle.findMany({
        where: { isActive: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 3,
        include: {
          items: {
            include: {
              product: {
                select: { name: true, nameAr: true, slug: true, price: true, images: true },
              },
            },
          },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true, compareAtPrice: { not: null } },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: productInclude,
      }),
    ]);
  } catch (error) {
    // If the database is not initialized yet, render an empty storefront instead of crashing.
    console.error("Home page data fetch failed:", error);
  }

  const featuredProducts = toProductListItems(featured);
  const newProducts = toProductListItems(newArrivals);
  const bundleDeals = toBundleListItems(bundles);
  const offers: ProductListItem[] = toProductListItems(saleProducts)
    .filter((p) => p.compareAtPrice != null && p.compareAtPrice > p.price)
    .slice(0, 4);

  return (
    <>
      <Hero featured={featuredProducts} />

      {/* Trust strip */}
      <section className="border-b border-border bg-white">
        <div className="container-x grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4">
          {[
            { icon: Truck, title: t("trust.fastShipping"), hint: t("trust.fastShippingHint") },
            { icon: ShieldCheck, title: t("trust.securePayment"), hint: t("trust.securePaymentHint") },
            { icon: Undo2, title: t("trust.returns"), hint: t("trust.returnsHint") },
            { icon: Headphones, title: t("trust.support"), hint: t("trust.supportHint") },
          ].map(({ icon: Icon, title, hint }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-ink">{title}</p>
                <p className="text-[11.5px] text-muted-foreground">{hint}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-x py-14">
        <SectionTitle
          kicker={t("home.categories.kicker")}
          title={t("home.categories.title")}
          description={t("home.categories.description")}
          href="/products"
          linkLabel={t("nav.allProducts")}
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const name = localized(locale, category.name, category.nameAr);
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
                className="group relative overflow-hidden rounded-xl border border-border bg-muted"
              >
                <ProductImage
                  src={category.image}
                  alt={name}
                  sizes="(max-width: 768px) 50vw, 16vw"
                  className="aspect-square rounded-none transition-transform duration-500 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="font-display line-clamp-1 text-[13.5px] font-bold text-white">
                    {name}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-white/65">
                    {category._count.products}{" "}
                    {category._count.products === 1 ? t("common.product") : t("common.products")}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="border-y border-border bg-muted/45">
        <div className="container-x py-14">
          <SectionTitle
            kicker={t("home.featured.kicker")}
            title={t("home.featured.title")}
            description={t("home.featured.description")}
            href="/products?sort=featured"
            linkLabel={t("home.featured.linkLabel")}
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Offers */}
      {offers.length > 0 && (
        <section id="offers" className="relative overflow-hidden bg-ink py-14 text-white">
          <div className="surface-grid absolute inset-0 opacity-40" />
          <div className="absolute -end-20 top-1/2 size-[360px] -translate-y-1/2 rounded-full bg-primary/20 blur-[100px]" />

          <div className="container-x relative grid gap-8 lg:grid-cols-[0.85fr_2.15fr] lg:items-center">
            <div>
              <p className="kicker text-gold">
                <span className="h-px w-6 bg-gold" />
                {t("home.offers.kicker")}
              </p>
              <h2 className="font-display mt-3 text-[30px] font-extrabold leading-tight sm:text-[38px]">
                {t("home.offers.title")}
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
                {t("home.offers.description")}
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex size-12 rotate-[-6deg] items-center justify-center rounded-xl bg-gold text-accent-foreground">
                  <Percent className="size-6" />
                </span>
                <Button asChild variant="outline" className="border-white/25 text-white hover:border-white/50 hover:bg-white/10 hover:text-white">
                  <Link href="/products?sale=1">
                    {t("home.offers.linkLabel")}
                    <ArrowLeft className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {offers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bundles */}
      {bundleDeals.length > 0 && (
        <section className="container-x py-14">
          <SectionTitle
            kicker={t("home.bundles.kicker")}
            title={t("home.bundles.title")}
            description={t("home.bundles.description")}
            href="/bundles"
            linkLabel={t("home.bundles.linkLabel")}
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {bundleDeals.map((bundle) => (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(14,14,14,0.35)]"
              >
                <div className="relative overflow-hidden">
                  <ProductImage
                    src={bundle.image ?? bundle.items[0]?.productImage ?? null}
                    alt={localized(locale, bundle.name, bundle.nameAr)}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="aspect-[16/10] rounded-none transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  {bundle.savings > 0 && (
                    <span className="absolute top-3 start-3 rounded-md bg-gold px-2 py-1 text-[11px] font-extrabold text-accent-foreground">
                      {t("home.bundles.save", { price: formatPrice(bundle.savings, locale) })}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {t("home.bundles.bundleOf", { count: String(bundle.itemCount) })}
                  </p>
                  <h3 className="font-display mt-1.5 line-clamp-1 text-lg font-bold text-ink transition-colors group-hover:text-primary">
                    {localized(locale, bundle.name, bundle.nameAr)}
                  </h3>
                  <p className="text-muted-foreground mt-1.5 line-clamp-2 text-[13px] leading-relaxed">
                    {localized(locale, bundle.description, bundle.descriptionAr)}
                  </p>
                  <div className="mt-auto flex items-baseline gap-2 pt-4">
                    <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                      {formatPrice(bundle.finalPrice, locale)}
                    </span>
                    {bundle.savings > 0 && (
                      <span className="text-xs text-muted-foreground line-through tabular-nums">
                        {formatPrice(bundle.itemsTotal, locale)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Story */}
      <section className="container-x pb-14">
        <div className="grid overflow-hidden rounded-2xl border border-border lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative flex min-h-[300px] flex-col justify-between bg-gradient-to-br from-[#718479] via-[#7d6757] to-[#b22222] p-7 text-white sm:p-9">
            <div className="surface-grid absolute inset-0 opacity-30" />
            <div className="relative flex items-center gap-2 text-[11px] font-semibold text-white/70">
              <Sparkles className="size-3.5 text-gold" />
              {t("home.story.kicker")}
            </div>
            <div className="relative mt-10">
              <p className="font-display text-[46px] font-extrabold leading-none text-white/15">
                2026
              </p>
              <p className="font-display mt-2 text-2xl font-extrabold">
                {t("brand.name")}
              </p>
              <p className="mt-1 text-[12px] text-white/70">{t("brand.tagline")}</p>
            </div>
          </div>

          <div className="bg-white p-7 sm:p-10">
            <h2 className="font-display text-[26px] font-bold leading-tight text-ink sm:text-[30px]">
              {t("home.story.title")}
            </h2>
            <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
              {t("home.story.description")}
            </p>

            <ul className="mt-6 space-y-4">
              {[
                { title: t("home.story.point1Title"), text: t("home.story.point1Text") },
                { title: t("home.story.point2Title"), text: t("home.story.point2Text") },
                { title: t("home.story.point3Title"), text: t("home.story.point3Text") },
              ].map((point, index) => (
                <li key={point.title} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[12px] font-extrabold text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-ink">{point.title}</p>
                    <p className="text-muted-foreground mt-0.5 text-[12.5px] leading-relaxed">
                      {point.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 text-[13px] font-bold text-primary hover:text-primary-dark"
            >
              {t("home.story.cta")}
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="border-t border-border bg-muted/45">
        <div className="container-x py-14">
          <SectionTitle
            kicker={t("home.newArrivals.kicker")}
            title={t("home.newArrivals.title")}
            description={t("home.newArrivals.description")}
            href="/products?sort=newest"
            linkLabel={t("home.newArrivals.linkLabel")}
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
