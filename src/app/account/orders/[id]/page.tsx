import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, MapPin, Package, Receipt } from "lucide-react";

import { OrderStatusBadge } from "@/components/customer/order-status-badge";
import { ProductImage } from "@/components/shared/product-image";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { auth } from "@/auth";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { formatDateTime, formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OrderDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const { t } = await getTranslate();
  const order = await prisma.order.findFirst({
    where: { id },
    select: { orderNumber: true },
  });
  return {
    title: order
      ? t("meta.orderDetailTitle", { number: order.orderNumber })
      : t("meta.ordersTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { t, locale } = await getTranslate();

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      user: { select: { name: true, email: true } },
    },
  });

  if (!order || order.userId !== session.user.id) notFound();

  return (
    <div className="container-x py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <Link href="/account/orders" className="transition-colors hover:text-primary">
          {t("account.orderHistory")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <span className="text-foreground">{order.orderNumber}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">
            <span className="h-px w-6 bg-primary" />
            {t("account.order")}
          </p>
          <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {order.orderNumber}
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm">
            {t("account.placedOn", { date: formatDateTime(order.createdAt, locale) })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-border bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <MapPin className="size-4 text-primary" />
            {t("account.shippingDetails")}
          </h2>
          <Separator className="my-4" />
          <p className="text-[13.5px] font-bold text-ink">{order.fullName}</p>
          <p className="text-muted-foreground mt-0.5 text-[13px]" dir="ltr">
            {order.email}
          </p>
          {order.phone && (
            <p className="text-muted-foreground text-[13px]" dir="ltr">
              {order.phone}
            </p>
          )}
          <p className="text-muted-foreground mt-3 text-[13px] leading-relaxed">
            {order.address}
            <br />
            {order.city}
            {order.state ? `، ${order.state}` : ""}
            {order.postalCode ? ` ${order.postalCode}` : ""}
            <br />
            {order.country}
          </p>
        </section>

        <section className="rounded-xl border border-border bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Receipt className="size-4 text-primary" />
            {t("account.paymentSummary")}
          </h2>
          <Separator className="my-4" />
          <dl className="space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("account.subtotal")}</dt>
              <dd className="font-semibold tabular-nums">
                {formatPrice(Number(order.subtotal), locale)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("account.shipping")}</dt>
              <dd className="font-semibold tabular-nums">
                {Number(order.shipping) === 0
                  ? t("common.free")
                  : formatPrice(Number(order.shipping), locale)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t("account.tax")}</dt>
              <dd className="font-semibold tabular-nums">
                {formatPrice(Number(order.tax), locale)}
              </dd>
            </div>
            <Separator />
            <div className="flex justify-between font-display text-base font-extrabold text-ink">
              <dt>{t("account.total")}</dt>
              <dd className="tabular-nums">{formatPrice(Number(order.total), locale)}</dd>
            </div>
            <p className="text-sage pt-1 text-[11.5px] font-semibold">
              {t("account.payOnDelivery")}
            </p>
          </dl>
        </section>
      </div>

      <section className="mt-5 overflow-hidden rounded-xl border border-border bg-white">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <Package className="size-4 text-primary" />
          <h2 className="font-display text-base font-bold text-ink">
            {t("account.items", { count: String(order.items.length) })}
          </h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("account.product")}</TableHead>
              <TableHead>{t("account.price")}</TableHead>
              <TableHead className="text-center">{t("account.qty")}</TableHead>
              <TableHead className="text-end">{t("account.totalCol")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-14 shrink-0">
                      <ProductImage
                        src={item.image}
                        alt={localized(locale, item.name, item.nameAr)}
                        className="rounded-lg"
                      />
                    </div>
                    <Link
                      href={item.product ? `/products/${item.product.slug}` : "#"}
                      className="font-display line-clamp-1 text-[13.5px] font-bold text-ink hover:text-primary"
                    >
                      {localized(locale, item.name, item.nameAr)}
                    </Link>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatPrice(Number(item.price), locale)}
                </TableCell>
                <TableCell className="text-center tabular-nums">{item.quantity}</TableCell>
                <TableCell className="text-end font-bold tabular-nums">
                  {formatPrice(Number(item.total), locale)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
