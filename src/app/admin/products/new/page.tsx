import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.newProduct"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const { t } = await getTranslate();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, nameAr: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.newProduct")}
        description={t("admin.newProductDescription")}
        actions={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/products">
              <ArrowLeft /> {t("admin.backToProducts")}
            </Link>
          </Button>
        }
      />
      <ProductForm categories={categories} />
    </div>
  );
}