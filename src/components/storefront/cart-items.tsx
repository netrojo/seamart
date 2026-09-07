"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart, cartLineKey } from "@/store/cart-store";
import { calculateShipping, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/format";

export function CartItems() {
  const items = useCart((s) => s.items);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeLine = useCart((s) => s.removeLine);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border py-24 text-center">
        <ShoppingCart className="text-muted-foreground size-12" />
        <div>
          <p className="font-semibold">Your cart is empty</p>
          <p className="text-muted-foreground text-sm">
            Browse the catalog and add something you love.
          </p>
        </div>
        <Button asChild>
          <Link href="/products">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <Card className="overflow-hidden py-0">
        <ul className="divide-y">
          {items.map((item) => (
            <li key={cartLineKey(item)} className="flex gap-4 p-4">
              <Link href={`/products/${item.slug}`} className="w-24 shrink-0">
                <ProductImage src={item.image} alt={item.name} />
              </Link>

              <div className="flex flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="line-clamp-1 font-medium hover:underline"
                    >
                      {item.name}
                      {item.variantName ? ` · ${item.variantName}` : ""}
                    </Link>
                    <p className="text-muted-foreground text-sm">
                      {formatPrice(item.price)} each
                    </p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-md border">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(cartLineKey(item), item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus />
                    </Button>
                    <span className="w-8 text-center text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={item.quantity >= item.stock}
                      onClick={() => updateQuantity(cartLineKey(item), item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeLine(cartLineKey(item))}
                  >
                    <Trash2 /> Remove
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="sticky top-20">
        <CardContent>
          <h2 className="font-semibold">Order summary</h2>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="font-medium">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
          </dl>

          <Separator className="my-4" />

          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal + shipping)}</span>
          </div>

          {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
            <p className="text-muted-foreground mt-3 text-xs">
              Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free
              shipping.
            </p>
          )}

          <Button asChild size="lg" className="mt-6 w-full">
            <Link href="/checkout">Proceed to checkout</Link>
          </Button>
          <p className="text-muted-foreground mt-3 text-center text-xs">
            You'll confirm your shipping details on the next step.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}