import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, Mail, ShoppingBag } from "lucide-react";

import { OrderHistoryTable } from "@/components/customer/order-history-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { auth } from "@/auth";
import { getTranslate } from "@/lib/i18n/get-t";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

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
  const { t, locale } = await getTranslate();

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
    <div className="container-x py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronLeft className="size-3.5 rtl:rotate-180" />
        <span className="text-foreground">{t("account.title")}</span>
      </nav>

      <div className="mt-3">
        <p className="kicker">
          <span className="h-px w-6 bg-primary" />
          {t("account.hello", { name: user?.name?.split(" ")[0] ?? t("account.there") })}
        </p>
        <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t("account.title")}
        </h1>
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-[290px_1fr] md:gap-6">
        {/* Profile card */}
        <section className="h-fit overflow-hidden rounded-xl border border-border bg-white">
          <div className="flex flex-col items-center gap-3 border-b border-border bg-muted/40 px-5 py-7 text-center">
            <Avatar className="size-16 rounded-full ring-2 ring-white">
              <AvatarFallback className="bg-primary font-display text-xl font-bold text-primary-foreground">
                {user?.name?.charAt(0).toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-display text-lg font-bold text-ink">{user?.name}</p>
              <Badge variant="soft" className="mt-1.5">
                {user?.role === "ADMIN" ? t("account.administrator") : t("account.customer")}
              </Badge>
            </div>
            <p className="text-muted-foreground flex items-center gap-1.5 text-[12px]" dir="ltr">
              <Mail className="size-3.5 shrink-0" />
              <span className="break-all">{user?.email}</span>
            </p>
          </div>

          <div className="px-5 py-4">
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("account.memberSince")}</dt>
                <dd className="font-semibold tabular-nums">
                  {user ? formatDate(user.createdAt, locale) : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("account.orders")}</dt>
                <dd className="font-semibold tabular-nums">{user?._count.orders}</dd>
              </div>
            </dl>
            <Separator className="my-4" />
            <Button variant="outline" asChild className="w-full">
              <Link href="/products">
                <ShoppingBag /> {t("account.continueShopping")}
              </Link>
            </Button>
          </div>
        </section>

        {/* Recent orders */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-bold text-ink">{t("account.recentOrders")}</h2>
            <Link
              href="/account/orders"
              className="group inline-flex items-center gap-1.5 text-[12px] font-bold text-primary transition-colors hover:text-primary-dark"
            >
              {t("account.viewAll")}
              <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </div>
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
        </section>
      </div>
    </div>
  );
}
