"use client";

import { useState } from "react";
import { Check, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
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

  if (variants.length === 0) {
    return (
      <AddToCartButton product={product} size={size} className="w-full sm:max-w-sm" />
    );
  }

  const selected = variants.find((v) => v.id === variantId) ?? null;
  const price = selected?.price != null ? selected.price : product.price;
  const stock = selected?.stock ?? 0;
  const inStock = stock > 0;

  return (
    <div className="space-y-5">
      {selected && (
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums">
            {formatPrice(price, locale)}
          </span>
          {selected.sku && (
            <span className="text-[11px] text-muted-foreground">
              {t("productDetail.sku", { sku: selected.sku })}
            </span>
          )}
        </div>
      )}

      <div>
        <p className="mb-2.5 text-[12px] font-bold text-foreground/70">
          {t("productDetail.chooseAnOption")}
        </p>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => {
            const active = variant.id === variantId;
            const soldOut = variant.stock <= 0;
            return (
              <button
                key={variant.id}
                type="button"
                disabled={soldOut}
                onClick={() => {
                  setVariantId(variant.id);
                  setQuantity(1);
                }}
                className={cn(
                  "flex min-w-[92px] items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 text-[13px] font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-white text-ink hover:border-primary/60",
                )}
              >
                {localized(locale, variant.name, variant.nameAr)}
                {active && <Check className="size-3.5" />}
                {variant.price != null && (
                  <span
                    className={cn(
                      "text-[11px] font-medium tabular-nums",
                      active ? "text-white/75" : "text-muted-foreground",
                    )}
                  >
                    {formatPrice(variant.price, locale)}
                  </span>
                )}
                {soldOut && (
                  <span
                    className={cn(
                      "text-[10px] font-bold",
                      active ? "text-white/75" : "text-destructive",
                    )}
                  >
                    {t("productDetail.variantOut")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {inStock && (
          <p className="mt-2.5 text-[11.5px] font-medium text-sage">
            {t("productDetail.inStock", { count: String(stock) })}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex h-12 items-center rounded-lg border border-border bg-white">
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-s-lg text-foreground/70 transition-colors hover:text-primary disabled:opacity-30"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => q - 1)}
            aria-label={t("productDetail.decreaseQuantity")}
          >
            <Minus className="size-4" />
          </button>
          <span className="w-9 text-center text-sm font-bold tabular-nums">{quantity}</span>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-e-lg text-foreground/70 transition-colors hover:text-primary disabled:opacity-30"
            disabled={quantity >= stock}
            onClick={() => setQuantity((q) => q + 1)}
            aria-label={t("productDetail.increaseQuantity")}
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          size={size}
          disabled={!selected || !inStock}
          className="min-w-0 flex-1 sm:max-w-sm"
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

      <a
        href={`https://wa.me/201080683081?text=${encodeURIComponent(
          `${t("productDetail.askWhatsapp")} — ${productName}`,
        )}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-sage transition-colors hover:text-[#25a35a]"
      >
        <MessageCircle className="size-4" />
        {t("productDetail.askWhatsapp")}
      </a>
    </div>
  );
}
