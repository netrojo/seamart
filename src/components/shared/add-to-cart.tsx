"use client";

import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { VariantProps } from "class-variance-authority";

import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/store/cart-store";
import type { ProductListItem } from "@/types";

interface AddToCartButtonProps {
  product: Pick<ProductListItem, "id" | "slug" | "name" | "images" | "price" | "stock">;
  quantity?: number;
  className?: string;
  size?: VariantProps<typeof buttonVariants>["size"];
}

export function AddToCartButton({
  product,
  quantity = 1,
  className,
  size,
}: AddToCartButtonProps) {
  const addItem = useCart((s) => s.addItem);

  if (product.stock <= 0) {
    return (
      <Button className={className} size={size} disabled>
        Out of stock
      </Button>
    );
  }

  return (
    <Button
      className={className}
      size={size}
      onClick={() => {
        addItem({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.images[0] ?? null,
          price: product.price,
          stock: product.stock,
          quantity,
        });
        toast.success(`${product.name} added to cart`);
      }}
    >
      <ShoppingCart />
      Add to cart
    </Button>
  );
}