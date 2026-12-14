"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, SlidersHorizontal } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface CategoryOption {
  id: string;
  name: string;
  nameAr?: string | null;
}

export function ProductFilters({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t, locale } = useLocale();

  const sortOptions = [
    { value: "featured", label: t("products.featured") },
    { value: "newest", label: t("products.newest") },
    { value: "price-asc", label: t("products.priceAsc") },
    { value: "price-desc", label: t("products.priceDesc") },
    { value: "name", label: t("products.nameAZ") },
  ];

  const category = searchParams.get("category") ?? "all";
  const sort = searchParams.get("sort") ?? "featured";
  const minPrice = searchParams.get("min") ?? "";
  const maxPrice = searchParams.get("max") ?? "";

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "" || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const hasFilters =
    category !== "all" || sort !== "featured" || minPrice !== "" || maxPrice !== "";

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="size-4 text-primary" />
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em]">{t("products.filtersTitle")}</p>
      </div>

      <div className="mt-5 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="category" className="kicker text-muted-foreground">
            {t("products.category")}
          </Label>
          <Select
            value={category}
            onValueChange={(value) => updateParams({ category: value })}
          >
            <SelectTrigger id="category" className="w-full rounded-lg">
              <SelectValue placeholder={t("products.allCategories")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("products.allCategories")}</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {localized(locale, c.name, c.nameAr)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label className="kicker text-muted-foreground">{t("products.priceRange")}</Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              placeholder={t("products.min")}
              defaultValue={minPrice}
              className="rounded-lg"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateParams({
                    min: (e.target as HTMLInputElement).value,
                    max: maxPrice,
                  });
                }
              }}
            />
            <span className="text-muted-foreground font-mono text-xs">–</span>
            <Input
              type="number"
              min={0}
              placeholder={t("products.max")}
              defaultValue={maxPrice}
              className="rounded-lg"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateParams({
                    min: minPrice,
                    max: (e.target as HTMLInputElement).value,
                  });
                }
              }}
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label htmlFor="sort" className="kicker text-muted-foreground">
            {t("products.sortBy")}
          </Label>
          <Select value={sort} onValueChange={(value) => updateParams({ sort: value })}>
            <SelectTrigger id="sort" className="w-full rounded-lg">
              <SelectValue placeholder={t("products.featured")} />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            className="w-full rounded-full font-mono text-xs uppercase tracking-[0.18em]"
            onClick={() => updateParams({ category: null, sort: null, min: null, max: null })}
          >
            <RotateCcw /> {t("products.clearFilters")}
          </Button>
        )}
      </div>
    </div>
  );
}