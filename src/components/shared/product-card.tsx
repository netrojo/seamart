import Link from "next/link";

import { AddToCartButton } from "@/components/shared/add-to-cart";
import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { ProductListItem } from "@/types";

export function ProductCard({ product }: { product: ProductListItem }) {
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;

  return (
    <Card className="overflow-hidden py-0">
      <div className="relative">
        <Link href={`/products/${product.slug}`} aria-label={product.name}>
          <ProductImage src={product.images[0]} alt={product.name} />
        </Link>
        {product.stock === 0 && (
          <Badge variant="secondary" className="absolute top-3 left-3">
            Sold out
          </Badge>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <Badge variant="warning" className="absolute top-3 left-3">
            Only {product.stock} left
          </Badge>
        )}
        {onSale && product.stock > 0 && (
          <Badge variant="success" className="absolute top-3 right-3">
            Save {formatPrice(product.compareAtPrice! - product.price)}
          </Badge>
        )}
      </div>

      <CardContent className="flex flex-col gap-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs">
              {product.category?.name ?? "Uncategorized"}
            </p>
            <Link
              href={`/products/${product.slug}`}
              className="line-clamp-1 font-medium hover:underline"
            >
              {product.name}
            </Link>
          </div>
          <div className="text-right">
            <p className="font-semibold">{formatPrice(product.price)}</p>
            {onSale && (
              <p className="text-muted-foreground text-xs line-through">
                {formatPrice(product.compareAtPrice!)}
              </p>
            )}
          </div>
        </div>

        <AddToCartButton product={product} className="w-full" />
      </CardContent>
    </Card>
  );
}