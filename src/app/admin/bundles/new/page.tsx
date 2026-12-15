import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { BundleForm } from "@/components/admin/bundle-form";
import { Button } from "@/components/ui/button";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.newBundle"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function NewBundlePage() {
  const { t } = await getTranslate();
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, nameAr: true, price: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.newBundle")}
        description={t("admin.newBundleDescription")}
        actions={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/bundles">
              <ArrowLeft /> {t("admin.backToBundles")}
            </Link>
          </Button>
        }
      />
      <BundleForm
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          nameAr: p.nameAr,
          price: Number(p.price),
        }))}
      />
    </div>
  );
}