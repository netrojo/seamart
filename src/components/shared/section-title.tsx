import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getTranslate } from "@/lib/i18n/get-t";
import { cn } from "@/lib/utils";

interface SectionTitleProps {
  kicker: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  align?: "start" | "center";
}

export async function SectionTitle({
  kicker,
  title,
  description,
  href,
  linkLabel,
  className,
  align = "start",
}: SectionTitleProps) {
  const { t } = await getTranslate();

  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-4",
        align === "center" && "flex-col items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "flex flex-col items-center")}>
        <p className="kicker">
          <span className="h-px w-6 bg-primary" />
          {kicker}
        </p>
        <h2 className="font-display mt-2.5 text-[26px] font-bold leading-tight tracking-tight text-ink sm:text-[32px]">
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-[13px] font-bold text-primary transition-colors hover:text-primary-dark"
        >
          {linkLabel ?? t("common.viewAll")}
          <span className="flex size-7 items-center justify-center rounded-full border border-primary/25 transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowLeft className="size-3.5 rtl:rotate-0" />
          </span>
        </Link>
      )}
    </div>
  );
}
