import type { Metadata } from "next";

import { BundleForm } from "@/components/admin/bundle-form";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "New bundle",
  robots: { index: false, follow: false },
};

export default async function NewBundlePage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, price: true },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">New bundle</h1>
      <Card>
        <CardContent>
          <BundleForm
            products={products.map((p) => ({ id: p.id, name: p.name, price: Number(p.price) }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}