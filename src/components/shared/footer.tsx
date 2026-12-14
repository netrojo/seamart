"use client";

import Link from "next/link";

import { useLocale } from "@/components/i18n/locale-provider";

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-[22px] leading-none font-semibold tracking-tight">
            Seamart<span className="text-primary">.</span>
          </p>
          <p className="text-muted-foreground mt-4 max-w-xs text-sm leading-relaxed">
            {t("footer.blurb")}
          </p>
        </div>

        <div>
          <h3 className="kicker text-muted-foreground">{t("footer.shopHeading")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link className="transition-colors hover:text-primary" href="/products">
                {t("nav.allProducts")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/products?sort=featured">
                {t("nav.featured")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/products?sort=newest">
                {t("nav.newArrivals")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/bundles">
                {t("nav.bundles")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="kicker text-muted-foreground">{t("footer.accountHeading")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link className="transition-colors hover:text-primary" href="/account">
                {t("header.myAccount")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/account/orders">
                {t("header.orderHistory")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/cart">
                {t("header.cart")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="kicker text-muted-foreground">{t("footer.goodToKnow")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link className="transition-colors hover:text-primary" href="/products">
                {t("footer.freeShipping")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/products">
                {t("footer.returns")}
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-primary" href="/products">
                {t("footer.payOnDelivery")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground sm:flex-row sm:px-6">
          <p>{t("footer.rights", { year: String(new Date().getFullYear()) })}</p>
          <p>{t("footer.madeWith")}</p>
        </div>
      </div>
    </footer>
  );
}