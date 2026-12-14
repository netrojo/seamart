import type { Locale } from "../config";
import type { Messages } from "../core";
import { enMessages } from "./en";
import { arMessages } from "./ar";

const dictionaries: Record<Locale, Messages> = {
  en: enMessages,
  ar: arMessages,
};

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale];
}