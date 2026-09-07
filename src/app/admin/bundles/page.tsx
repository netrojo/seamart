import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { DeleteBundleButton } from "@/components/admin/delete-bundle-button";
import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Bundles",
  robots: { index: false, follow: false },
};

export default async function AdminBundlesPage() {
  const bundles = await prisma.bundle.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { name: true, slug: true, price: true, images: true } } } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bundles</h1>
          <p className="text-muted-foreground text-sm">{bundles.length} bundles</p>
        </div>
        <Button asChild>
          <Link href="/admin/bundles/new">
            <Plus /> New bundle
          </Link>
        </Button>
      </div>

      <Card className="overflow-hidden py-0">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bundle</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                        <div className="w-12 shrink-0">
                          <ProductImage
                            src={bundle.image ?? bundle.items[0]?.product.images[0] ?? null}
                            alt={bundle.name}
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/bundles/${bundle.id}/edit`}
                            className="line-clamp-1 font-medium hover:underline"
                          >
                            {bundle.name}
                          </Link>
                          <p className="text-muted-foreground text-xs">
                            /{bundle.slug}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {bundle.items.reduce((sum, i) => sum + i.quantity, 0)} items
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatPrice(finalPrice)}
                      {itemsTotal > finalPrice && (
                        <span className="text-muted-foreground ml-1 line-through text-xs">
                          {formatPrice(itemsTotal)}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={bundle.isActive ? "success" : "secondary"}>
                        {bundle.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/bundles/${bundle.slug}`}>View</Link>
                        </Button>
                        <DeleteBundleButton bundleId={bundle.id} bundleName={bundle.name} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {bundles.length === 0 && (
            <p className="text-muted-foreground p-6 text-center text-sm">
              No bundles yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}