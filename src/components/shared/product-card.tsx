import Link from "next/link";

import { AddToCartButton } from "@/components/shared/add-to-cart";
import { ProductImage } from "@/components/shared/product-image";
import { formatPrice } from "@/lib/format";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { cn } from "@/lib/utils";
import type { ProductListItem } from "@/types";

export async function ProductCard({
  product,
  className,
}: {
  product: ProductListItem;
  className?: string;
}) {
  const { t, locale } = await getTranslate();
  const name = localized(locale, product.name, product.nameAr);
  const categoryName = localized(
    locale,
    product.category?.name ?? "",
    product.category?.nameAr,
  );
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;
  const saving = onSale
    ? Math.round((1 - product.price / product.compareAtPrice!) * 100)
    : 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(14,14,14,0.35)]",
        className,
      )}
    >
      <div className="relative overflow-hidden bg-muted">
        <Link href={`/products/${product.slug}`} aria-label={name} className="block">
          <ProductImage
            src={product.images[0]}
            alt={name}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            {product.stock === 0 && (
              <span className="rounded-md bg-ink px-2 py-1 text-[10px] font-bold text-white">
                {t("productCard.soldOut")}
              </span>
            )}
            {lowStock && (
              <span className="rounded-md bg-gold px-2 py-1 text-[10px] font-bold text-accent-foreground">
                {t("productCard.onlyLeft", { count: String(product.stock) })}
              </span>
            )}
          </div>
          {onSale && product.stock > 0 && (
            <span className="rounded-md bg-primary px-2 py-1 text-[11px] font-extrabold text-primary-foreground shadow-sm">
              -{saving}%
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-[11px] font-medium text-muted-foreground">
          {product.category ? categoryName : t("productCard.uncategorized")}
        </p>

        <Link
          href={`/products/${product.slug}`}
          className="font-display line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-primary"
        >
          {name}
        </Link>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-display text-lg font-extrabold tracking-tight text-ink tabular-nums">
            {formatPrice(product.price, locale)}
          </span>
          {onSale && (
            <span className="text-xs text-muted-foreground line-through tabular-nums">
              {formatPrice(product.compareAtPrice!, locale)}
            </span>
          )}
        </div>

        <p
          className={cn(
            "flex items-center gap-1.5 text-[11px] font-medium",
            product.stock === 0
              ? "text-destructive"
              : lowStock
                ? "text-[#a06400]"
                : "text-sage",
          )}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {product.stock === 0
            ? t("productCard.soldOut")
            : lowStock
              ? t("productCard.lowStock")
              : t("productCard.inStock")}
        </p>

        <AddToCartButton
          product={product}
          className="mt-2 w-full"
          size="sm"
        />
      </div>
    </article>
  );
}
