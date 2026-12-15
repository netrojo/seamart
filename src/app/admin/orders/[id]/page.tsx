import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Mail, MapPin, User as UserIcon } from "lucide-react";

import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { PageHeader } from "@/components/admin/page-header";
import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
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
import { formatDateTime, formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.orderDetails"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { t, locale } = await getTranslate();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { slug: true } } } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={order.orderNumber}
        description={t("account.placedOn", { date: formatDateTime(order.createdAt) })}
        actions={
          <>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/orders">
                <ArrowLeft /> {t("admin.orders")}
              </Link>
            </Button>
            <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {/* Customer & shipping */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("admin.customerAndShipping")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {order.user ? (
              <div className="flex items-center gap-3">
                <div className="bg-secondary flex size-9 items-center justify-center rounded-full">
                  <UserIcon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{order.user.name}</p>
                  <p className="text-muted-foreground flex items-center gap-1 text-xs">
                    <Mail className="size-3" /> {order.user.email}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="bg-secondary flex size-9 items-center justify-center rounded-full">
                  <CreditCard className="size-4" />
                </div>
                <p className="text-muted-foreground text-xs">
                  {t("admin.accountRemovedGuest")}
                </p>
              </div>
            )}

            <Separator />

            <div className="flex items-start gap-3">
              <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-medium">
                  {order.fullName}
                  {order.phone ? ` · ${order.phone}` : ""}
                </p>
                <p className="text-muted-foreground">{order.email}</p>
                <p className="text-muted-foreground">
                  {order.address}
                  <br />
                  {order.city}
                  {order.state ? `, ${order.state}` : ""}
                  {order.postalCode ? ` ${order.postalCode}` : ""}
                  <br />
                  {order.country}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Items */}
        <Card className="overflow-hidden py-0 lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle className="text-base">{t("account.items", { count: String(order.items.length) })}</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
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
                        <div className="w-12 shrink-0">
                          <ProductImage
                            src={item.image}
                            alt={localized(locale, item.name, item.nameAr)}
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={item.product ? `/products/${item.product.slug}` : "#"}
                            className="line-clamp-1 font-medium hover:underline"
                          >
                            {localized(locale, item.name, item.nameAr)}
                          </Link>
                          {item.product && (
                            <p className="text-muted-foreground text-xs">
                              {t("admin.viewProductPage")}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatPrice(Number(item.price), locale)}</TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell className="text-end font-medium">
                      {formatPrice(Number(item.total), locale)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="border-t p-5">
            <dl className="ms-auto max-w-xs space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("account.subtotal")}</dt>
                <dd>{formatPrice(Number(order.subtotal), locale)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("account.shipping")}</dt>
                <dd>
                  {Number(order.shipping) === 0 ? t("common.free") : formatPrice(Number(order.shipping), locale)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t("account.tax")}</dt>
                <dd>{formatPrice(Number(order.tax), locale)}</dd>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <dt>{t("account.total")}</dt>
                <dd>{formatPrice(Number(order.total), locale)}</dd>
              </div>
              <p className="text-muted-foreground pt-1 text-xs">
                {t("admin.paymentMethod")}
              </p>
            </dl>
          </div>
        </Card>
      </div>
    </div>
  );
}