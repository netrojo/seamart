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
import { formatDate, formatPrice } from "@/lib/format";
import type { OrderStatusValue } from "@/types";

export interface OrderRow {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  total: number;
  createdAt: string;
}

export function OrderHistoryTable({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border py-16 text-center">
        <ShoppingBag className="text-muted-foreground size-10" />
        <div>
          <p className="font-semibold">No orders yet</p>
          <p className="text-muted-foreground text-sm">
            When you place an order it will show up here.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/products">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Placed</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <Link
                href={`/account/orders/${order.id}`}
                className="font-medium hover:underline"
              >
                {order.orderNumber}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(order.createdAt)}
            </TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell className="text-right font-medium">
              {formatPrice(order.total)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}