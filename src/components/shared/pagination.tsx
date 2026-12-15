"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function buildPageNumbers(current: number, total: number): (number | "…")[] {
  const candidates = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...candidates].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  const result: (number | "…")[] = [];
  let prev = 0;
  for (const page of sorted) {
    if (page - prev > 1) result.push("…");
    result.push(page);
    prev = page;
  }
  return result;
}

export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useLocale();

  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(target));
    return `${pathname}?${params.toString()}`;
  };

  const items = buildPageNumbers(page, totalPages);

  const arrow = (dir: -1 | 1) => {
    const target = page + dir;
    const enabled = target >= 1 && target <= totalPages;
    return (
      <Button
        variant="outline"
        size="icon"
        asChild={enabled}
        disabled={!enabled}
        className="size-9 rounded-lg"
        aria-label={dir === -1 ? t("pagination.previous") : t("pagination.next")}
      >
        {enabled ? (
          <Link href={hrefFor(target)}>
            {dir === -1 ? (
              <ChevronLeft className="size-4 rtl:rotate-180" />
            ) : (
              <ChevronRight className="size-4 rtl:rotate-180" />
            )}
          </Link>
        ) : dir === -1 ? (
          <ChevronLeft className="size-4 rtl:rotate-180" />
        ) : (
          <ChevronRight className="size-4 rtl:rotate-180" />
        )}
      </Button>
    );
  };

  return (
    <nav aria-label={t("pagination.ariaLabel")} className="flex items-center justify-center gap-1.5">
      {arrow(-1)}

      {items.map((item, index) =>
        item === "…" ? (
          <span key={`ellipsis-${index}`} className="px-1 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            variant={item === page ? "default" : "outline"}
            size="icon"
            asChild
            className="size-9 rounded-lg text-xs font-bold"
            aria-current={item === page ? "page" : undefined}
          >
            <Link href={hrefFor(item)} className={cn(item === page && "pointer-events-none")}>
              {item}
            </Link>
          </Button>
        ),
      )}

      {arrow(1)}
    </nav>
  );
}
