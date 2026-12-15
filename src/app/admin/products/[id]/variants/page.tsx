import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Boxes } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { VariantManager } from "@/components/admin/variant-manager";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.productOptions"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function AdminVariantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { t, locale } = await getTranslate();
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      variants: { orderBy: { name: "asc" } },
    },
  });

  if (!product) notFound();

  const variants = product.variants.map((v) => ({
    id: v.id,
    name: v.name,
    nameAr: v.nameAr,
    price: v.price != null ? Number(v.price) : null,
    stock: v.stock,
    sku: v.sku,
    isActive: v.isActive,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.productOptions")}
        description={
          <>
            {t("admin.variantsIntro")} <strong>{product.name}</strong>
            {t("admin.variantsBasePrice", { price: formatPrice(Number(product.price), locale) })}
          </>
        }
        actions={
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/admin/products/${product.id}/edit`}>
              <ArrowLeft /> {t("admin.backToProduct")}
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
              <Boxes className="size-5" />
            </div>
            <p className="text-sm text-muted-foreground">
              {t("admin.variantsHelp")}
            </p>
          </div>
          <VariantManager productId={product.id} initialVariants={variants} />
        </CardContent>
      </Card>
    </div>
  );
}