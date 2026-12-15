"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ChevronLeft, LogOut, Menu, UserRound } from "lucide-react";
import { useState } from "react";

import { SidebarNav, ViewStoreLink } from "@/components/admin/sidebar-nav";
import { useLocale } from "@/components/i18n/locale-provider";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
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
import type { MessageKey } from "@/lib/i18n/core";

function AdminBrand() {
  const { t } = useLocale();
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-white/15">
        <Image src="/brand/logo.png" alt="" width={666} height={742} className="h-8 w-auto" />
      </span>
      <div className="leading-tight">
        <p className="font-display text-[15px] font-bold text-white">{t("brand.name")}</p>
        <p className="text-[10.5px] font-medium text-white/50">{t("admin.backOffice")}</p>
      </div>
    </div>
  );
}

function AccountMenu() {
  const { t } = useLocale();
  const { data: session } = useSession();
  const name = session?.user?.name ?? t("admin.admin");
  const email = session?.user?.email ?? "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          aria-label={t("admin.accountMenu")}
        >
          <Avatar className="size-8 shrink-0">
            <AvatarFallback className="bg-sidebar-primary font-display text-sm font-bold text-sidebar-primary-foreground">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-white">{name}</span>
            <span className="block truncate text-[11px] text-white/50">{email}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block truncate text-sm font-medium">{name}</span>
          <span className="text-muted-foreground block truncate text-xs">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">
            <UserRound /> {t("admin.myAccount")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut /> {t("admin.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-5">
      <AdminBrand />
      <SidebarNav onNavigate={onNavigate} className="flex-1" />
      <div className="flex flex-col gap-1 border-t border-sidebar-border pt-4">
        <ViewStoreLink />
        <AccountMenu />
      </div>
    </div>
  );
}

const breadcrumb: Record<string, MessageKey> = {
  admin: "admin.dashboard",
  products: "admin.products",
  bundles: "admin.bundles",
  categories: "admin.categories",
  orders: "admin.orders",
  users: "admin.customers",
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t, dir } = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const segments = pathname.split("/").filter(Boolean);
  const section = t(breadcrumb[segments[1] ?? "admin"] ?? "admin.admin");
  const isSubPage = segments.length > 2;

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 bg-sidebar lg:block">
        <AdminSidebar />
      </aside>

      {/* Main column */}
      <div className="lg:ps-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/75">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label={t("admin.openMenu")}
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={dir === "rtl" ? "right" : "left"} className="w-72 border-0 bg-sidebar p-0">
                <SheetHeader className="border-b border-sidebar-border p-5 pb-4">
                  <SheetTitle asChild>
                    <AdminBrand />
                  </SheetTitle>
                </SheetHeader>
                <AdminSidebar onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground">
                {t("brand.name")}
                {isSubPage && (
                  <>
                    <ChevronLeft className="size-3 rtl:rotate-180" />
                    {section}
                  </>
                )}
              </p>
              <p className="font-display truncate text-lg font-bold text-ink">
                {isSubPage ? section : t("admin.dashboard")}
              </p>
            </div>

            <div className="ms-auto flex items-center gap-1.5">
              <LocaleSwitcher />
              <Button variant="outline" size="sm" asChild>
                <Link href="/">{t("admin.viewStore")}</Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
