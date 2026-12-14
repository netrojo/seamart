"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

import { LocaleProvider, useLocale } from "@/components/i18n/locale-provider";
import type { Locale } from "@/lib/i18n/config";

function ToasterPositioned() {
  const { dir } = useLocale();
  return <Toaster position={dir === "rtl" ? "bottom-left" : "bottom-right"} richColors />;
}

export function Providers({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <LocaleProvider initialLocale={locale}>
        {children}
        <ToasterPositioned />
      </LocaleProvider>
    </SessionProvider>
  );
}