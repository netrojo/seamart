"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { useState } from "react";

import { useLocale } from "@/components/i18n/locale-provider";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Wordmark } from "@/components/shared/wordmark";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart } from "@/store/cart-store";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const PHONE_DISPLAY = "+20 10 80683081";
const PHONE_HREF = "tel:+201080683081";

export function Header() {
  const { data: session } = useSession();
  const cartCount = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const openCart = useCart((s) => s.openCart);
  const pathname = usePathname();
  const { t, dir, locale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/products", label: t("nav.shop") },
    { href: "/products?sort=newest", label: t("nav.newArrivals") },
    { href: "/products?sale=1", label: t("nav.offers") },
    { href: "/bundles", label: t("nav.bundles") },
  ];

  const isActive = (href: string) => {
    const [path, query] = href.split("?");
    if (query) return false;
    return path === "/products" ? pathname === "/products" : pathname.startsWith(path);
  };

  const mobileLinks = [
    ...navLinks,
    { href: "/account", label: t("header.myAccount") },
    ...(session?.user?.role === "ADMIN"
      ? [{ href: "/admin", label: t("header.adminPanel") }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement strip */}
      <div className="bg-ink text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-[11px] font-medium">
          <p className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-gold" />
            {t("announcement.freeShipping", {
              amount: formatPrice(FREE_SHIPPING_THRESHOLD, locale).replace(/\.00/, ""),
            })}
          </p>
          <div className="hidden items-center gap-6 text-white/65 sm:flex">
            <span>{t("announcement.delivery")}</span>
            <span className="hidden md:inline">{t("announcement.returns")}</span>
            <a
              href={PHONE_HREF}
              className="flex items-center gap-1.5 text-white/85 transition-colors hover:text-gold"
              dir="ltr"
            >
              <Phone className="size-3" />
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-border bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/85">
        <div className="container-x flex h-[70px] items-center gap-3">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label={t("header.openMenu")}
              >
                <Menu className="size-5.5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[88vw] max-w-sm border-0 bg-white p-0"
            >
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle asChild>
                  <Wordmark onClick={() => setMobileOpen(false)} />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-1 flex-col overflow-y-auto px-5 py-5">
                <form action="/products" className="relative">
                  <Search className="text-muted-foreground pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2" />
                  <input
                    name="q"
                    type="search"
                    placeholder={t("header.searchPlaceholder")}
                    className="h-11 w-full rounded-lg border border-border bg-muted/60 ps-10 pe-4 text-sm outline-none focus:border-primary"
                  />
                </form>

                <nav className="mt-6 flex flex-col" aria-label={t("header.menuTitle")}>
                  {mobileLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between border-b border-border/70 py-3.5 text-[15px] font-semibold text-ink"
                    >
                      {link.label}
                      <ChevronDown className="size-4 -rotate-90 text-muted-foreground rtl:rotate-90" />
                    </Link>
                  ))}
                </nav>

                <div className="mt-6 space-y-3">
                  {session?.user ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => signOut({ callbackUrl: "/" })}
                    >
                      <LogOut /> {t("header.signOut")}
                    </Button>
                  ) : (
                    <Button asChild className="w-full">
                      <Link href="/login" onClick={() => setMobileOpen(false)}>
                        {t("header.signIn")}
                      </Link>
                    </Button>
                  )}
                  <a
                    href={PHONE_HREF}
                    className="flex items-center justify-center gap-2 rounded-lg bg-muted py-3 text-sm font-semibold"
                    dir="ltr"
                  >
                    <Phone className="size-4 text-primary" />
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Wordmark className="lg:me-2" />

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label={t("nav.shop")}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-md px-3 py-2 text-[13.5px] font-semibold text-foreground/80 transition-colors hover:text-primary",
                  isActive(link.href) && "text-primary",
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            ))}
          </nav>

          {/* Search */}
          <form
            action="/products"
            className="relative ms-auto hidden max-w-md flex-1 md:block"
            role="search"
          >
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2" />
            <input
              name="q"
              type="search"
              placeholder={t("header.searchPlaceholder")}
              className="h-10 w-full rounded-full border border-border bg-muted/70 ps-10 pe-4 text-sm transition-colors outline-none placeholder:text-muted-foreground/80 focus:border-primary focus:bg-white"
            />
          </form>

          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <LocaleSwitcher />

            {session?.user ? (
              <DropdownMenu dir={dir}>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-full p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label={t("header.accountMenu")}
                  >
                    <Avatar className="size-9">
                      <AvatarFallback className="bg-secondary font-display text-sm font-bold text-ink">
                        {session.user.name?.charAt(0).toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">{session.user.name}</span>
                      <span className="text-muted-foreground truncate text-xs">
                        {session.user.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      <User /> {t("header.myAccount")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders">
                      <ShoppingBag /> {t("header.orderHistory")}
                    </Link>
                  </DropdownMenuItem>
                  {session.user.role === "ADMIN" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <LayoutDashboard /> {t("header.adminPanel")}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    <LogOut /> {t("header.signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                asChild
                aria-label={t("header.signIn")}
                className="hidden sm:inline-flex"
              >
                <Link href="/login">
                  <User className="size-5" />
                </Link>
              </Button>
            )}

            <button
              type="button"
              onClick={openCart}
              className="group relative ms-1 flex h-10 items-center gap-2 rounded-full bg-primary px-3 text-primary-foreground transition-colors hover:bg-primary-dark sm:px-4"
              aria-label={t("header.cart")}
            >
              <ShoppingBag className="size-4.5" />
              <span className="hidden text-[13px] font-semibold sm:inline">{t("header.cart")}</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-primary tabular-nums">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
