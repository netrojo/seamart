import Link from "next/link";

import { Hero } from "@/components/storefront/hero";
import { ProductCard } from "@/components/shared/product-card";
import { ProductImage } from "@/components/shared/product-image";
import { SectionTitle } from "@/components/shared/section-title";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { toBundleListItems, toProductListItems } from "@/lib/serialize";

export const revalidate = 300;

export default async function HomePage() {
  const { t, locale } = await getTranslate();

  let featured: Awaited<ReturnType<typeof prisma.product.findMany<{ 
    where: { isActive: true; isFeatured: true };
    orderBy: { createdAt: "desc" };
    take: 8;
    include: { category: { select: { id: true; name: true; nameAr: true; slug: true } } };
  }>>> = [];
  let categories: Awaited<ReturnType<typeof prisma.category.findMany<{
    orderBy: { name: "asc" };
    select: { id: true; name: true; nameAr: true; slug: true; image: true; _count: { select: { products: true } } };
  }>>> = [];
  let newArrivals: typeof featured = [];
  let bundles: Awaited<ReturnType<typeof prisma.bundle.findMany<{
    where: { isActive: true };
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }];
    take: 3;
    include: { items: { include: { product: { select: { name: true; nameAr: true; slug: true; price: true; images: true } } } } };
  }>>> = [];

  try {
    [featured, categories, newArrivals, bundles] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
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
        include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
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
    ]);
  } catch (error) {
    // If the database is not initialized/migrated yet, render an empty storefront instead of crashing.
    console.error("Home page data fetch failed:", error);
  }

  const featuredProducts = toProductListItems(featured);
  const newProducts = toProductListItems(newArrivals);
  const bundleDeals = toBundleListItems(bundles);

  return (
    <>
      <Hero featured={featuredProducts} />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle kicker={t("home.categories.kicker")} title={t("home.categories.title")} />
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.id}`}
              className="group overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-sm"
            >
              <ProductImage
                src={category.image}
                alt={localized(locale, category.name, category.nameAr)}
                className="aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-4">
                <p className="font-display text-lg font-medium tracking-tight group-hover:text-primary">
                  {localized(locale, category.name, category.nameAr)}
                </p>
                <p className="kicker text-muted-foreground mt-1.5">
                  {category._count.products}{" "}
                  {category._count.products === 1 ? t("common.item") : t("common.items")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionTitle
            kicker={t("home.featured.kicker")}
            title={t("home.featured.title")}
            description={t("home.featured.description")}
            href="/products?sort=featured"
            linkLabel={t("home.featured.linkLabel")}
          />
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Bundles */}
      {bundleDeals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionTitle
            kicker={t("home.bundles.kicker")}
            title={t("home.bundles.title")}
            description={t("home.bundles.description")}
            href="/bundles"
            linkLabel={t("home.bundles.linkLabel")}
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {bundleDeals.map((bundle) => (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="group relative flex flex-col rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg"
              >
                {bundle.savings > 0 && (
                  <span className="bg-primary text-primary-foreground absolute top-5 end-5 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em]">
                    {t("home.bundles.save", { price: formatPrice(bundle.savings, locale) })}
                  </span>
                )}
                <p className="kicker text-muted-foreground">
                  {t("home.bundles.bundleOf", { count: String(bundle.itemCount) })}
                </p>
                <h3 className="font-display mt-3 text-2xl font-medium tracking-tight group-hover:text-primary">
                  {localized(locale, bundle.name, bundle.nameAr)}
                </h3>
                <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
                  {localized(locale, bundle.description, bundle.descriptionAr)}
                </p>
                <div className="mt-6 flex items-baseline gap-2 border-t border-dashed border-border pt-4">
                  <span className="font-display text-xl font-semibold">
                    {formatPrice(bundle.finalPrice, locale)}
                  </span>
                  {bundle.savings > 0 && (
                    <span className="text-muted-foreground line-through text-sm">
                      {formatPrice(bundle.itemsTotal, locale)}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <SectionTitle
          kicker={t("home.newArrivals.kicker")}
          title={t("home.newArrivals.title")}
          description={t("home.newArrivals.description")}
          href="/products?sort=newest"
          linkLabel={t("home.newArrivals.linkLabel")}
        />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}