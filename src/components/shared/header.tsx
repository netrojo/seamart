"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { useState } from "react";

import { useLocale } from "@/components/i18n/locale-provider";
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
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Wordmark } from "@/components/shared/wordmark";
import { useCart } from "@/store/cart-store";
import { cn } from "@/lib/utils";

export function Header() {
  const { data: session } = useSession();
  const cartCount = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const pathname = usePathname();
  const { t, dir } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/products", label: t("nav.shop") },
    { href: "/products?sort=newest", label: t("nav.new") },
    { href: "/bundles", label: t("nav.bundles") },
  ];

  const isActive = (href: string) => {
    const [path, query] = href.split("?");
    if (query) return pathname === path && new URLSearchParams(query).get("sort") === "newest";
    return pathname === path;
  };

  const renderLinks = (onNavigate?: () => void) =>
    navLinks.map((link) => (
      <Link
        key={link.href}
        href={link.href}
        onClick={onNavigate}
        className={cn(
          "px-1 py-1 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground",
          isActive(link.href) && "text-primary",
        )}
      >
        {link.label}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      {/* Announcement strip */}
      <div className="hidden border-b border-foreground/10 bg-foreground md:block">
        <div className="mx-auto flex h-7 max-w-7xl items-center justify-center gap-8 px-4 font-mono text-[10px] uppercase tracking-[0.22em] text-background/80 sm:px-6">
          <span>{t("announcement.freeShipping")}</span>
          <span className="hidden lg:inline">{t("announcement.returns")}</span>
          <span className="hidden xl:inline">{t("announcement.delivery")}</span>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("header.openMenu")}>
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side={dir === "rtl" ? "right" : "left"} className="flex flex-col">
            <SheetHeader>
              <SheetTitle asChild>
                <Wordmark onClick={() => setMobileOpen(false)} />
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-5 px-4 pt-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-2xl font-medium tracking-tight"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto space-y-4 border-t border-border pt-6">
              {session?.user ? (
                <>
                  <Link href="/account" className="block font-mono text-xs uppercase tracking-[0.18em]">
                    {t("header.myAccount")}
                  </Link>
                  {session.user.role === "ADMIN" && (
                    <Link href="/admin" className="block font-mono text-xs uppercase tracking-[0.18em]">
                      {t("header.adminPanel")}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="font-mono text-xs uppercase tracking-[0.18em] text-destructive"
                  >
                    {t("header.signOut")}
                  </button>
                </>
              ) : (
                <Link href="/login" className="inline-flex font-mono text-xs uppercase tracking-[0.18em] text-primary">
                  {t("header.signIn")} {dir === "rtl" ? "←" : "→"}
                </Link>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <Wordmark />

        <nav className="ms-8 hidden items-center gap-7 md:flex">{renderLinks()}</nav>

        <div className="ms-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon" asChild aria-label={t("header.searchProducts")}>
            <Link href="/products">
              <Search className="size-5" />
            </Link>
          </Button>

          <Button variant="ghost" size="icon" asChild className="relative" aria-label={t("header.cart")}>
            <Link href="/cart">
              <ShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="bg-primary text-primary-foreground absolute -top-0.5 -end-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-medium tabular-nums">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </Button>

          <ThemeToggle />
          <LocaleSwitcher />

          {session?.user ? (
            <DropdownMenu dir={dir}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label={t("header.accountMenu")}
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-secondary font-display font-semibold">
                      {session.user.name?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{session.user.name}</span>
                    <span className="text-muted-foreground text-xs truncate">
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
                <DropdownMenuItem variant="destructive" onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogOut /> {t("header.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="outline" asChild className="hidden h-9 rounded-full border-foreground/25 px-4 font-mono text-xs uppercase tracking-[0.18em] sm:inline-flex">
              <Link href="/login">{t("header.signIn")}</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}