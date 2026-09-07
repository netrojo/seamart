"use client";

import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart-store";

interface BundleLine {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  price: number;
  stock: number;
  quantity: number;
}

interface AddBundleToCartProps {
  bundleName: string;
  items: BundleLine[];
  className?: string;
}

export function AddBundleToCart({ bundleName, items, className }: AddBundleToCartProps) {
  const addItem = useCart((s) => s.addItem);

  const outOfStock = items.some((i) => i.stock <= 0);

  if (outOfStock) {
    return (
      <Button className={className} disabled>
        <ShoppingCart />
        One or more items unavailable
      </Button>
    );
  }

  return (
    <Button
      size="lg"
      className={className}
      onClick={() => {
        items.forEach((item) => {
          addItem({
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            image: item.image,
            price: item.price,
            stock: item.stock,
            quantity: item.quantity,
          });
        });
        toast.success(`${bundleName} added to cart (${items.length} items)`);
      }}
    >
      <ShoppingCart />
      Add bundle to cart
    </Button>
  );
}