import type { Metadata } from "next";
import { Cairo } from "next/font/google";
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
  weight: ["400", "500", "600", "700"],
});

const themeInitScript = `(function(){try{var t=localStorage.getItem("seamart-theme");if(t==="light"){document.documentElement.classList.remove("dark")}else if(t==="dark"){document.documentElement.classList.add("dark")}else if(window.matchMedia("(prefers-color-scheme: dark)").matches){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const store = await cookies();
  const locale = parseLocale(store.get(LOCALE_COOKIE)?.value);
  const messages = getMessages(locale);

  return {
    metadataBase: new URL(APP_URL),
    title: {
      default: `${messages.brand.name} — Shop quality products online`,
      template: `%s | ${messages.brand.name}`,
    },
    description: messages.meta.description,
    keywords: ["ecommerce", "shop", "electronics", "fashion", "home", "Seamart"],
    openGraph: {
      siteName: messages.brand.name,
      type: "website",
      locale: locale === "ar" ? "ar_JO" : "en_US",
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
      className={`${cairo.variable} h-full antialiased overflow-x-hidden max-w-[100vw]`}
      style={{ overflowX: "hidden", maxWidth: "100vw" }}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Providers locale={locale}>
          <OuterChrome>{children}</OuterChrome>
        </Providers>
      </body>
    </html>
  );
}