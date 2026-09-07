import type { Metadata } from "next";

import { CartItems } from "@/components/storefront/cart-items";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review the items in your cart and proceed to checkout.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Your cart</h1>
      <div className="mt-8">
        <CartItems />
      </div>
    </div>
  );
}