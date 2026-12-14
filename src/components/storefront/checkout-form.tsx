"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/shared/product-image";
import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCart, cartLineKey } from "@/store/cart-store";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/order";
import { localized } from "@/lib/i18n/localize";
import { calculateShipping, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/format";

export function CheckoutForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const items = useCart((s) => s.items);
  const clearCart = useCart((s) => s.clearCart);
  const { t, locale } = useLocale();
  const [isPending, setPending] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const form = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: "US",
    },
  });

  useEffect(() => {
    if (session?.user) {
      if (!form.getValues("fullName")) form.setValue("fullName", session.user.name ?? "");
      if (!form.getValues("email")) form.setValue("email", session.user.email ?? "");
    }
  }, [session, form]);

  const onSubmit = async (values: CheckoutInput) => {
    if (items.length === 0) {
      toast.error(t("checkout.emptyCart"));
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId ?? null,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      setPending(false);

      if (!res.ok) {
        toast.error(data.error ?? t("checkout.errorPlacing"));
        return;
      }

      clearCart();
      toast.success(t("checkout.orderPlaced", { orderNumber: data.orderNumber }));
      router.push("/account/orders");
    } catch {
      setPending(false);
      toast.error(t("checkout.errorPlacing"));
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card py-24 text-center">
        <ShoppingBag className="text-muted-foreground size-12" />
        <div>
          <p className="font-display text-2xl font-medium">{t("checkout.nothingTitle")}</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {t("checkout.nothingHint")}
          </p>
        </div>
        <Button asChild className="mt-2 rounded-full">
          <Link href="/products">{t("checkout.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <p className="kicker text-muted-foreground">{t("checkout.shippingDetails")}</p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("checkout.fullName")}</FormLabel>
                    <FormControl>
                      <Input placeholder="Jane Doe" {...field} className="rounded-lg" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("checkout.email")}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="jane@example.com" {...field} className="rounded-lg" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("checkout.phoneOptional")}</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 555 000 0000" {...field} className="rounded-lg" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("checkout.streetAddress")}</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Main Street, Apt 4B" {...field} className="rounded-lg" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("checkout.city")}</FormLabel>
                    <FormControl>
                      <Input placeholder="New York" {...field} className="rounded-lg" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("checkout.stateOptional")}</FormLabel>
                    <FormControl>
                      <Input placeholder="NY" {...field} className="rounded-lg" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("checkout.postalOptional")}</FormLabel>
                    <FormControl>
                      <Input placeholder="10001" {...field} className="rounded-lg" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("checkout.country")}</FormLabel>
                    <FormControl>
                      <Input placeholder="US" {...field} className="rounded-lg" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" size="lg" className="w-full rounded-full" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" />}
              {t("checkout.placeOrder", { total: formatPrice(total, locale) })}
            </Button>
          </form>
        </Form>
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="kicker text-muted-foreground">{t("checkout.orderSummary")}</p>

          <ul className="mt-5 space-y-4">
            {items.map((item) => (
              <li key={cartLineKey(item)} className="flex items-center gap-3">
                <div className="relative w-14 shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={localized(locale, item.name, item.nameAr)}
                    className="rounded-lg"
                  />
                  <span className="bg-primary text-primary-foreground absolute -top-2 -end-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] tabular-nums">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="line-clamp-1 text-sm font-medium hover:text-primary"
                  >
                    {localized(locale, item.name, item.nameAr)}
                    {item.variantName ? ` · ${localized(locale, item.variantName, item.variantNameAr)}` : ""}
                  </Link>
                  <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.12em]">
                    {t("checkout.each", { price: formatPrice(item.price, locale) })}
                  </p>
                </div>
                <p className="text-sm font-medium tabular-nums">
                  {formatPrice(item.price * item.quantity, locale)}
                </p>
              </li>
            ))}
          </ul>

          <Separator className="my-4" />

          <dl className="space-y-2 text-sm">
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
            <div className="flex justify-between font-display text-lg font-semibold">
              <dt>{t("cart.total")}</dt>
              <dd className="tabular-nums">{formatPrice(total, locale)}</dd>
            </div>
          </dl>

          {subtotal < FREE_SHIPPING_THRESHOLD && (
            <div className="mt-4">
              <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                {t("cart.addMoreForShipping", {
                  amount: formatPrice(FREE_SHIPPING_THRESHOLD - subtotal, locale),
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}