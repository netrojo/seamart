import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";

import { DeleteBundleButton } from "@/components/admin/delete-bundle-button";
import { PageHeader } from "@/components/admin/page-header";
import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.bundles"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function AdminBundlesPage() {
  const { t, locale } = await getTranslate();
  const bundles = await prisma.bundle.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { name: true, slug: true, price: true, images: true } } } },
    },
  });

  const activeCount = bundles.filter((b) => b.isActive).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.bundles")}
        description={t("admin.bundleCounts", { count: String(bundles.length), active: String(activeCount) })}
        actions={
          <Button asChild>
            <Link href="/admin/bundles/new">
              <Plus /> {t("admin.newBundle")}
            </Link>
          </Button>
        }
      />

      <div className="rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.bundle")}</TableHead>
                <TableHead>{t("admin.items")}</TableHead>
                <TableHead>{t("admin.price")}</TableHead>
                <TableHead>{t("admin.status")}</TableHead>
                <TableHead className="text-end">{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bundles.map((bundle) => {
                const itemsTotal = bundle.items.reduce(
                  (sum, i) => sum + Number(i.product.price) * i.quantity,
                  0,
                );
                const finalPrice = bundle.price != null ? Number(bundle.price) : itemsTotal;
                return (
                  <TableRow key={bundle.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-11 shrink-0 overflow-hidden rounded-md">
                          <ProductImage
                            src={bundle.image ?? bundle.items[0]?.product.images[0] ?? null}
                            alt={localized(locale, bundle.name, bundle.nameAr)}
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/bundles/${bundle.id}/edit`}
                            className="line-clamp-1 font-medium hover:underline"
                          >
                            {localized(locale, bundle.name, bundle.nameAr)}
                          </Link>
                          <p className="text-muted-foreground text-xs">/{bundle.slug}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {t("admin.itemCount", { count: String(bundle.items.reduce((sum, i) => sum + i.quantity, 0)) })}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatPrice(finalPrice, locale)}
                      {itemsTotal > finalPrice && (
                        <span className="text-muted-foreground ms-1.5 inline-block line-through text-xs">
                          {formatPrice(itemsTotal, locale)}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={bundle.isActive ? "success" : "secondary"}>
                        {bundle.isActive ? t("admin.active") : t("admin.hidden")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/bundles/${bundle.slug}`}>
                            <ExternalLink /> {t("admin.view")}
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/admin/bundles/${bundle.id}/edit`}>{t("common.edit")}</Link>
                        </Button>
                        <DeleteBundleButton bundleId={bundle.id} bundleName={localized(locale, bundle.name, bundle.nameAr)} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {bundles.length === 0 && (
        <p className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">
          {t("admin.noBundlesYet")}
        </p>
      )}
    </div>
  );
}