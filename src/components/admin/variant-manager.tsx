"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface VariantRow {
  key: string;
  id: string | null;
  name: string;
  price: string;
  stock: string;
  sku: string;
  isActive: boolean;
}

interface VariantManagerProps {
  productId: string;
  initialVariants: Array<{
    id: string;
    name: string;
    price: number | null;
    stock: number;
    sku: string | null;
    isActive: boolean;
  }>;
}

let newId = 0;

export function VariantManager({ productId, initialVariants }: VariantManagerProps) {
  const router = useRouter();
  const [rows, setRows] = useState<VariantRow[]>(
    initialVariants.map((v) => ({
      key: v.id,
      id: v.id,
      name: v.name,
      price: v.price != null ? String(v.price) : "",
      stock: String(v.stock),
      sku: v.sku ?? "",
      isActive: v.isActive,
    })),
  );
  const [saving, setSaving] = useState(false);

  const update = (key: string, patch: Partial<VariantRow>) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    const key = `new-${++newId}`;
    setRows((prev) => [
      ...prev,
      { key, id: null, name: "", price: "", stock: "0", sku: "", isActive: true },
    ]);
  };

  const removeRow = (key: string) => setRows((prev) => prev.filter((r) => r.key !== key));

  const save = async () => {
    if (rows.length === 0) {
      toast.error("Add at least one option or clear them all");
      return;
    }
    if (rows.some((r) => !r.name.trim())) {
      toast.error("Every option needs a name");
      return;
    }

    const variants = rows.map((r) => {
      const price = r.price.trim() === "" ? null : Number(r.price);
      const stock = Number(r.stock);
      return {
        id: r.id ?? undefined,
        name: r.name.trim(),
        price: price != null && Number.isFinite(price) ? price : null,
        stock: Number.isFinite(stock) && stock >= 0 ? stock : 0,
        sku: r.sku.trim() === "" ? null : r.sku.trim(),
        isActive: r.isActive,
      };
    });

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}/variants`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variants }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? "Failed to save variants");
        return;
      }

      toast.success("Variants saved");
      router.refresh();
    } catch {
      toast.error("Failed to save variants");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Option name</TableHead>
            <TableHead className="w-32">Price ($, blank = base)</TableHead>
            <TableHead className="w-24">Stock</TableHead>
            <TableHead className="w-40">SKU</TableHead>
            <TableHead className="w-20">Active</TableHead>
            <TableHead className="w-16" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.key}>
              <TableCell>
                <Input
                  value={row.name}
                  placeholder="e.g. Midnight / 42 / Small"
                  onChange={(e) => update(row.key, { name: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.price}
                  placeholder="Base"
                  onChange={(e) => update(row.key, { price: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={row.stock}
                  onChange={(e) => update(row.key, { stock: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <Input
                  value={row.sku}
                  placeholder="Optional"
                  onChange={(e) => update(row.key, { sku: e.target.value })}
                />
              </TableCell>
              <TableCell>
                <input
                  type="checkbox"
                  checked={row.isActive}
                  onChange={(e) => update(row.key, { isActive: e.target.checked })}
                  className="size-4"
                />
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeRow(row.key)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {rows.length === 0 && (
        <p className="text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm">
          No options yet. Add one to turn this product into a variant product.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={addRow}>
          <Plus /> Add option
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving && <Loader2 className="animate-spin" />}
          Save variants
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        Shoppers pick an option on the product page. An option without a price sells at the
        base product price, and its stock is tracked separately from the product&apos;s.
        Past orders keep their snapshot, so deleting an option never rewrites history.
      </p>
    </div>
  );
}