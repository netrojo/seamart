import { Badge } from "@/components/ui/badge";
import type { OrderStatusValue } from "@/types";

const statusStyles: Record<OrderStatusValue, { variant: "secondary" | "warning" | "default" | "success" | "destructive"; label: string }> = {
  PENDING: { variant: "warning", label: "Pending" },
  PROCESSING: { variant: "secondary", label: "Processing" },
  SHIPPED: { variant: "default", label: "Shipped" },
  DELIVERED: { variant: "success", label: "Delivered" },
  CANCELLED: { variant: "destructive", label: "Cancelled" },
};

export function OrderStatusBadge({ status }: { status: OrderStatusValue }) {
  const style = statusStyles[status] ?? statusStyles.PENDING;
  return <Badge variant={style.variant}>{style.label}</Badge>;
}