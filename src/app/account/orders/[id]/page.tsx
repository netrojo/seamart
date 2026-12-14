import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { OrderStatusBadge } from "@/components/customer/order-status-badge";
import { ProductImage } from "@/components/shared/product-image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker text-primary">{t("account.order")}</p>
          <h1 className="font-display mt-2 text-4xl font-medium tracking-tight sm:text-5xl">
            {order.orderNumber}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {t("account.placedOn", { date: formatDateTime(order.createdAt) })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="font-display text-lg font-medium">{t("account.shippingDetails")}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="font-medium">{order.fullName}</p>
            <p className="text-muted-foreground">{order.email}</p>
            {order.phone && <p className="text-muted-foreground">{order.phone}</p>}
            <Separator className="my-4" />
            <p className="text-muted-foreground">
              {order.address}
              <br />
              {order.city}
              {order.state ? `, ${order.state}` : ""}
              {order.postalCode ? ` ${order.postalCode}` : ""}
              <br />
              {order.country}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="font-display text-lg font-medium">{t("account.paymentSummary")}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("account.subtotal")}</dt>
                <dd className="tabular-nums">{formatPrice(Number(order.subtotal), locale)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("account.shipping")}</dt>
                <dd className="tabular-nums">{Number(order.shipping) === 0 ? t("common.free") : formatPrice(Number(order.shipping), locale)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("account.tax")}</dt>
                <dd className="tabular-nums">{formatPrice(Number(order.tax), locale)}</dd>
              </div>
              <Separator />
              <div className="flex justify-between font-display text-base font-semibold">
                <dt>{t("account.total")}</dt>
                <dd className="tabular-nums">{formatPrice(Number(order.total), locale)}</dd>
              </div>
              <p className="text-muted-foreground pt-1 font-mono text-[11px] uppercase tracking-[0.12em]">
                {t("account.payOnDelivery")}
              </p>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 rounded-2xl py-0 overflow-hidden">
        <CardHeader>
          <CardTitle className="font-display text-lg font-medium">
            {t("account.items", { count: String(order.items.length) })}
          </CardTitle>
        </CardHeader>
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
                    <div className="min-w-0">
                      <Link
                        href={item.product ? `/products/${item.product.slug}` : "#"}
                        className="font-display line-clamp-1 text-base font-medium hover:text-primary"
                      >
                        {localized(locale, item.name, item.nameAr)}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">{formatPrice(Number(item.price), locale)}</TableCell>
                <TableCell className="text-center tabular-nums">{item.quantity}</TableCell>
                <TableCell className="text-end font-medium tabular-nums">
                  {formatPrice(Number(item.total), locale)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}