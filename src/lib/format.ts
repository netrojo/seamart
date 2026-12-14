import type { Locale } from "@/lib/i18n/config";
import { STOREFRONT_CURRENCY } from "@/lib/constants";

const enNumberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const EN_CURRENCY_LABELS: Record<string, string> = {
  EGP: "L.E",
};

const arFormatter = new Intl.NumberFormat("ar-EG-u-nu-latn", {
  style: "currency",
  currency: STOREFRONT_CURRENCY,
  currencyDisplay: "symbol",
});

export function formatPrice(value: number | string, locale: Locale = "en"): string {
  const numeric = typeof value === "string" ? parseFloat(value) : value;
  if (locale === "ar") return arFormatter.format(numeric);
  const label = EN_CURRENCY_LABELS[STOREFRONT_CURRENCY] ?? STOREFRONT_CURRENCY;
  return `${label} ${enNumberFormatter.format(numeric)}`;
}

export const FREE_SHIPPING_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 100,
);
export const SHIPPING_FEE = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE ?? 9.99);

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_FEE;
}

export function formatDate(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateTime(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}