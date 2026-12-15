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
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-white shadow-sm">
          <ShoppingBag className="text-muted-foreground size-6" />
        </span>
        <div>
          <p className="font-display text-lg font-bold text-ink">{t("account.noOrders")}</p>
          <p className="text-muted-foreground mt-1 text-sm">{t("account.noOrdersHint")}</p>
        </div>
        <Button asChild variant="outline" className="mt-1">
          <Link href="/products">{t("account.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("account.order")}</TableHead>
          <TableHead>{t("account.placed")}</TableHead>
          <TableHead>{t("account.status")}</TableHead>
          <TableHead className="text-end">{t("account.totalCol")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <Link
                href={`/account/orders/${order.id}`}
                className="font-display text-[13.5px] font-bold text-ink transition-colors hover:text-primary"
              >
                {order.orderNumber}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground tabular-nums">
              {formatDate(order.createdAt, locale)}
            </TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell className="text-end font-bold tabular-nums">
              {formatPrice(order.total, locale)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
