import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
  title: "Customers",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  const totalSpend = await prisma.order.groupBy({
    by: ["userId"],
    where: {
      status: { notIn: ["CANCELLED", "PENDING"] },
      userId: { not: null },
    },
    _sum: { total: true },
  });

  const spendMap = new Map(
    totalSpend
      .filter((row) => row.userId)
      .map((row) => [row.userId!, Number(row._sum.total ?? 0)]),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground text-sm">{users.length} users</p>
      </div>

      <Card className="overflow-hidden py-0">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead className="text-right">Lifetime spend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-medium">
                          {user.name}
                          {user.role === "ADMIN" && <Badge variant="secondary">Admin</Badge>}
                        </p>
                        <p className="text-muted-foreground text-xs">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={user._count.orders > 0 ? "default" : "secondary"}>
                      {user._count.orders}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {user.role === "ADMIN"
                      ? "—"
                      : formatPrice(spendMap.get(user.id) ?? 0)}
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground py-12 text-center">
                    No users yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}