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
        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-colors",
        active
          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
          : "text-white/65 hover:bg-sidebar-accent hover:text-white",
      )}
    >
      <item.icon className={cn("size-4.5 shrink-0", active ? "text-sidebar-primary-foreground" : "text-white/45 group-hover:text-white")} />
      {t(item.labelKey)}
      {active && (
        <span className="absolute inset-y-2 -start-2 w-1 rounded-full bg-sidebar-primary" />
      )}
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
        <div key={group.labelKey} className="space-y-1.5">
          <p className="px-3 text-[10.5px] font-semibold text-white/35">{t(group.labelKey)}</p>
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
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-white/55 transition-colors hover:bg-sidebar-accent hover:text-white",
        className,
      )}
    >
      <Store className="size-4.5" />
      {t("admin.viewStorefront")}
    </Link>
  );
}
