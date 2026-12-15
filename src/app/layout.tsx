import type { Metadata, Viewport } from "next";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import { cookies } from "next/headers";

import { Providers } from "@/components/providers";
import { OuterChrome } from "@/components/shared/outer-chrome";
import { APP_URL } from "@/lib/constants";
import { dirOf, LOCALE_COOKIE, parseLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#d32f2f",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const store = await cookies();
  const locale = parseLocale(store.get(LOCALE_COOKIE)?.value);
  const messages = getMessages(locale);

  return {
    metadataBase: new URL(APP_URL),
    title: {
      default: `${messages.brand.name} — أزياء رجالية بأسعار مناسبة`,
      template: `%s | ${messages.brand.name}`,
    },
    description: messages.meta.description,
    applicationName: messages.brand.name,
    keywords: [
      "المتجر الفلسطيني",
      "أزياء رجالية",
      "ملابس رجالية",
      "أحذية",
      "عطور",
      "تسوق أونلاين",
      "مصر",
    ],
    icons: {
      icon: "/brand/logo.png",
      shortcut: "/brand/logo.png",
      apple: "/brand/logo.png",
    },
    openGraph: {
      siteName: messages.brand.name,
      type: "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      title: messages.brand.name,
      description: messages.meta.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const store = await cookies();
  const locale = parseLocale(store.get(LOCALE_COOKIE)?.value);

  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${cairo.variable} ${plexArabic.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <Providers locale={locale}>
          <OuterChrome>{children}</OuterChrome>
        </Providers>
      </body>
    </html>
  );
}
