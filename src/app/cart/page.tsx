import type { Metadata } from "next";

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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="kicker text-primary">{t("cart.kicker")}</p>
      <h1 className="font-display mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
        {t("cart.title")}
      </h1>
      <div className="mt-10">
        <CartItems />
      </div>
    </div>
  );
}