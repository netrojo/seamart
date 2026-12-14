import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Mail, ShoppingBag } from "lucide-react";

import { OrderHistoryTable } from "@/components/customer/order-history-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { auth } from "@/auth";
import { getTranslate } from "@/lib/i18n/get-t";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serialize";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("meta.accountTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account");
  const { t } = await getTranslate();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { items: true, user: { select: { name: true, email: true } } },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 overflow-x-hidden w-full">
      <p className="kicker text-primary">
        {t("account.hello", { name: user?.name?.split(" ")[0] ?? t("account.there") })}
      </p>
      <h1 className="font-display mt-3 text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl">
        {t("account.title")}
      </h1>

      <div className="mt-6 grid min-w-0 gap-4 sm:mt-8 sm:gap-6 md:grid-cols-[280px_1fr]">
        {/* Profile card */}
        <Card className="h-fit rounded-2xl">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar className="size-16 rounded-full">
                <AvatarFallback className="bg-primary font-display text-lg font-medium text-primary-foreground">
                  {user?.name?.charAt(0).toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-display text-lg font-medium sm:text-xl">{user?.name}</p>
                <Badge variant="secondary" className="mt-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.12em]">
                  {user?.role === "ADMIN" ? t("account.administrator") : t("account.customer")}
                </Badge>
              </div>
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs break-all">
                <Mail className="size-3.5 shrink-0" />
                <span className="min-w-0 break-all">{user?.email}</span>
              </p>
              <Separator />
              <dl className="w-full space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t("account.memberSince")}</dt>
                  <dd className="font-medium tabular-nums">{user ? formatDate(user.createdAt) : "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t("account.orders")}</dt>
                  <dd className="font-medium tabular-nums">{user?._count.orders}</dd>
                </div>
              </dl>
              <Button variant="outline" asChild className="w-full rounded-full">
                <Link href="/products">
                  <ShoppingBag /> {t("account.continueShopping")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card className="min-w-0 w-full overflow-hidden rounded-2xl">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-lg font-medium tracking-tight sm:text-xl">{t("account.recentOrders")}</h2>
              <Button variant="ghost" size="sm" asChild className="self-start font-mono text-xs uppercase tracking-[0.14em] sm:self-auto">
                <Link href="/account/orders">
                  {t("account.viewAll")} <ChevronRight />
                </Link>
              </Button>
            </div>
            <div className="mt-4 -mx-4 w-[calc(100%+2rem)] max-w-[calc(100%+2rem)] overflow-x-auto px-4 sm:mx-0 sm:w-full sm:max-w-full sm:px-0" data-orders-scroll>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}