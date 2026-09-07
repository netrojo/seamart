import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, User as UserIcon } from "lucide-react";

import { OrderStatusBadge } from "@/components/customer/order-status-badge";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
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
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft /> Back to orders
            </Link>
          </Button>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="text-muted-foreground text-sm">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Customer / shipping */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Customer &amp; shipping</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {order.user ? (
              <div className="flex items-center gap-3">
                <div className="bg-muted flex size-9 items-center justify-center rounded-full">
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
              <p className="text-muted-foreground text-xs">
                Account no longer exists. Order placed as guest.
              </p>
            )}

            <Separator className="my-4" />

            <div className="space-y-0.5">
              <p className="font-medium">{order.fullName}</p>
              <p className="text-muted-foreground">{order.email}</p>
              {order.phone && <p className="text-muted-foreground">{order.phone}</p>}
            </div>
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

        {/* Items */}
        <Card className="overflow-hidden py-0 lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Items ({order.items.length})</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-12 shrink-0">
                        <ProductImage src={item.image} alt={item.name} />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={item.product ? `/admin/products/${item.productId}/edit` : "#"}
                          className="line-clamp-1 font-medium hover:underline"
                        >
                          {item.name}
                        </Link>
                        {item.product && (
                          <p className="text-muted-foreground text-xs">
                            Link to product
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{formatPrice(Number(item.price))}</TableCell>
                  <TableCell className="text-center">{item.quantity}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatPrice(Number(item.total))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="border-t p-6">
            <dl className="ml-auto max-w-xs space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatPrice(Number(order.subtotal))}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd>{Number(order.shipping) === 0 ? "Free" : formatPrice(Number(order.shipping))}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tax</dt>
                <dd>{formatPrice(Number(order.tax))}</dd>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(Number(order.total))}</dd>
              </div>
              <p className="text-muted-foreground pt-1 text-xs">
                Payment: pay on delivery
              </p>
            </dl>
          </div>
        </Card>
      </div>
    </div>
  );
}