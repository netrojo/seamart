import type { Metadata } from "next";
import { Suspense } from "react";

import { CheckoutForm } from "@/components/storefront/checkout-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getTranslate } from "@/lib/i18n/get-t";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("checkout.title"),
    description: t("meta.checkoutDescription"),
  };
}

export default async function CheckoutPage() {
  const { t } = await getTranslate();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="kicker text-primary">{t("checkout.kicker")}</p>
      <h1 className="font-display mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
        {t("checkout.title")}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        {t("checkout.signedInHint")}
      </p>
      <div className="mt-10">
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
            </div>
          }
        >
          <CheckoutForm />
        </Suspense>
      </div>
    </div>
  );
}