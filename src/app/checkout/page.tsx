import type { Metadata } from "next";
import { Suspense } from "react";

import { CheckoutForm } from "@/components/storefront/checkout-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Confirm your shipping details and place your order securely.",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        You&apos;re signed in — your order will be linked to your account.
      </p>
      <div className="mt-8">
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          }
        >
          <CheckoutForm />
        </Suspense>
      </div>
    </div>
  );
}