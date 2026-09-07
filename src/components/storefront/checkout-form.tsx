"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { calculateShipping, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/format";

export function CheckoutForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const items = useCart((s) => s.items);
  const clearCart = useCart((s) => s.clearCart);
  const [isPending, setPending] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;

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
      toast.error("Your cart is empty");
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
        toast.error(data.error ?? "Something went wrong while placing your order");
        return;
      }

      clearCart();
      toast.success(`Order ${data.orderNumber} placed successfully`);
      router.push("/account/orders");
    } catch {
      setPending(false);
      toast.error("Something went wrong while placing your order");
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border py-24 text-center">
        <ShoppingCart className="text-muted-foreground size-12" />
        <div>
          <p className="font-semibold">Nothing to check out</p>
          <p className="text-muted-foreground text-sm">
            Add some products to your cart first.
          </p>
        </div>
        <Button asChild>
          <Link href="/products">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
      <Card>
        <CardContent>
          <h2 className="text-lg font-semibold">Shipping details</h2>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full name</FormLabel>
                      <FormControl>
                        <Input placeholder="Jane Doe" {...field} />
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
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="jane@example.com" {...field} />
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
                    <FormLabel>Phone (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="+1 555 000 0000" {...field} />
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
                    <FormLabel>Street address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main Street, Apt 4B" {...field} />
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
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="New York" {...field} />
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
                      <FormLabel>State / Province (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="NY" {...field} />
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
                      <FormLabel>Postal code (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="10001" {...field} />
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
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="US" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isPending}>
                {isPending && <Loader2 className="animate-spin" />}
                Place order · {formatPrice(total)}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="sticky top-20">
        <CardContent>
          <h2 className="font-semibold">Order summary</h2>
          <ul className="mt-4 space-y-4">
            {items.map((item) => (
              <li key={cartLineKey(item)} className="flex items-center gap-3">
                <div className="relative w-14 shrink-0">
                  <ProductImage src={item.image} alt={item.name} />
                  <span className="bg-primary text-primary-foreground absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px]">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="line-clamp-1 text-sm font-medium hover:underline"
                  >
                    {item.name}
                    {item.variantName ? ` · ${item.variantName}` : ""}
                  </Link>
                  <p className="text-muted-foreground text-xs">
                    {formatPrice(item.price)} each
                  </p>
                </div>
                <p className="text-sm font-medium">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <Separator className="my-4" />

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="font-medium">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
            <p className="text-muted-foreground mt-3 text-xs">
              Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free
              shipping.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}