"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListTree,
  Package,
  PackagePlus,
  ShoppingBag,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import type { MessageKey } from "@/lib/i18n/core";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  labelKey: MessageKey;
  icon: LucideIcon;
  exact?: boolean;
}

interface NavGroup {
  labelKey: MessageKey;
  items: NavItem[];
}

export const adminNavGroups: NavGroup[] = [
  {
    labelKey: "admin.overview",
    items: [{ href: "/admin", labelKey: "admin.dashboard", icon: LayoutDashboard, exact: true }],
  },
  {
    labelKey: "admin.catalog",
    items: [
      { href: "/admin/products", labelKey: "admin.products", icon: Package },
      { href: "/admin/bundles", labelKey: "admin.bundles", icon: PackagePlus },
      { href: "/admin/categories", labelKey: "admin.categories", icon: ListTree },
    ],
  },
  {
    labelKey: "admin.sales",
    items: [
      { href: "/admin/orders", labelKey: "admin.orders", icon: ShoppingBag },
      { href: "/admin/users", labelKey: "admin.customers", icon: Users },
    ],
  },
];

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { t } = useLocale();
  const pathname = usePathname();
  const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      <item.icon className={cn("size-4.5", active ? "text-primary-foreground" : "text-muted-foreground")} />
      {t(item.labelKey)}
    </Link>
  );
}

export function SidebarNav({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const { t } = useLocale();
  return (
    <nav className={cn("flex flex-col gap-6", className)} aria-label={t("admin.nav")}>
      {adminNavGroups.map((group) => (
        <div key={group.labelKey} className="space-y-1">
          <p className="kicker px-3 text-muted-foreground/80">{t(group.labelKey)}</p>
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <NavLink key={item.href} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function ViewStoreLink({ className }: { className?: string }) {
  const { t } = useLocale();
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        className,
      )}
    >
      <Store className="size-4.5" />
      {t("admin.viewStorefront")}
    </Link>
  );
}