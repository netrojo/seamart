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
    <div className="container-x py-8 sm:py-10">
      <p className="kicker">
        <span className="h-px w-6 bg-primary" />
        {t("checkout.kicker")}
      </p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t("checkout.title")}
        </h1>
        <p className="text-muted-foreground text-sm">{t("checkout.signedInHint")}</p>
      </div>

      <div className="mt-7">
        <Suspense
          fallback={
            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              <div className="space-y-4 rounded-xl border border-border bg-white p-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
              <Skeleton className="h-72 w-full rounded-xl" />
            </div>
          }
        >
          <CheckoutForm />
        </Suspense>
      </div>
    </div>
  );
}
