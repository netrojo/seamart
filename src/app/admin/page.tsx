import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CircleDollarSign,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";

import { OrderStatusBadge } from "@/components/customer/order-status-badge";
import { StatCard } from "@/components/admin/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [revenue, orderCount, productCount, customerCount, recentOrders, weekOrders, lowStock] =
    await Promise.all([
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true },
        _count: true,
      }),
      prisma.order.count(),
      prisma.product.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          fullName: true,
          createdAt: true,
        },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: sevenDaysAgo }, status: { not: "CANCELLED" } },
        select: { total: true, createdAt: true },
      }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        take: 6,
        select: { id: true, name: true, slug: true, stock: true },
      }),
    ]);

  // Bucket this week's sales by day.
  const days: { label: string; date: Date; total: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(sevenDaysAgo);
    date.setDate(sevenDaysAgo.getDate() + i);
    days.push({
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      date,
      total: 0,
    });
  }
  for (const order of weekOrders) {
    const bucket = days.find((d) => d.date.toDateString() === order.createdAt.toDateString());
    if (bucket) bucket.total += Number(order.total);
  }
  const maxDaily = Math.max(1, ...days.map((d) => d.total));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Store overview and recent activity.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">New product</Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatPrice(Number(revenue._sum.total ?? 0))}
          hint={`${revenue._count} non-cancelled orders`}
          icon={CircleDollarSign}
        />
        <StatCard
          label="Orders"
          value={String(orderCount)}
          hint="All time"
          icon={ShoppingBag}
        />
        <StatCard
          label="Products"
          value={String(productCount)}
          hint="In catalog"
          icon={Package}
        />
        <StatCard
          label="Customers"
          value={String(customerCount)}
          hint="Registered users"
          icon={Users}
        />
      </div>

      {/* Revenue trend */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue — last 7 days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-40 items-end gap-2 sm:gap-4">
            {days.map((day) => (
              <div
                key={day.label}
                className="flex flex-1 flex-col items-center gap-1"
                title={formatPrice(day.total)}
              >
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="bg-primary/80 w-full rounded-t-md transition-all"
                    style={{
                      height: `${(day.total / maxDaily) * 100}%`,
                      minHeight: day.total > 0 ? 6 : 2,
                    }}
                  />
                </div>
                <span className="text-muted-foreground text-xs">{day.label}</span>
              </div>
            ))}
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            Peak: {formatPrice(maxDaily)} in a single day
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent orders */}
        <Card className="overflow-hidden py-0 xl:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Recent orders</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.fullName}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatPrice(Number(order.total))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Low stock */}
        <Card className="overflow-hidden py-0">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-500" />
              Low stock (≤ 5)
            </CardTitle>
          </CardHeader>
          <ul className="divide-y">
            {lowStock.map((product) => (
              <li key={product.id} className="flex items-center justify-between px-6 py-3 text-sm">
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="line-clamp-1 font-medium hover:underline"
                >
                  {product.name}
                </Link>
                <Badge
                  variant={product.stock === 0 ? "destructive" : "warning"}
                >
                  {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                </Badge>
              </li>
            ))}
            {lowStock.length === 0 && (
              <li className="text-muted-foreground px-6 py-6 text-sm">
                All products are well stocked. 🎉
              </li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}