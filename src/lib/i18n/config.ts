export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const LOCALE_COOKIE = "seamart-locale";

export function parseLocale(value: string | null | undefined): Locale {
  return value === "ar" ? "ar" : "en";
}

export function isRtl(locale: Locale): boolean {
  return locale === "ar";
}

export function dirOf(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}