"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Lock,
  MapPin,
  ShoppingBag,
  Truck,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

const SHIPPING_FIELDS: (keyof CheckoutInput)[] = [
  "fullName",
  "email",
  "phone",
  "address",
  "city",
  "state",
  "postalCode",
  "country",
];

export function CheckoutForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const items = useCart((s) => s.items);
  const clearCart = useCart((s) => s.clearCart);
  const { t, locale } = useLocale();
  const [isPending, setPending] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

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
      country: locale === "ar" ? "مصر" : "Egypt",
    },
  });

  useEffect(() => {
    if (session?.user) {
      if (!form.getValues("fullName")) form.setValue("fullName", session.user.name ?? "");
      if (!form.getValues("email")) form.setValue("email", session.user.email ?? "");
    }
  }, [session, form]);

  const placeOrder = async (values: CheckoutInput) => {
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

  const onSubmit = async (values: CheckoutInput) => {
    if (step === 1) {
      setStep(2);
      return;
    }
    await placeOrder(values);
  };

  const goNext = async () => {
    const valid = await form.trigger(SHIPPING_FIELDS);
    if (valid) setStep(2);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-white py-20 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-7 text-muted-foreground" />
        </span>
        <div>
          <p className="font-display text-2xl font-bold text-ink">{t("checkout.nothingTitle")}</p>
          <p className="text-muted-foreground mt-1 text-sm">{t("checkout.nothingHint")}</p>
        </div>
        <Button asChild className="mt-2">
          <Link href="/products">{t("checkout.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  const values = form.getValues();

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <div className="rounded-xl border border-border bg-white p-5 sm:p-7">
        {/* Step indicator */}
        <ol className="flex items-center gap-3">
          {[
            { id: 1, label: t("checkout.stepShipping") },
            { id: 2, label: t("checkout.stepReview") },
          ].map((item, index) => {
            const done = step > item.id;
            const active = step === item.id;
            return (
              <li key={item.id} className={cn("flex items-center gap-2", index === 0 && "flex-1")}>
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : done
                        ? "bg-sage text-white"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-4" /> : item.id}
                </span>
                <span
                  className={cn(
                    "text-[12.5px] font-semibold",
                    active ? "text-ink" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
                {index === 0 && <span className="mx-2 h-px flex-1 bg-border" />}
              </li>
            );
          })}
        </ol>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-5">
            {step === 1 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("checkout.fullName")} *</FormLabel>
                        <FormControl>
                          <Input placeholder={t("checkout.fullNamePlaceholder")} {...field} />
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
                        <FormLabel>{t("checkout.email")} *</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder={t("checkout.emailPlaceholder")}
                            dir="ltr"
                            {...field}
                          />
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
                        <Input
                          placeholder={t("checkout.phonePlaceholder")}
                          dir="ltr"
                          {...field}
                        />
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
                      <FormLabel>{t("checkout.streetAddress")} *</FormLabel>
                      <FormControl>
                        <Input placeholder={t("checkout.addressPlaceholder")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("checkout.city")} *</FormLabel>
                        <FormControl>
                          <Input placeholder={t("checkout.cityPlaceholder")} {...field} />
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
                          <Input placeholder={t("checkout.statePlaceholder")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("checkout.postalOptional")}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t("checkout.postalPlaceholder")}
                            dir="ltr"
                            {...field}
                          />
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
                        <FormLabel>{t("checkout.country")} *</FormLabel>
                        <FormControl>
                          <Input placeholder={t("checkout.countryPlaceholder")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  onClick={goNext}
                >
                  {t("checkout.next")}
                  <ArrowLeft className="size-4" />
                </Button>
              </>
            ) : (
              <>
                <div className="rounded-lg border border-border bg-muted/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div className="text-[13px] leading-relaxed">
                        <p className="font-bold text-ink">{values.fullName}</p>
                        <p className="text-muted-foreground">{values.phone || values.email}</p>
                        <p className="text-muted-foreground">
                          {values.address}
                          {values.city ? `، ${values.city}` : ""}
                          {values.state ? `، ${values.state}` : ""}
                        </p>
                        {values.email && values.phone && (
                          <p className="text-muted-foreground" dir="ltr">
                            {values.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="shrink-0 text-[11.5px] font-bold text-primary hover:text-primary-dark"
                    >
                      {t("checkout.editShipping")}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[12px] font-bold text-foreground/70">
                    {t("checkout.paymentMethod")}
                  </p>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border-2 border-primary bg-primary/[0.03] p-4">
                    <input
                      type="radio"
                      name="payment"
                      checked
                      readOnly
                      className="mt-1 size-4 accent-primary"
                    />
                    <span className="flex-1">
                      <span className="flex items-center gap-2 text-[13.5px] font-bold text-ink">
                        <Truck className="size-4 text-primary" />
                        {t("checkout.cashOnDelivery")}
                      </span>
                      <span className="text-muted-foreground mt-1 block text-[12px]">
                        {t("checkout.cashOnDeliveryHint")}
                      </span>
                    </span>
                  </label>
                </div>

                <p className="text-muted-foreground text-[11.5px] leading-relaxed">
                  {t("checkout.reviewHint")}
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="sm:w-auto"
                    onClick={() => setStep(1)}
                  >
                    <ArrowRight className="size-4" />
                    {t("checkout.back")}
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={isPending}>
                    {isPending && <Loader2 className="animate-spin" />}
                    {t("checkout.placeOrder", { total: formatPrice(total, locale) })}
                  </Button>
                </div>

                <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-[11px]">
                  <Lock className="size-3.5 text-sage" />
                  {t("checkout.secureNote")}
                </p>
              </>
            )}
          </form>
        </Form>
      </div>

      {/* Summary */}
      <div className="lg:sticky lg:top-36">
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="font-display text-lg font-bold text-ink">{t("checkout.orderSummary")}</p>

          <ul className="mt-4 space-y-3.5">
            {items.map((item) => (
              <li key={cartLineKey(item)} className="flex items-center gap-3">
                <div className="relative w-14 shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={localized(locale, item.name, item.nameAr)}
                    sizes="56px"
                    className="rounded-lg"
                  />
                  <span className="absolute -top-1.5 -end-1.5 flex size-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white tabular-nums">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="line-clamp-1 text-[12.5px] font-semibold text-ink hover:text-primary"
                  >
                    {localized(locale, item.name, item.nameAr)}
                    {item.variantName
                      ? ` · ${localized(locale, item.variantName, item.variantNameAr)}`
                      : ""}
                  </Link>
                  <p className="text-muted-foreground mt-0.5 text-[10.5px]">
                    {t("checkout.each", { price: formatPrice(item.price, locale) })}
                  </p>
                </div>
                <p className="text-[12.5px] font-bold text-ink tabular-nums">
                  {formatPrice(item.price * item.quantity, locale)}
                </p>
              </li>
            ))}
          </ul>

          <Separator className="my-4" />

          <dl className="space-y-2 text-[13px]">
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
            <div className="flex justify-between border-t border-border pt-2.5 font-display text-base font-extrabold text-ink">
              <dt>{t("cart.total")}</dt>
              <dd className="tabular-nums">{formatPrice(total, locale)}</dd>
            </div>
          </dl>

          {subtotal < FREE_SHIPPING_THRESHOLD && (
            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-muted-foreground mt-2 text-[11.5px]">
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
