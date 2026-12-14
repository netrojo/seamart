import type { Locale } from "@/lib/i18n/config";

/**
 * Pick the localized value for the active locale, falling back to the English
 * display value whenever the Arabic translation is missing or blank.
 */
export function localized(locale: Locale, en: string, ar?: string | null): string {
  if (locale !== "ar") return en;
  const trimmed = ar?.trim();
  return trimmed ? trimmed : en;
}