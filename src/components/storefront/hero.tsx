import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Headphones,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import type { ProductListItem } from "@/types";

interface HeroProps {
  featured: ProductListItem[];
}

export async function Hero({ featured }: HeroProps) {
  const { t, locale } = await getTranslate();
  const primary = featured[0];
  const secondary = featured[1] ?? featured[0];
  const primaryName = primary
    ? localized(locale, primary.name, primary.nameAr)
    : t("brand.name");
  const primarySaving =
    primary?.compareAtPrice && primary.compareAtPrice > primary.price
      ? Math.round((1 - primary.price / primary.compareAtPrice) * 100)
      : 0;

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="surface-grid absolute inset-0 opacity-50" />
      <div className="absolute -start-24 top-1/3 size-[380px] rounded-full bg-primary/25 blur-[110px]" />
      <div className="absolute -end-20 -top-24 size-[320px] rounded-full bg-gold/10 blur-[100px]" />

      <div className="container-x relative grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-16">
        {/* Copy */}
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3.5 py-1.5 text-[11.5px] font-semibold text-gold">
            <Sparkles className="size-3.5" />
            {t("home.hero.kicker")}
          </span>

          <h1 className="font-display mt-5 text-[42px] font-extrabold leading-[1.08] tracking-tight sm:text-[56px] lg:text-[64px]">
            {t("home.hero.titleStart")}
            <br />
            <span className="relative inline-block text-gold">
              {t("home.hero.titleAccent")}
              <span className="absolute inset-x-0 -bottom-1.5 h-1.5 rounded-full bg-primary" />
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/65 sm:text-base">
            {t("home.hero.subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="gold" className="px-7">
              <Link href="/products">
                {t("home.hero.shopCta")}
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="border border-white/25 bg-white/[0.04] px-7 text-white hover:border-white/50 hover:bg-white/10"
            >
              <Link href="/products?sale=1">{t("home.hero.offersCta")}</Link>
            </Button>
          </div>

          <div className="mt-9 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: Truck, label: t("trust.fastShipping") },
              { icon: ShieldCheck, label: t("trust.securePayment") },
              { icon: Headphones, label: t("trust.support") },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-[12px] font-medium text-white/70">
                <span className="flex size-7 items-center justify-center rounded-md bg-white/[0.07] text-gold">
                  <Icon className="size-3.5" />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Composition */}
        <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none">
          <div className="absolute inset-x-6 top-6 hidden h-full rotate-2 rounded-3xl bg-primary/70 sm:block" />

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#718479] via-[#8a5a48] to-[#b22222] p-2 shadow-2xl">
            <div className="overflow-hidden rounded-xl bg-white">
              {secondary ? (
                <ProductImage
                  src={secondary.images[0]}
                  alt={localized(locale, secondary.name, secondary.nameAr)}
                  className="aspect-[4/5] sm:aspect-[5/6]"
                  priority
                  sizes="(max-width: 1024px) 100vw, 46vw"
                />
              ) : (
                <div className="flex aspect-[4/5] flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#718479] to-[#b22222] text-white sm:aspect-[5/6]">
                  <span className="font-display text-2xl font-extrabold">
                    {t("brand.name")}
                  </span>
                  <span className="text-xs text-white/70">{t("brand.tagline")}</span>
                </div>
              )}
            </div>
          </div>

          {primarySaving > 0 && (
            <span className="absolute -top-3 start-4 z-10 rotate-[-4deg] rounded-lg bg-gold px-3 py-2 text-[13px] font-extrabold text-accent-foreground shadow-lg">
              -{primarySaving}%
            </span>
          )}

          {primary && (
            <Link
              href={`/products/${primary.slug}`}
              className="group absolute -bottom-5 start-3 z-10 flex w-[250px] items-center gap-3 rounded-xl border border-border bg-white p-2.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5 sm:-start-6 sm:w-[270px]"
            >
              <div className="w-14 shrink-0 overflow-hidden rounded-lg">
                <ProductImage
                  src={primary.images[0]}
                  alt={primaryName}
                  sizes="56px"
                  className="aspect-square"
                />
              </div>
              <div className="min-w-0 text-ink">
                <p className="line-clamp-1 text-[13px] font-bold">{primaryName}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {t("home.hero.from", { price: formatPrice(primary.price, locale) })}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-primary">
                  {t("home.hero.shopNow")}
                  <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
                </p>
              </div>
            </Link>
          )}

          <div className="absolute -end-3 top-6 z-10 hidden items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink shadow-lg sm:flex">
            <BadgeCheck className="size-3.5 text-sage" />
            {t("productDetail.qualityHint")}
          </div>
        </div>
      </div>
    </section>
  );
}
