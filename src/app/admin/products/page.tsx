import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus, Search } from "lucide-react";

import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/shared/pagination";
import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.products"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { t, locale } = await getTranslate();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status ?? "all";
  const requestedPage = Number(sp.page ?? "1");
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where: Prisma.ProductWhereInput = {
    ...(status === "active" ? { isActive: true } : {}),
    ...(status === "inactive" ? { isActive: false } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { sku: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { category: { select: { id: true, name: true, nameAr: true } } },
    }),
  ]);

  const activeCount = await prisma.product.count({ where: { isActive: true } });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const STATUS_TABS = [
    { value: "all", label: t("admin.all") },
    { value: "active", label: t("admin.active") },
    { value: "inactive", label: t("admin.inactive") },
  ] as const;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.products")}
        description={t("admin.productCounts", { count: String(total), active: String(activeCount) })}
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus /> {t("admin.newProduct")}
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <form action="/admin/products" method="get" className="relative">
          <Search className="text-muted-foreground absolute top-1/2 start-3 size-4 -translate-y-1/2" />
          <Input
            name="q"
            defaultValue={q}
            placeholder={t("admin.searchByNameSku")}
            className="h-9 w-64 ps-9 sm:w-80"
          />
        </form>

        <div className="ms-auto flex overflow-hidden rounded-lg border border-border bg-white">
          {STATUS_TABS.map((tab) => (
            <Link
              key={tab.value}
              href={`/admin/products?${new URLSearchParams(
                Object.entries({
                  q,
                  status: tab.value,
                }).filter(([, v]) => v),
              )}`}
              className={cn(
                "px-3.5 py-2 text-[12px] font-semibold transition-colors",
                status === tab.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.product")}</TableHead>
                <TableHead>{t("admin.category")}</TableHead>
                <TableHead>{t("admin.price")}</TableHead>
                <TableHead>{t("admin.stock")}</TableHead>
                <TableHead>{t("admin.status")}</TableHead>
                <TableHead className="w-40 text-end">{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-11 shrink-0 overflow-hidden rounded-md">
                        <ProductImage src={product.images[0]} alt={product.name} />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="line-clamp-1 font-medium hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="text-muted-foreground text-xs">
                          {product.sku ?? "—"}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {product.category
                        ? localized(locale, product.category.name, product.category.nameAr)
                        : t("admin.uncategorized")}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatPrice(Number(product.price), locale)}
                  </TableCell>
                  <TableCell>
                    {product.stock === 0 ? (
                      <Badge variant="destructive">{t("admin.out")}</Badge>
                    ) : product.stock <= 5 ? (
                      <Badge variant="warning">{t("admin.quantityLeft", { count: String(product.stock) })}</Badge>
                    ) : (
                      <span className="text-muted-foreground">{product.stock}</span>
                    )}
                  </TableCell>
                  <TableCell className="space-x-1">
                    {product.isFeatured && <Badge>{t("admin.featured")}</Badge>}
                    {!product.isActive && <Badge variant="secondary">{t("admin.inactive")}</Badge>}
                  </TableCell>
                  <TableCell className="text-end">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/products/${product.id}/edit`}>{t("common.edit")}</Link>
                      </Button>
                      <DeleteProductButton
                        productId={product.id}
                        productName={product.name}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {products.length === 0 && (
        <p className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">
          {t("admin.noProductsFound")}
        </p>
      )}

      <div className="flex items-center justify-center">
        <Pagination page={page} totalPages={totalPages} />
      </div>
    </div>
  );
}