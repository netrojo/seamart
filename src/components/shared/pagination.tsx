"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(target));
    return `${pathname}?${params.toString()}`;
  };

  const items = buildPageNumbers(page, totalPages);

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
      {page > 1 ? (
        <Button variant="outline" size="icon" asChild>
          <Link href={hrefFor(page - 1)} aria-label="Previous page">
            <ChevronLeft />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="icon" disabled aria-label="Previous page">
          <ChevronLeft />
        </Button>
      )}

      {items.map((item, index) =>
        item === "…" ? (
          <span key={`ellipsis-${index}`} className="px-2 text-sm">
            …
          </span>
        ) : (
          <Button
            key={item}
            variant={item === page ? "default" : "outline"}
            size="icon"
            asChild
          >
            <Link
              href={hrefFor(item)}
              aria-current={item === page ? "page" : undefined}
              className={cn(item === page && "pointer-events-none")}
            >
              {item}
            </Link>
          </Button>
        ),
      )}

      {page < totalPages ? (
        <Button variant="outline" size="icon" asChild>
          <Link href={hrefFor(page + 1)} aria-label="Next page">
            <ChevronRight />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="icon" disabled aria-label="Next page">
          <ChevronRight />
        </Button>
      )}
    </nav>
  );
}