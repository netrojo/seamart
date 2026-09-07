import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Providers } from "@/components/providers";
import { Footer } from "@/components/shared/footer";
import { Header } from "@/components/shared/header";
import { APP_URL } from "@/lib/constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Seamart — Shop quality products online",
    template: "%s | Seamart",
  },
  description:
    "Seamart is an e-commerce storefront for electronics, fashion, home goods and more — with secure checkout, order tracking and fast delivery.",
  keywords: ["ecommerce", "shop", "electronics", "fashion", "home", "Seamart"],
  openGraph: {
    siteName: "Seamart",
    type: "website",
    locale: "en_US",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}