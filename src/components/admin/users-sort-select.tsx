"use client";

import { useRouter } from "next/navigation";

import { useLocale } from "@/components/i18n/locale-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SortOption {
  value: string;
  label: string;
}

export function UsersSortSelect({
  value,
  options,
}: {
  value: string;
  options: SortOption[];
}) {
  const { t } = useLocale();
  const router = useRouter();
  const onValueChange = (next: string) => {
    const params = new URLSearchParams(window.location.search);
    if (next === "newest") params.delete("sort");
    else params.set("sort", next);
    params.delete("page");
    const query = params.toString();
    router.push(`/admin/users${query ? `?${query}` : ""}`);
  };

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-9 w-44">
        <SelectValue placeholder={t("admin.sort")} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}