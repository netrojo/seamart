"use client";

import Image from "next/image";
import Link from "next/link";

import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  onClick,
  compact = false,
  inverted = false,
}: {
  className?: string;
  onClick?: () => void;
  compact?: boolean;
  inverted?: boolean;
}) {
  const { t } = useLocale();

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={t("brand.ariaHomepage")}
      className={cn("group inline-flex shrink-0 items-center gap-2.5", className)}
    >
      <span
        className={cn(
          "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 transition-transform duration-300 group-hover:-rotate-3 sm:size-11",
          inverted ? "ring-white/20" : "ring-border",
        )}
      >
        <Image
          src="/brand/logo.png"
          alt=""
          width={666}
          height={742}
          className="h-8 w-auto object-contain sm:h-9"
          priority
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[15px] font-bold sm:text-[16.5px]",
            inverted ? "text-white" : "text-ink",
          )}
        >
          {t("brand.name")}
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 hidden text-[10.5px] font-medium sm:mt-1.5 sm:block",
              inverted ? "text-white/55" : "text-muted-foreground",
            )}
          >
            {t("brand.tagline")}
          </span>
        )}
      </span>
    </Link>
  );
}
