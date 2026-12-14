import { cookies } from "next/headers";

import { dirOf, LOCALE_COOKIE, parseLocale, type Locale } from "./config";
import { createT, type Translate } from "./core";
import { getMessages } from "./messages";

export interface I18n {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Translate;
}

export async function getTranslate(): Promise<I18n> {
  const store = await cookies();
  const locale = parseLocale(store.get(LOCALE_COOKIE)?.value);
  return {
    locale,
    dir: dirOf(locale),
    t: createT(getMessages(locale)),
  };
}