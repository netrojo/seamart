"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUSES } from "@/lib/validations/order";
import type { OrderStatusValue } from "@/types";

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatusValue;
}) {
  const router = useRouter();
  const [value, setValue] = useState(currentStatus);
  const [pending, setPending] = useState(false);

  const onChange = async (next: string) => {
    setPending(true);
    setValue(next as OrderStatusValue);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? "Failed to update order status");
        setValue(currentStatus);
        return;
      }

      toast.success(`Order marked as ${next.toLowerCase()}`);
      router.refresh();
    } catch {
      setValue(currentStatus);
      toast.error("Something went wrong while updating the order");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={value} onValueChange={onChange} disabled={pending}>
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ORDER_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {status}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {pending && <Loader2 className="text-muted-foreground size-4 animate-spin" />}
    </div>
  );
}