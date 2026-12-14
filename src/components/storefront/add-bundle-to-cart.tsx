"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart-store";

interface BundleLine {
  productId: string;
  slug: string;
  name: string;
  nameAr?: string | null;
  image: string | null;
  price: number;
  stock: number;
  quantity: number;
}

interface AddBundleToCartProps {
  bundleName: string;
  bundleNameAr?: string | null;
  items: BundleLine[];
  className?: string;
}

export function AddBundleToCart({
  bundleName,
  bundleNameAr,
  items,
  className,
}: AddBundleToCartProps) {
  const addItem = useCart((s) => s.addItem);
  const { t, locale } = useLocale();

  const outOfStock = items.some((i) => i.stock <= 0);

  if (outOfStock) {
    return (
      <Button className={className} variant="outline" disabled>
        <ShoppingBag />
        {t("bundles.someItemsUnavailable")}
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
            nameAr: item.nameAr,
            image: item.image,
            price: item.price,
            stock: item.stock,
            quantity: item.quantity,
          });
        });
        toast.success(
          t("bundles.addedToast", {
            name: localized(locale, bundleName, bundleNameAr),
            count: String(items.length),
          }),
        );
      }}
    >
      <ShoppingBag />
      {t("bundles.addThisBundle")}
    </Button>
  );
}