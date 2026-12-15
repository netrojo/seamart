"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/shared/footer";
import { Header } from "@/components/shared/header";
import { WhatsAppFloat } from "@/components/shared/whatsapp-float";
import { CartDrawer } from "@/components/storefront/cart-drawer";

export function OuterChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
    </>
  );
}
