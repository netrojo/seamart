import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BundleForm } from "@/components/admin/bundle-form";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Edit bundle",
  robots: { index: false, follow: false },
};

export default async function EditBundlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [bundle, products] = await Promise.all([
    prisma.bundle.findUnique({
      where: { id },
      include: { items: { select: { productId: true, quantity: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, price: true },
    }),
  ]);

  if (!bundle) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Edit bundle</h1>
      <Card>
        <CardContent>
          <BundleForm
            bundle={{
              id: bundle.id,
              name: bundle.name,
              description: bundle.description,
              price: bundle.price != null ? Number(bundle.price) : null,
              image: bundle.image,
              isActive: bundle.isActive,
              isFeatured: bundle.isFeatured,
              items: bundle.items,
            }}
            products={products.map((p) => ({ id: p.id, name: p.name, price: Number(p.price) }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}