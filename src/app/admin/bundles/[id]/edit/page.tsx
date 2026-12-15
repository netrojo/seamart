import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { BundleForm } from "@/components/admin/bundle-form";
import { Button } from "@/components/ui/button";
import { getTranslate } from "@/lib/i18n/get-t";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.editBundle"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function EditBundlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { t } = await getTranslate();
  const { id } = await params;

  const [bundle, products] = await Promise.all([
    prisma.bundle.findUnique({
      where: { id },
      include: { items: { select: { productId: true, quantity: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, nameAr: true, price: true },
    }),
  ]);

  if (!bundle) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={bundle.name}
        description={`/bundles/${bundle.slug}`}
        actions={
          <>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/bundles">
                <ArrowLeft /> {t("admin.bundles")}
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/bundles/${bundle.slug}`} target="_blank">
                <ExternalLink /> {t("admin.viewInStore")}
              </Link>
            </Button>
          </>
        }
      />
      <BundleForm
        bundle={{
          id: bundle.id,
          name: bundle.name,
          nameAr: bundle.nameAr,
          description: bundle.description,
          descriptionAr: bundle.descriptionAr,
          price: bundle.price != null ? Number(bundle.price) : null,
          image: bundle.image,
          isActive: bundle.isActive,
          isFeatured: bundle.isFeatured,
          items: bundle.items,
        }}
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