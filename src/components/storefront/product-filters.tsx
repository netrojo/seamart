"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Percent, RotateCcw, SlidersHorizontal } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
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

export function ProductFilters({ categories }: { categories: CategoryOption[] }) {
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
  const saleOnly = searchParams.get("sale") === "1";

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
    category !== "all" || sort !== "featured" || saleOnly || minPrice !== "" || maxPrice !== "";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
        <p className="flex items-center gap-2 text-[13px] font-bold text-ink">
          <SlidersHorizontal className="size-4 text-primary" />
          {t("products.filtersTitle")}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={() =>
              updateParams({ category: null, sort: null, min: null, max: null, sale: null })
            }
            className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-dark"
          >
            <RotateCcw className="size-3" />
            {t("products.clearFilters")}
          </button>
        )}
      </div>

      <div className="space-y-5 p-4">
        {/* Sale toggle */}
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-primary/15 bg-primary/[0.04] px-3 py-2.5">
          <span className="flex items-center gap-2">
            <Percent className="size-4 text-primary" />
            <span>
              <span className="block text-[12.5px] font-bold text-ink">
                {t("products.saleOnly")}
              </span>
              <span className="block text-[10.5px] text-muted-foreground">
                {t("products.saleOnlyHint")}
              </span>
            </span>
          </span>
          <input
            type="checkbox"
            checked={saleOnly}
            onChange={(event) => updateParams({ sale: event.target.checked ? "1" : null })}
            className="size-4 accent-primary"
          />
        </label>

        <div className="space-y-2">
          <Label htmlFor="category" className="text-[12px] font-semibold text-foreground/70">
            {t("products.category")}
          </Label>
          <Select value={category} onValueChange={(value) => updateParams({ category: value })}>
            <SelectTrigger id="category" className="w-full">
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
          <Label className="text-[12px] font-semibold text-foreground/70">
            {t("products.priceRange")}
          </Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              placeholder={t("products.min")}
              defaultValue={minPrice}
              className="h-10"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateParams({ min: (e.target as HTMLInputElement).value, max: maxPrice });
                }
              }}
            />
            <span className="text-muted-foreground text-xs">—</span>
            <Input
              type="number"
              min={0}
              placeholder={t("products.max")}
              defaultValue={maxPrice}
              className="h-10"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateParams({ min: minPrice, max: (e.target as HTMLInputElement).value });
                }
              }}
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label htmlFor="sort" className="text-[12px] font-semibold text-foreground/70">
            {t("products.sortBy")}
          </Label>
          <Select value={sort} onValueChange={(value) => updateParams({ sort: value })}>
            <SelectTrigger id="sort" className="w-full">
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
      </div>
    </div>
  );
}
