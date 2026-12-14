import Link from "next/link";

import { AddToCartButton } from "@/components/shared/add-to-cart";
import { ProductImage } from "@/components/shared/product-image";
import { getTranslate } from "@/lib/i18n/get-t";
import { localized } from "@/lib/i18n/localize";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import type { ProductListItem } from "@/types";

export async function ProductCard({ product }: { product: ProductListItem }) {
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

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
      <div className="relative overflow-hidden">
        <Link href={`/products/${product.slug}`} aria-label={name}>
          <ProductImage
            src={product.images[0]}
            alt={name}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 start-3 flex flex-col items-start gap-1.5">
          {product.stock === 0 && (
            <span className="rounded-full bg-foreground px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-background">
              {t("productCard.soldOut")}
            </span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="rounded-full bg-foreground px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-background">
              {t("productCard.lowStock")}
            </span>
          )}
        </div>
        {onSale && product.stock > 0 && (
          <span className="bg-primary text-primary-foreground absolute top-3 end-3 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em]">
            −{saving}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <p className="kicker text-muted-foreground">
          {product.category ? categoryName : t("productCard.uncategorized")}
        </p>

        <Link
          href={`/products/${product.slug}`}
          className="font-display line-clamp-1 text-xl font-medium tracking-tight transition-colors group-hover:text-primary"
        >
          {name}
        </Link>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-display text-lg font-semibold">
            {formatPrice(product.price, locale)}
          </span>
          {onSale && (
            <span className="text-muted-foreground line-through text-sm">
              {formatPrice(product.compareAtPrice!, locale)}
            </span>
          )}
        </div>

        <AddToCartButton
          product={product}
          className={cn(
            "w-full rounded-full transition-all duration-200 lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100",
          )}
        />
      </div>
    </article>
  );
}