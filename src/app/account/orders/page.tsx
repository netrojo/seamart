import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, Receipt } from "lucide-react";

import { OrderHistoryTable } from "@/components/customer/order-history-table";
import { auth } from "@/auth";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("meta.ordersTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account/orders");
  const { t } = await getTranslate();

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true, user: { select: { name: true, email: true } } },
  });

  return (
    <div className="container-x py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <Link href="/account" className="transition-colors hover:text-primary">
          {t("account.title")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <span className="text-foreground">{t("account.orderHistory")}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">
            <span className="h-px w-6 bg-primary" />
            {t("account.yourOrders")}
          </p>
          <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t("account.orderHistory")}
          </h1>
        </div>
        <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
          <Receipt className="size-4" />
          {t("account.ordersPlaced", { count: String(orders.length) })}
        </p>
      </div>

      <div className="mt-7 overflow-hidden rounded-xl border border-border bg-white">
        <div className="min-w-0 p-4 sm:p-5">
          <OrderHistoryTable
            orders={orders.map((o) => ({
              id: o.id,
              orderNumber: o.orderNumber,
              status: o.status,
              total: Number(o.total),
              createdAt: o.createdAt.toISOString(),
            }))}
          />
        </div>
      </div>
    </div>
  );
}
