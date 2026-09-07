"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { VariantProps } from "class-variance-authority";

import { AddToCartButton } from "@/components/shared/add-to-cart";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/store/cart-store";
import { formatPrice } from "@/lib/format";
import type { ProductListItem, ProductVariant } from "@/types";

interface ProductBuyBoxProps {
  product: Pick<ProductListItem, "id" | "slug" | "name" | "images" | "price" | "stock">;
  variants: ProductVariant[];
  size?: VariantProps<typeof buttonVariants>["size"];
}

export function ProductBuyBox({ product, variants, size = "lg" }: ProductBuyBoxProps) {
  const addItem = useCart((s) => s.addItem);
  const [variantId, setVariantId] = useState<string | null>(variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);

  // No variants configured — fall back to the plain add-to-cart button.
  if (variants.length === 0) {
    return <AddToCartButton product={product} size={size} className="w-full sm:max-w-sm" />;
  }

  const selected = variants.find((v) => v.id === variantId) ?? null;
  const price = selected?.price != null ? selected.price : product.price;
  const stock = selected?.stock ?? 0;
  const inStock = stock > 0;

  return (
    <div className="space-y-4">
      {selected && (
        <p className="text-2xl font-bold">{formatPrice(price)}</p>
      )}

      <div>
        <p className="text-muted-foreground mb-2 text-sm font-medium">Options</p>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              disabled={variant.stock <= 0}
              onClick={() => setVariantId(variant.id)}
              className={
                variant.id === variantId
                  ? "bg-primary text-primary-foreground rounded-md border border-transparent px-4 py-2 text-sm font-medium shadow-sm disabled:opacity-40"
                  : "hover:border-primary rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-40"
              }
            >
              {variant.name}
              <span className="ml-2 text-xs opacity-70">
                {variant.price != null
                  ? formatPrice(variant.price)
                  : formatPrice(product.price)}
              </span>
              {variant.stock <= 0 && <span className="ml-2 text-xs">out</span>}
            </button>
          ))}
        </div>
        {inStock && (
          <p className="text-muted-foreground mt-2 text-xs">
            {stock} in stock{selected?.sku ? ` · SKU ${selected.sku}` : ""}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-md border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => q - 1)}
            aria-label="Decrease quantity"
          >
            <Minus />
          </Button>
          <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            disabled={quantity >= stock}
            onClick={() => setQuantity((q) => q + 1)}
            aria-label="Increase quantity"
          >
            <Plus />
          </Button>
        </div>

        <Button
          size={size}
          disabled={!selected || !inStock}
          className="w-full sm:max-w-sm"
          onClick={() => {
            if (!selected) return;
            addItem({
              productId: product.id,
              variantId: selected.id,
              variantName: selected.name,
              slug: product.slug,
              name: product.name,
              image: selected.image ?? product.images[0] ?? null,
              price,
              stock,
              quantity,
            });
            toast.success(`${product.name} · ${selected.name} added to cart`);
          }}
        >
          <ShoppingCart />
          Add to cart
        </Button>
      </div>

      {!selected && (
        <p className="text-destructive text-sm">Please select an option.</p>
      )}
    </div>
  );
}