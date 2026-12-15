"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { VariantProps } from "class-variance-authority";

import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/store/cart-store";
import type { ProductListItem } from "@/types";

interface AddToCartButtonProps {
  product: Pick<
    ProductListItem,
    "id" | "slug" | "name" | "nameAr" | "images" | "price" | "stock"
  >;
  quantity?: number;
  className?: string;
  size?: VariantProps<typeof buttonVariants>["size"];
  variant?: VariantProps<typeof buttonVariants>["variant"];
}

export function AddToCartButton({
  product,
  quantity = 1,
  className,
  size = "sm",
  variant = "default",
}: AddToCartButtonProps) {
  const addItem = useCart((s) => s.addItem);
  const { t, locale } = useLocale();
  const name = localized(locale, product.name, product.nameAr);

  if (product.stock <= 0) {
    return (
      <Button className={className} size={size} variant="outline" disabled>
        {t("productCard.soldOut")}
      </Button>
    );
  }

  return (
    <Button
      className={className}
      size={size}
      variant={variant}
      onClick={() => {
        addItem({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          nameAr: product.nameAr,
          image: product.images[0] ?? null,
          price: product.price,
          stock: product.stock,
          quantity,
        });
        toast.success(t("productCard.addedToCart", { name }));
      }}
    >
      <ShoppingBag />
      {t("productCard.addToCart")}
    </Button>
  );
}
