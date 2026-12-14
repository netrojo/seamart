"use client";

import { useLocale } from "@/components/i18n/locale-provider";
import type { MessageKey } from "@/lib/i18n/core";
import { Badge } from "@/components/ui/badge";
import type { OrderStatusValue } from "@/types";

const statusVariants: Record<OrderStatusValue, "secondary" | "warning" | "default" | "success" | "destructive"> = {
  PENDING: "warning",
  PROCESSING: "secondary",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "destructive",
};

const statusLabels: Record<OrderStatusValue, MessageKey> = {
  PENDING: "orderStatus.PENDING",
  PROCESSING: "orderStatus.PROCESSING",
  SHIPPED: "orderStatus.SHIPPED",
  DELIVERED: "orderStatus.DELIVERED",
  CANCELLED: "orderStatus.CANCELLED",
};

export function OrderStatusBadge({ status }: { status: OrderStatusValue }) {
  const { t } = useLocale();
  const variant = statusVariants[status] ?? statusVariants.PENDING;
  const label = statusLabels[status] ?? statusLabels.PENDING;
  return (
    <Badge
      variant={variant}
      className="rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
    >
      {t(label)}
    </Badge>
  );
}