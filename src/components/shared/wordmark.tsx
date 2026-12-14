import Link from "next/link";

import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Seamart — back to homepage"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg font-display text-lg font-semibold italic transition-transform duration-300 group-hover:-rotate-6">
        S
      </span>
      <span className="font-display text-[22px] leading-none font-semibold tracking-tight">
        Seamart
      </span>
    </Link>
  );
}