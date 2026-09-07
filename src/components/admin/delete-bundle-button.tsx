"use client";

import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function DeleteBundleButton({ bundleId, bundleName }: { bundleId: string; bundleName: string }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!window.confirm(`Delete the bundle "${bundleName}"?`)) return;

    const res = await fetch(`/api/admin/bundles/${bundleId}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      toast.error(data.error ?? "Failed to delete bundle");
      return;
    }

    toast.success("Bundle deleted");
    router.refresh();
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleDelete}>
      <Trash2 className="size-4" />
    </Button>
  );
}