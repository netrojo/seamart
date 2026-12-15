import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { CartItems } from "@/components/storefront/cart-items";
import { getTranslate } from "@/lib/i18n/get-t";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("cart.title"),
    description: t("meta.cartDescription"),
  };
}

export default async function CartPage() {
  const { t } = await getTranslate();
  return (
    <div className="container-x py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <span className="text-foreground">{t("cart.title")}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t("cart.title")}
        </h1>
        <p className="text-muted-foreground text-sm">{t("cart.kicker")}</p>
      </div>

      <div className="mt-7">
        <CartItems />
      </div>
    </div>
  );
}
