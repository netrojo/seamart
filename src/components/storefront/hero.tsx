import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { formatPrice } from "@/lib/format";
import type { ProductListItem } from "@/types";

interface HeroProps {
  featured: ProductListItem[];
}

export async function Hero({ featured }: HeroProps) {
  const { t, dir, locale } = await getTranslate();
  const primary = featured[0];
  const secondary = featured[1];

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:py-20">
        {/* Copy */}
        <div className="lg:col-span-7">
          <p className="kicker text-primary">{t("home.hero.kicker")}</p>
          <h1 className="font-display mt-5 text-5xl leading-[1.02] font-medium tracking-tight text-balance sm:text-6xl lg:text-7xl">
            {t("home.hero.titleStart")} <em className="text-primary">{t("home.hero.titleAccent")}</em>
          </h1>
          <p className="text-muted-foreground mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
            {t("home.hero.subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild className="h-11 rounded-full px-7">
              <Link href="/products">
                {t("home.hero.shopCta")} <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-11 rounded-full border-foreground/25 px-7 font-mono text-xs uppercase tracking-[0.18em]"
            >
              <Link href="/bundles">
                {t("home.hero.viewBundles")} <ArrowDownRight />
              </Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2">
            {[
              t("announcement.freeShipping"),
              t("announcement.returns"),
              t("announcement.delivery"),
            ].map((item, index) => (
              <span
                key={item}
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
              >
                {index > 0 && <span className="bg-primary size-1 rounded-full" />}
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Composition */}
        <div className="lg:col-span-5">
          {primary && secondary ? (
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="bg-primary/25 absolute -top-4 -end-4 hidden h-full w-full rotate-3 rounded-2xl sm:block" />
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                <ProductImage
                  src={secondary.images[0]}
                  alt={localized(locale, secondary.name, secondary.nameAr)}
                  className="aspect-[4/5]"
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>
              <Link
                href={`/products/${primary.slug}`}
                className="group absolute -bottom-5 -start-3 flex w-72 items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 sm:-start-8"
              >
                <div className="w-14 shrink-0 overflow-hidden rounded-lg">
                  <ProductImage
                    src={primary.images[0]}
                    alt={localized(locale, primary.name, primary.nameAr)}
                    sizes="56px"
                    className="aspect-square"
                  />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm font-medium">
                    {localized(locale, primary.name, primary.nameAr)}
                  </p>
                  <p className="text-muted-foreground font-mono text-[11px] uppercase tracking-[0.14em]">
                    {t("home.hero.from", { price: formatPrice(primary.price, locale) })}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-primary transition-colors group-hover:text-primary/80">
                    {t("home.hero.shopNow")} {dir === "rtl" ? "←" : "→"}
                  </p>
                </div>
              </Link>
            </div>
          ) : (
            <div className="bg-muted flex aspect-[4/5] items-center justify-center rounded-2xl border border-border">
              <p className="kicker text-muted-foreground">{t("brand.name")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}