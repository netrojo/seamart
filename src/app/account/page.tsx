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
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serialize";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account");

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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">My account</h1>

      <div className="mt-8 grid gap-6 md:grid-cols-[280px_1fr]">
        {/* Profile card */}
        <Card className="h-fit">
          <CardContent>
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar className="size-16">
                <AvatarFallback className="text-lg">
                  {user?.name?.charAt(0).toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{user?.name}</p>
                <Badge variant="secondary" className="mt-1">
                  {user?.role === "ADMIN" ? "Administrator" : "Customer"}
                </Badge>
              </div>
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs break-all">
                <Mail className="size-3.5" />
                {user?.email}
              </p>
              <Separator />
              <dl className="w-full space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd>{user ? formatDate(user.createdAt) : "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Orders</dt>
                  <dd>{user?._count.orders}</dd>
                </div>
              </dl>
              <Button variant="outline" asChild className="w-full">
                <Link href="/products">
                  <ShoppingBag /> Continue shopping
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Recent orders</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/account/orders">
                  View all <ChevronRight />
                </Link>
              </Button>
            </div>
            <div className="mt-4">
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