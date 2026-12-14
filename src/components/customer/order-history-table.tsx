import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { OrderStatusBadge } from "@/components/customer/order-status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getTranslate } from "@/lib/i18n/get-t";
import { formatDate, formatPrice } from "@/lib/format";
import type { OrderStatusValue } from "@/types";

export interface OrderRow {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  total: number;
  createdAt: string;
}

export async function OrderHistoryTable({ orders }: { orders: OrderRow[] }) {
  const { t, locale } = await getTranslate();

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center">
        <ShoppingBag className="text-muted-foreground size-10" />
        <div>
          <p className="font-display text-xl font-medium">{t("account.noOrders")}</p>
          <p className="text-muted-foreground text-sm">
            {t("account.noOrdersHint")}
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/products">{t("account.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="whitespace-nowrap">{t("account.order")}</TableHead>
          <TableHead className="whitespace-nowrap">{t("account.placed")}</TableHead>
          <TableHead className="whitespace-nowrap">{t("account.status")}</TableHead>
          <TableHead className="text-end whitespace-nowrap">{t("account.totalCol")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <Link
                href={`/account/orders/${order.id}`}
                className="font-display text-base font-medium hover:text-primary"
              >
                {order.orderNumber}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground tabular-nums whitespace-nowrap">
              {formatDate(order.createdAt)}
            </TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell className="text-end font-medium tabular-nums whitespace-nowrap">
              {formatPrice(order.total, locale)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}