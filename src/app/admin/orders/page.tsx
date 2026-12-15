import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";

import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/shared/pagination";
import { OrderStatusBadge } from "@/components/customer/order-status-badge";
import { Badge } from "@/components/ui/badge";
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
import type { MessageKey } from "@/lib/i18n/core";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUSES } from "@/lib/validations/order";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.orders"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

const PAGE_SIZE = 15;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const { t, locale } = await getTranslate();
  const sp = await searchParams;
  const status = sp.status ?? "all";
  const requestedPage = Number(sp.page ?? "1");
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where: Prisma.OrderWhereInput =
    status === "all" ? {} : { status: status as (typeof ORDER_STATUSES)[number] };

  const [total, statusCounts, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.groupBy({
      by: ["status"],
      _count: true,
    }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        orderNumber: true,
        fullName: true,
        email: true,
        status: true,
        total: true,
        createdAt: true,
      },
    }),
  ]);

  const countFor = (value: string) =>
    statusCounts.find((row) => row.status === value)?._count ?? 0;

  const tabs = ["all", ...ORDER_STATUSES] as const;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.orders")}
        description={
          total === 1
            ? t("admin.orderCountSingular", { count: String(total) })
            : t("admin.orderCounts", { count: String(total) })
        }
      />

      <nav className="flex flex-wrap gap-2" aria-label={t("admin.filterOrdersByStatus")}>
        {tabs.map((tab) => {
          const count = tab === "all" ? undefined : countFor(tab);
          const active = status === tab;
          return (
            <Link
              key={tab}
              href={`/admin/orders?${new URLSearchParams({ status: tab, page: "1" })}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-primary",
              )}
            >
              {tab === "all" ? t("admin.all") : t(`orderStatus.${tab}` as MessageKey)}
              {count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px] font-bold tabular-nums",
                    active ? "bg-primary-foreground/20" : "bg-muted",
                  )}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.order")}</TableHead>
                <TableHead>{t("admin.customer")}</TableHead>
                <TableHead>{t("account.placed")}</TableHead>
                <TableHead>{t("admin.status")}</TableHead>
                <TableHead className="text-end">{t("admin.total")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-display text-[13px] font-bold text-primary hover:text-primary-dark"
                    >
                      {order.orderNumber}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{order.fullName}</p>
                    <p className="text-muted-foreground text-xs">{order.email}</p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateTime(order.createdAt)}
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
      </div>

      {orders.length === 0 && (
        <p className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">
          {t("admin.noOrdersFound")}
          {status !== "all" ? t("admin.forThisFilter") : ""}.
        </p>
      )}

      <div className="flex items-center justify-center">
        <Pagination page={page} totalPages={totalPages} />
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="secondary">{t("admin.tip")}</Badge>
        {t("admin.ordersTip")}
      </div>
    </div>
  );
}