"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";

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
}

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name: A-Z" },
];

export function ProductFilters({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select
          value={category}
          onValueChange={(value) => updateParams({ category: value })}
        >
          <SelectTrigger id="category" className="w-full">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <div className="space-y-2">
        <Label>Price range</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min"
            defaultValue={minPrice}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateParams({
                  min: (e.target as HTMLInputElement).value,
                  max: maxPrice,
                });
              }
            }}
          />
          <span className="text-muted-foreground text-sm">–</span>
          <Input
            type="number"
            min={0}
            placeholder="Max"
            defaultValue={maxPrice}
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
        <Label htmlFor="sort">Sort by</Label>
        <Select value={sort} onValueChange={(value) => updateParams({ sort: value })}>
          <SelectTrigger id="sort" className="w-full">
            <SelectValue placeholder="Featured" />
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
          variant="outline"
          className="w-full"
          onClick={() => updateParams({ category: null, sort: null, min: null, max: null })}
        >
          <RotateCcw /> Clear filters
        </Button>
      )}
    </div>
  );
}