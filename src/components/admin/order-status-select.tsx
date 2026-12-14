"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useLocale } from "@/components/i18n/locale-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MessageKey } from "@/lib/i18n/core";
import { ORDER_STATUSES } from "@/lib/validations/order";
import type { OrderStatusValue } from "@/types";

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatusValue;
}) {
  const { t } = useLocale();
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
        toast.error(data.error ?? t("admin.failedUpdateStatus"));
        setValue(currentStatus);
        return;
      }

      toast.success(
        t("admin.statusMarked", {
          status: t(`orderStatus.${next}` as MessageKey).toLowerCase(),
        }),
      );
      router.refresh();
    } catch {
      setValue(currentStatus);
      toast.error(t("admin.statusUpdateError"));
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
              {t(`orderStatus.${status}` as MessageKey)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {pending && <Loader2 className="text-muted-foreground size-4 animate-spin" />}
    </div>
  );
}