import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getTranslate } from "@/lib/i18n/get-t";
import { cn } from "@/lib/utils";

interface SectionTitleProps {
  kicker: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}

export async function SectionTitle({
  kicker,
  title,
  description,
  href,
  linkLabel,
  className,
}: SectionTitleProps) {
  const { t } = await getTranslate();

  return (
    <div className={cn("flex items-end justify-between gap-6", className)}>
      <div className="max-w-2xl">
        <p className="kicker text-primary">{kicker}</p>
        <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-balance sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground mt-2 max-w-xl text-sm sm:text-[15px]">
            {description}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1.5 border-b border-foreground/25 pb-1 font-mono text-xs uppercase tracking-[0.18em] transition-colors hover:border-primary hover:text-primary sm:inline-flex"
        >
          {linkLabel ?? t("common.viewAll")}
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}