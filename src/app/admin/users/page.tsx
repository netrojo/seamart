import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { Search } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { UsersSortSelect } from "@/components/admin/users-sort-select";
import { UsersTable } from "@/components/admin/users-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { auth } from "@/auth";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import type { AdminUserRow } from "@/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.customers"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      asChild
      variant={active ? "default" : "outline"}
      size="sm"
      className={cn("h-8 rounded-full px-3.5 font-mono text-xs uppercase tracking-[0.12em]")}
    >
      <a href={href} aria-current={active ? "page" : undefined}>
        {children}
      </a>
    </Button>
  );
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; status?: string; sort?: string; page?: string }>;
}) {
  const { t } = await getTranslate();
  const session = await auth();
  const sessionUserId = session?.user?.id ?? null;

  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const role = sp.role ?? "all";
  const status = sp.status ?? "all";
  const sort = sp.sort ?? "newest";
  const requestedPage = Number(sp.page ?? "1");
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where: Prisma.UserWhereInput = {
    ...(role !== "all" ? { role: role as "ADMIN" | "CUSTOMER" } : {}),
    ...(status === "active" ? { isActive: true } : {}),
    ...(status === "inactive" ? { isActive: false } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.UserOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { name: "asc" }
        : sort === "orders"
          ? { orders: { _count: "desc" } }
          : { createdAt: "desc" };

  const [total, users, spendRows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        image: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    }),
    prisma.order.groupBy({
      by: ["userId"],
      where: {
        status: { notIn: ["CANCELLED", "PENDING"] },
        userId: { not: null },
      },
      _sum: { total: true },
    }),
  ]);

  const spendMap = new Map(
    spendRows
      .filter((row) => row.userId)
      .map((row) => [row.userId!, Number(row._sum.total ?? 0)]),
  );

  const rows: AdminUserRow[] = users.map(({ _count, ...user }) => ({
    ...user,
    createdAt: user.createdAt.toISOString(),
    orderCount: _count.orders,
    lifetimeSpend: user.role === "ADMIN" ? 0 : (spendMap.get(user.id) ?? 0),
  }));

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const SORT_OPTIONS = [
    { value: "newest", label: t("admin.sortNewest") },
    { value: "oldest", label: t("admin.sortOldest") },
    { value: "name", label: t("admin.sortName") },
    { value: "orders", label: t("admin.sortMostOrders") },
  ] as const;

  const hrefFor = (patch: Record<string, string>) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (role !== "all") params.set("role", role);
    if (status !== "all") params.set("status", status);
    if (sort !== "newest") params.set("sort", sort);
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    return `/admin/users${query ? `?${query}` : ""}`;
  };

  const activeCount = await prisma.user.count({ where: { ...where, isActive: true } });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.customers")}
        description={
          total === 1
            ? t("admin.accountCountSingular", { count: String(total), active: String(activeCount) })
            : t("admin.accountCounts", { count: String(total), active: String(activeCount) })
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip href={hrefFor({ role: "" })} active={role === "all"}>
            {t("admin.allRoles")}
          </FilterChip>
          <FilterChip href={hrefFor({ role: "CUSTOMER" })} active={role === "CUSTOMER"}>
            {t("admin.customers")}
          </FilterChip>
          <FilterChip href={hrefFor({ role: "ADMIN" })} active={role === "ADMIN"}>
            {t("admin.admins")}
          </FilterChip>

          <span className="mx-1 hidden h-5 w-px bg-border sm:block" />

          <FilterChip href={hrefFor({ status: "" })} active={status === "all"}>
            {t("admin.anyStatus")}
          </FilterChip>
          <FilterChip href={hrefFor({ status: "active" })} active={status === "active"}>
            {t("admin.active")}
          </FilterChip>
          <FilterChip href={hrefFor({ status: "inactive" })} active={status === "inactive"}>
            {t("admin.inactive")}
          </FilterChip>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form action="/admin/users" method="get" className="relative">
            <Search className="text-muted-foreground absolute top-1/2 start-3 size-4 -translate-y-1/2" />
            <Input
              name="q"
              defaultValue={q}
              placeholder={t("admin.searchNameEmail")}
              className="h-9 w-64 ps-9 sm:w-80"
            />
          </form>
          <div className="sm:ms-auto">
            <UsersSortSelect value={sort} options={[...SORT_OPTIONS]} />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <UsersTable users={rows} sessionUserId={sessionUserId} />
        </div>
      </div>

      {rows.length === 0 && (
        <p className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">
          {t("admin.noAccountsMatch")}
        </p>
      )}

      <div className="flex items-center justify-center">
        <Pagination page={page} totalPages={totalPages} />
      </div>

      <p className="text-muted-foreground text-xs">
        {t("admin.usersFootnote")}
      </p>
    </div>
  );
}