import type { Locale } from "@/lib/i18n/config";
import { STOREFRONT_CURRENCY } from "@/lib/constants";

const amountFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const EN_CURRENCY_LABELS: Record<string, string> = {
  EGP: "L.E",
};

export function formatPrice(value: number | string, locale: Locale = "ar"): string {
  const numeric = typeof value === "string" ? parseFloat(value) : value;
  if (!Number.isFinite(numeric)) return "";
  const amount = amountFormatter.format(numeric);
  if (locale === "ar") return `${amount} ج.م`;
  const label = EN_CURRENCY_LABELS[STOREFRONT_CURRENCY] ?? STOREFRONT_CURRENCY;
  return `${label} ${amount}`;
}

export const FREE_SHIPPING_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 100,
);
export const SHIPPING_FEE = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE ?? 9.99);

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_FEE;
}

export function formatDate(value: Date | string, locale: Locale = "ar"): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleDateString(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(value: Date | string, locale: Locale = "ar"): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleString(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
