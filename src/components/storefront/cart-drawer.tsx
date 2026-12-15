"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { calculateShipping, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/format";
import { localized } from "@/lib/i18n/localize";
import { cartLineKey, useCart } from "@/store/cart-store";

export function CartDrawer() {
  const isOpen = useCart((s) => s.isOpen);
  const closeCart = useCart((s) => s.closeCart);
  const items = useCart((s) => s.items);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeLine = useCart((s) => s.removeLine);
  const { t, locale } = useLocale();

  const count = items.reduce((n, item) => n + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="left" className="w-full gap-0 border-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-5">
          <SheetTitle className="font-display flex items-center gap-2 text-xl font-bold text-ink">
            <ShoppingBag className="size-5 text-primary" />
            {t("cartDrawer.title")}
          </SheetTitle>
          <p className="text-muted-foreground text-xs">
            {count === 0
              ? t("cartDrawer.empty")
              : count === 1
                ? t("cartDrawer.subtitleOne")
                : t("cartDrawer.subtitle", { count: String(count) })}
          </p>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-muted">
              <ShoppingBag className="size-7 text-muted-foreground" />
            </span>
            <div>
              <p className="font-display text-lg font-bold">{t("cartDrawer.empty")}</p>
              <p className="text-muted-foreground mt-1 text-sm">{t("cartDrawer.emptyHint")}</p>
            </div>
            <Button asChild className="mt-1" onClick={closeCart}>
              <Link href="/products">{t("cartDrawer.startShopping")}</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-muted/40 px-5 py-3">
              <p className="text-xs font-medium text-foreground/75">
                {remaining > 0
                  ? t("cartDrawer.addMore", { amount: formatPrice(remaining, locale) })
                  : t("cartDrawer.freeShipping")}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-border overflow-y-auto px-5">
              {items.map((item) => (
                <li key={cartLineKey(item)} className="flex gap-3 py-4">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="w-20 shrink-0"
                  >
                    <ProductImage
                      src={item.image}
                      alt={localized(locale, item.name, item.nameAr)}
                      sizes="80px"
                      className="rounded-lg"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-semibold leading-snug text-ink hover:text-primary"
                        >
                          {localized(locale, item.name, item.nameAr)}
                        </Link>
                        {item.variantName && (
                          <p className="text-muted-foreground mt-0.5 text-[11px]">
                            {localized(locale, item.variantName, item.variantNameAr)}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLine(cartLineKey(item))}
                        className="text-muted-foreground shrink-0 rounded-md p-1 transition-colors hover:bg-destructive/10 hover:text-destructive"
                        aria-label={t("cartDrawer.remove")}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-border">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(cartLineKey(item), item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="flex size-7 items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-primary disabled:opacity-30"
                          aria-label={t("cart.decrease")}
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(cartLineKey(item), item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          className="flex size-7 items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-primary disabled:opacity-30"
                          aria-label={t("cart.increase")}
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-ink tabular-nums">
                        {formatPrice(item.price * item.quantity, locale)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <SheetFooter className="border-t border-border bg-white px-5 py-5">
              <dl className="mb-2 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t("cart.subtotal")}</dt>
                  <dd className="font-semibold tabular-nums">
                    {formatPrice(subtotal, locale)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t("cart.shipping")}</dt>
                  <dd className="font-semibold tabular-nums">
                    {shipping === 0 ? t("common.free") : formatPrice(shipping, locale)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-display text-base font-bold">
                  <dt>{t("cart.total")}</dt>
                  <dd className="tabular-nums">
                    {formatPrice(subtotal + shipping, locale)}
                  </dd>
                </div>
              </dl>

              <Button asChild size="lg" className="w-full" onClick={closeCart}>
                <Link href="/checkout">{t("cartDrawer.checkout")}</Link>
              </Button>
              <Button asChild variant="outline" className="w-full" onClick={closeCart}>
                <Link href="/cart">{t("cartDrawer.viewCart")}</Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
