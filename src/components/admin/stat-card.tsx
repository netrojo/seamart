import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  className?: string;
}

export function StatCard({ label, value, hint, icon: Icon, className }: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden rounded-xl", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="kicker text-muted-foreground">{label}</p>
            <p className="font-display mt-1.5 truncate text-2xl font-semibold tracking-tight tabular-nums">
              {value}
            </p>
            {hint ? (
              <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
            ) : null}
          </div>
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}