import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, PackagePlus } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";
import { toProductListItem } from "@/lib/serialize";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.editProduct"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { t } = await getTranslate();
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { category: { select: { id: true, name: true, nameAr: true, slug: true } } },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, nameAr: true },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        description={`/products/${product.slug}`}
        actions={
          <>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/products">
                <ArrowLeft /> {t("admin.products")}
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/products/${product.slug}`} target="_blank">
                <ExternalLink /> {t("admin.viewInStore")}
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/admin/products/${product.id}/variants`}>
                <PackagePlus /> {t("admin.manageOptions")}
              </Link>
            </Button>
          </>
        }
      />
      <ProductForm product={toProductListItem(product)} categories={categories} />
    </div>
  );
}