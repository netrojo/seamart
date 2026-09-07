import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { VariantManager } from "@/components/admin/variant-manager";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Product options",
  robots: { index: false, follow: false },
};

export default async function AdminVariantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
    price: v.price != null ? Number(v.price) : null,
    stock: v.stock,
    sku: v.sku,
    isActive: v.isActive,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href={`/admin/products/${product.id}/edit`}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ChevronLeft className="size-4" />
        Back to {product.name}
      </Link>

      <Card>
        <CardContent>
          <h2 className="font-semibold">Product options</h2>
          <p className="text-muted-foreground mt-1 mb-4 text-sm">
            Variants like size, color or finish. The base price is{" "}
            {formatPrice(Number(product.price))}.
          </p>
          <VariantManager productId={product.id} initialVariants={variants} />
        </CardContent>
      </Card>
    </div>
  );
}