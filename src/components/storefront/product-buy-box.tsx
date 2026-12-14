"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { VariantProps } from "class-variance-authority";

import { AddToCartButton } from "@/components/shared/add-to-cart";
import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/store/cart-store";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import type { ProductListItem, ProductVariant } from "@/types";

interface ProductBuyBoxProps {
  product: Pick<
    ProductListItem,
    "id" | "slug" | "name" | "nameAr" | "images" | "price" | "stock"
  >;
  variants: ProductVariant[];
  size?: VariantProps<typeof buttonVariants>["size"];
}

export function ProductBuyBox({ product, variants, size = "lg" }: ProductBuyBoxProps) {
  const addItem = useCart((s) => s.addItem);
  const { t, locale } = useLocale();
  const [variantId, setVariantId] = useState<string | null>(variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const productName = localized(locale, product.name, product.nameAr);

  // No variants configured — fall back to the plain add-to-cart button.
  if (variants.length === 0) {
    return (
      <AddToCartButton product={product} size={size} className="w-full rounded-full sm:max-w-sm" />
    );
  }

  const selected = variants.find((v) => v.id === variantId) ?? null;
  const price = selected?.price != null ? selected.price : product.price;
  const stock = selected?.stock ?? 0;
  const inStock = stock > 0;

  return (
    <div className="space-y-5">
      {selected && (
        <p className="font-display text-3xl font-semibold tracking-tight">
          {formatPrice(price, locale)}
        </p>
      )}

      <div>
        <p className="kicker text-muted-foreground mb-3">{t("productDetail.chooseAnOption")}</p>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              disabled={variant.stock <= 0}
              onClick={() => setVariantId(variant.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-40",
                variant.id === variantId
                  ? "bg-primary border-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card hover:border-primary/60",
              )}
            >
              {localized(locale, variant.name, variant.nameAr)}
              <span
                className={cn(
                  "ms-2 font-mono text-[11px]",
                  variant.id === variantId ? "text-primary-foreground/80" : "text-muted-foreground",
                )}
              >
                {variant.price != null
                  ? formatPrice(variant.price, locale)
                  : formatPrice(product.price, locale)}
              </span>
              {variant.stock <= 0 && (
                <span
                  className={cn(
                    "ms-2 font-mono text-[10px] uppercase tracking-wider",
                    variant.id === variantId ? "text-primary-foreground/80" : "text-destructive",
                  )}
                >
                  {t("productDetail.variantOut")}
                </span>
              )}
            </button>
          ))}
        </div>
        {inStock && (
          <p className="text-muted-foreground mt-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            {t("productDetail.inStock", { count: String(stock) })}
            {selected?.sku ? t("productDetail.sku", { sku: selected.sku }) : ""}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-border bg-card">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => q - 1)}
            aria-label={t("productDetail.decreaseQuantity")}
          >
            <Minus />
          </Button>
          <span className="w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
            disabled={quantity >= stock}
            onClick={() => setQuantity((q) => q + 1)}
            aria-label={t("productDetail.increaseQuantity")}
          >
            <Plus />
          </Button>
        </div>

        <Button
          size={size}
          disabled={!selected || !inStock}
          className="w-full flex-1 rounded-full sm:max-w-sm"
          onClick={() => {
            if (!selected) return;
            addItem({
              productId: product.id,
              variantId: selected.id,
              variantName: selected.name,
              variantNameAr: selected.nameAr,
              slug: product.slug,
              name: product.name,
              nameAr: product.nameAr,
              image: selected.image ?? product.images[0] ?? null,
              price,
              stock,
              quantity,
            });
            toast.success(
              t("productDetail.addedToCart", {
                name: productName,
                variant: localized(locale, selected.name, selected.nameAr),
              }),
            );
          }}
        >
          <ShoppingBag />
          {t("productCard.addToCart")}
        </Button>
      </div>

      {!selected && (
        <p className="text-destructive text-sm">{t("productDetail.selectAnOption")}</p>
      )}
    </div>
  );
}