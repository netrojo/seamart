"use client";

import { Languages } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "h-9 gap-1.5 px-2 text-xs font-semibold text-muted-foreground",
            className,
          )}
          aria-label={t("locale.switch")}
          title={t("locale.switch")}
        >
          <Languages className="size-4" />
          <span className="hidden sm:inline">{locale === "ar" ? "EN" : "ع"}</span>
          <span className="sr-only">{t("locale.switch")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLocale("ar")} className="font-medium">
          العربية
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale("en")} className="font-medium">
          English
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
