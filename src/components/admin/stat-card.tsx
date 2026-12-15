import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  className?: string;
  accent?: "primary" | "gold" | "sage" | "ink";
}

const accentMap: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  gold: "bg-gold-soft text-[#7a4d00]",
  sage: "bg-sage/15 text-sage",
  ink: "bg-ink/[0.06] text-ink",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
  accent = "primary",
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden rounded-xl", className)}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-muted-foreground">{label}</p>
            <p className="font-display mt-1.5 text-lg leading-tight font-extrabold tracking-tight text-ink tabular-nums sm:text-2xl">
              {value}
            </p>
            {hint ? <p className="text-muted-foreground mt-1 text-[11px]">{hint}</p> : null}
          </div>
          <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", accentMap[accent])}>
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
