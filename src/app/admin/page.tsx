import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CircleDollarSign,
  Package,
  PackagePlus,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { OrderStatusBadge } from "@/components/customer/order-status-badge";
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
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.dashboard"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { t, locale } = await getTranslate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startOfWeek = new Date(today);
  startOfWeek.setDate(startOfWeek.getDate() - 6);
  const startOfPrevWeek = new Date(startOfWeek);
  startOfPrevWeek.setDate(startOfWeek.getDate() - 7);

  const [
    revenue,
    orderCount,
    pendingOrders,
    productCount,
    activeProductCount,
    customerCount,
    recentOrders,
    weekOrders,
    lowStock,
    topProducts,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
      _count: true,
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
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
      where: { createdAt: { gte: startOfWeek }, status: { not: "CANCELLED" } },
      select: { total: true, createdAt: true },
    }),
    prisma.product.findMany({
      where: { stock: { lte: 5 } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 6,
    }),
    prisma.orderItem.groupBy({
      by: ["name"],
      where: { order: { status: { not: "CANCELLED" } } },
      _sum: { total: true, quantity: true },
      orderBy: { _sum: { total: "desc" } },
      take: 5,
    }),
  ]);

  const days: { label: string; date: string; total: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    days.push({
      label: date.toLocaleDateString(locale, { weekday: "short" }),
      date: date.toDateString(),
      total: 0,
    });
  }
  for (const order of weekOrders) {
    const bucket = days.find((d) => d.date === order.createdAt.toDateString());
    if (bucket) bucket.total += Number(order.total);
  }
  const weekRevenue = days.reduce((sum, d) => sum + d.total, 0);
  const maxDaily = Math.max(1, ...days.map((d) => d.total));
  const prevWeekRevenue = await prisma.order.aggregate({
    where: { createdAt: { gte: startOfPrevWeek, lt: startOfWeek }, status: { not: "CANCELLED" } },
    _sum: { total: true },
  });
  const prevTotal = Number(prevWeekRevenue._sum.total ?? 0);
  const weekDelta =
    prevTotal > 0 ? ((weekRevenue - prevTotal) / prevTotal) * 100 : weekRevenue > 0 ? 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.dashboard")}
        description={t("admin.dashboardDescription")}
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <PackagePlus /> {t("admin.newProduct")}
            </Link>
          </Button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label={t("admin.totalRevenue")}
          value={formatPrice(Number(revenue._sum.total ?? 0), locale)}
          hint={t("admin.nonCancelledOrders", { count: String(revenue._count) })}
          icon={CircleDollarSign}
        />
        <StatCard
          label={t("admin.orders")}
          value={String(orderCount)}
          hint={t("admin.pendingCount", { count: String(pendingOrders) })}
          icon={ShoppingBag}
        />
        <StatCard
          label={t("admin.products")}
          value={String(productCount)}
          hint={t("admin.liveInStore", { count: String(activeProductCount) })}
          icon={Package}
        />
        <StatCard
          label={t("admin.customers")}
          value={String(customerCount)}
          hint={t("admin.registeredAccounts")}
          icon={Users}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        {/* Revenue trend */}
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">{t("admin.revenueLast7Days")}</CardTitle>
            <Badge variant={weekDelta >= 0 ? "success" : "destructive"} className="gap-1">
              {weekDelta >= 0 ? (
                <TrendingUp className="size-3" />
              ) : (
                <TrendingDown className="size-3" />
              )}
              {t("admin.vsPreviousWeek", {
                delta: `\u2066${weekDelta >= 0 ? "+" : ""}${weekDelta.toFixed(0)}%\u2069`,
              })}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="font-display mb-5 text-3xl font-semibold tracking-tight tabular-nums">
              {formatPrice(weekRevenue, locale)}
            </p>
            <div className="flex h-36 items-end gap-2 sm:gap-4">
              {days.map((day) => (
                <div
                  key={day.label}
                  className="group flex flex-1 flex-col items-center gap-1.5"
                  title={`${day.label}: ${formatPrice(day.total, locale)}`}
                >
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="bg-primary/80 group-hover:bg-primary w-full rounded-t-md transition-all"
                      style={{
                        height: `${(day.total / maxDaily) * 100}%`,
                        minHeight: day.total > 0 ? 6 : 3,
                      }}
                    />
                  </div>
                  <span className="text-muted-foreground text-[11px] font-medium">
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("admin.quickActions")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {[
              { href: "/admin/products/new", label: t("admin.addProduct") },
              { href: "/admin/bundles/new", label: t("admin.createBundle") },
              { href: "/admin/orders", label: t("admin.reviewOrders") },
              { href: "/admin/users", label: t("admin.manageCustomers") },
            ].map((action) => (
              <Button key={action.href} variant="outline" className="justify-between" asChild>
                <Link href={action.href}>
                  {action.label}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        {/* Recent orders */}
        <Card className="overflow-hidden py-0 xl:col-span-2">
          <CardHeader className="border-b">
            <CardTitle className="text-base">{t("admin.recentOrders")}</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("admin.order")}</TableHead>
                  <TableHead>{t("admin.customer")}</TableHead>
                  <TableHead>{t("admin.date")}</TableHead>
                  <TableHead>{t("admin.status")}</TableHead>
                  <TableHead className="text-end">{t("admin.total")}</TableHead>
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
                    <TableCell className="text-muted-foreground">{order.fullName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {formatPrice(Number(order.total), locale)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="border-t p-4">
            <Button variant="ghost" size="sm" className="text-primary" asChild>
              <Link href="/admin/orders">
                {t("admin.viewAllOrders")} <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          {/* Low stock */}
          <Card className="overflow-hidden py-0">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="size-4 text-amber-500" />
                {t("admin.lowStock")}
              </CardTitle>
            </CardHeader>
            <ul className="divide-y">
              {lowStock.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                >
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="line-clamp-1 font-medium hover:underline"
                  >
                    {product.name}
                  </Link>
                  <Badge variant={product.stock === 0 ? "destructive" : "warning"} className="shrink-0">
                    {product.stock === 0 ? t("admin.outOfStock") : t("admin.quantityLeft", { count: String(product.stock) })}
                  </Badge>
                </li>
              ))}
              {lowStock.length === 0 && (
                <li className="text-muted-foreground px-5 py-8 text-sm">
                  {t("admin.wellStocked")}
                </li>
              )}
            </ul>
          </Card>

          {/* Top products */}
          <Card className="overflow-hidden py-0">
            <CardHeader className="border-b">
              <CardTitle className="text-base">{t("admin.topProducts")}</CardTitle>
            </CardHeader>
            <ul className="divide-y">
              {topProducts.map((product, index) => (
                <li key={product.name} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="line-clamp-1 flex-1 font-medium">{product.name}</span>
                  <span className="text-muted-foreground text-xs">
                    ×{product._sum.quantity ?? 0}
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatPrice(Number(product._sum.total ?? 0), locale)}
                  </span>
                </li>
              ))}
              {topProducts.length === 0 && (
                <li className="text-muted-foreground px-5 py-8 text-sm">
                  {t("admin.noSalesYet")}
                </li>
              )}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}