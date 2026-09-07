import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OrderHistoryTable } from "@/components/customer/order-history-table";
import { Card, CardContent } from "@/components/ui/card";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Order history",
  robots: { index: false, follow: false },
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true, user: { select: { name: true, email: true } } },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Order history</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        {orders.length} order{orders.length === 1 ? "" : "s"} placed.
      </p>

      <Card className="mt-8 py-0 overflow-hidden">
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