"use client";

import Link from "next/link";
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";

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
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-white py-20 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-7 text-muted-foreground" />
        </span>
        <div>
          <p className="font-display text-2xl font-bold text-ink">{t("cart.emptyTitle")}</p>
          <p className="text-muted-foreground mt-1 text-sm">{t("cart.emptyHint")}</p>
        </div>
        <Button asChild className="mt-2">
          <Link href="/products">{t("cart.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={cartLineKey(item)} className="flex gap-3.5 p-4 sm:gap-5 sm:p-5">
              <Link href={`/products/${item.slug}`} className="w-[84px] shrink-0 sm:w-24">
                <ProductImage
                  src={item.image}
                  alt={localized(locale, item.name, item.nameAr)}
                  sizes="96px"
                  className="rounded-lg"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-display line-clamp-2 text-[14.5px] font-bold leading-snug text-ink hover:text-primary"
                    >
                      {localized(locale, item.name, item.nameAr)}
                    </Link>
                    {item.variantName && (
                      <p className="text-muted-foreground mt-0.5 text-[11.5px]">
                        {localized(locale, item.variantName, item.variantNameAr)}
                      </p>
                    )}
                    <p className="text-muted-foreground mt-1 text-[11.5px]">
                      {t("cart.each", { price: formatPrice(item.price, locale) })}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="font-display text-base font-extrabold text-ink tabular-nums">
                      {formatPrice(item.price * item.quantity, locale)}
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2">
                  <div className="flex items-center rounded-full border border-border">
                    <button
                      type="button"
                      className="flex size-8 items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-primary disabled:opacity-30"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(cartLineKey(item), item.quantity - 1)}
                      aria-label={t("cart.decrease")}
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="flex size-8 items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-primary disabled:opacity-30"
                      disabled={item.quantity >= item.stock}
                      onClick={() => updateQuantity(cartLineKey(item), item.quantity + 1)}
                      aria-label={t("cart.increase")}
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => removeLine(cartLineKey(item))}
                  >
                    <Trash2 className="size-3.5" />
                    {t("cart.remove")}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:sticky lg:top-36">
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="font-display text-lg font-bold text-ink">{t("cart.orderSummary")}</p>

          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            {subtotal >= FREE_SHIPPING_THRESHOLD ? (
              <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-sage">
                <Truck className="size-3.5" />
                {t("cart.freeShippingUnlocked")}
              </p>
            ) : (
              <p className="text-muted-foreground mt-2 text-[11.5px]">
                {t("cart.addMoreForShipping", {
                  amount: formatPrice(FREE_SHIPPING_THRESHOLD - subtotal, locale),
                })}
              </p>
            )}
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("cart.subtotal")}</dt>
              <dd className="font-semibold tabular-nums">{formatPrice(subtotal, locale)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("cart.shipping")}</dt>
              <dd className="font-semibold tabular-nums">
                {shipping === 0 ? t("common.free") : formatPrice(shipping, locale)}
              </dd>
            </div>
          </dl>

          <Separator className="my-4" />

          <div className="flex justify-between font-display text-lg font-extrabold text-ink">
            <span>{t("cart.total")}</span>
            <span className="tabular-nums">{formatPrice(subtotal + shipping, locale)}</span>
          </div>

          <Button asChild size="lg" className="mt-5 w-full">
            <Link href="/checkout">{t("cart.proceedToCheckout")}</Link>
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full">
            <Link href="/products">{t("cart.startShopping")}</Link>
          </Button>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-sage" />
            {t("checkout.secureNote")}
          </div>
        </div>
      </div>
    </div>
  );
}
