import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OrderHistoryTable } from "@/components/customer/order-history-table";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="kicker text-primary">{t("account.yourOrders")}</p>
      <h1 className="font-display mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
        {t("account.orderHistory")}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        {t("account.ordersPlaced", { count: String(orders.length) })}
      </p>

      <Card className="mt-10 rounded-2xl py-0 overflow-hidden">
        <CardContent className="p-0">
          <OrderHistoryTable
            orders={orders.map((o) => ({
              id: o.id,
              orderNumber: o.orderNumber,
              status: o.status,
              total: Number(o.total),
              createdAt: o.createdAt.toISOString(),
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}