"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { ProductImage } from "@/components/shared/product-image";
import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart, cartLineKey } from "@/store/cart-store";
import { calculateShipping, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/format";

export function CartItems() {
  const items = useCart((s) => s.items);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeLine = useCart((s) => s.removeLine);
  const { t, locale } = useLocale();

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card py-24 text-center">
        <ShoppingBag className="text-muted-foreground size-12" />
        <div>
          <p className="font-display text-2xl font-medium">{t("cart.emptyTitle")}</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {t("cart.emptyHint")}
          </p>
        </div>
        <Button asChild className="mt-2 rounded-full">
          <Link href="/products">{t("cart.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={cartLineKey(item)} className="flex gap-4 p-5">
              <Link href={`/products/${item.slug}`} className="w-24 shrink-0">
                <ProductImage
                  src={item.image}
                  alt={localized(locale, item.name, item.nameAr)}
                  className="rounded-xl"
                />
              </Link>

              <div className="flex flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-display line-clamp-1 text-lg font-medium tracking-tight hover:text-primary"
                    >
                      {localized(locale, item.name, item.nameAr)}
                      {item.variantName ? (
                        <span className="text-muted-foreground font-sans text-base font-normal">
                          {" "}
                          · {localized(locale, item.variantName, item.variantNameAr)}
                        </span>
                      ) : null}
                    </Link>
                    <p className="text-muted-foreground mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em]">
                      {t("cart.each", { price: formatPrice(item.price, locale) })}
                    </p>
                  </div>
                  <p className="font-display text-lg font-semibold">
                    {formatPrice(item.price * item.quantity, locale)}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-border">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(cartLineKey(item), item.quantity - 1)}
                      aria-label={t("cart.decrease")}
                    >
                      <Minus />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      disabled={item.quantity >= item.stock}
                      onClick={() => updateQuantity(cartLineKey(item), item.quantity + 1)}
                      aria-label={t("cart.increase")}
                    >
                      <Plus />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground"
                    onClick={() => removeLine(cartLineKey(item))}
                  >
                    <Trash2 /> {t("cart.remove")}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="kicker text-muted-foreground">{t("cart.orderSummary")}</p>

          {/* Free-shipping progress */}
          <div className="mt-5">
            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            {subtotal >= FREE_SHIPPING_THRESHOLD ? (
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                {t("cart.freeShippingUnlocked")}
              </p>
            ) : (
              <p className="text-muted-foreground mt-2 text-xs">
                {t("cart.addMoreForShipping", {
                  amount: formatPrice(FREE_SHIPPING_THRESHOLD - subtotal, locale),
                })}
              </p>
            )}
          </div>

          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("cart.subtotal")}</dt>
              <dd className="font-medium tabular-nums">{formatPrice(subtotal, locale)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("cart.shipping")}</dt>
              <dd className="font-medium tabular-nums">
                {shipping === 0 ? t("common.free") : formatPrice(shipping, locale)}
              </dd>
            </div>
          </dl>

          <Separator className="my-4" />

          <div className="flex justify-between font-display text-lg font-semibold">
            <span>{t("cart.total")}</span>
            <span className="tabular-nums">{formatPrice(subtotal + shipping, locale)}</span>
          </div>

          <Button asChild size="lg" className="mt-6 w-full rounded-full">
            <Link href="/checkout">{t("cart.proceedToCheckout")}</Link>
          </Button>
          <p className="text-muted-foreground mt-3 text-center font-mono text-[11px] uppercase tracking-[0.14em]">
            {t("cart.confirmDetails")}
          </p>
        </div>
      </div>
    </div>
  );
}