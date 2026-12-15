"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  nameAr: string;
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
    nameAr?: string | null;
    price: number | null;
    stock: number;
    sku: string | null;
    isActive: boolean;
  }>;
}

let newId = 0;

export function VariantManager({ productId, initialVariants }: VariantManagerProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [rows, setRows] = useState<VariantRow[]>(
    initialVariants.map((v) => ({
      key: v.id,
      id: v.id,
      name: v.name,
      nameAr: v.nameAr ?? "",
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
      { key, id: null, name: "", nameAr: "", price: "", stock: "0", sku: "", isActive: true },
    ]);
  };

  const removeRow = (key: string) => setRows((prev) => prev.filter((r) => r.key !== key));

  const save = async () => {
    if (rows.length === 0) {
      toast.error(t("admin.variantsNeedOne"));
      return;
    }
    if (rows.some((r) => !r.name.trim())) {
      toast.error(t("admin.optionNeedsName"));
      return;
    }

    const variants = rows.map((r) => {
      const price = r.price.trim() === "" ? null : Number(r.price);
      const stock = Number(r.stock);
      return {
        id: r.id ?? undefined,
        name: r.name.trim(),
        nameAr: r.nameAr.trim() === "" ? null : r.nameAr.trim(),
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
        toast.error(data.error ?? t("admin.failedSaveVariants"));
        return;
      }

      toast.success(t("admin.variantsSaved"));
      router.refresh();
    } catch {
      toast.error(t("admin.failedSaveVariants"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("admin.optionName")}</TableHead>
              <TableHead className="w-32">{t("admin.optionPrice")}</TableHead>
              <TableHead className="w-24">{t("admin.stock")}</TableHead>
              <TableHead className="w-40">{t("admin.sku")}</TableHead>
              <TableHead className="w-24">{t("admin.active")}</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.key} className={!row.isActive ? "opacity-60" : ""}>
                <TableCell className="min-w-56 space-y-2">
                  <Input
                    dir="auto"
                    value={row.name}
                    placeholder={t("admin.optionExample")}
                    onChange={(e) => update(row.key, { name: e.target.value })}
                  />
                  <Input
                    dir="rtl"
                    value={row.nameAr}
                    placeholder={t("admin.arabicNamePlaceholder")}
                    onChange={(e) => update(row.key, { nameAr: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.price}
                    placeholder={t("admin.base")}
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
                    dir="ltr"
                    value={row.sku}
                    placeholder={t("admin.optional")}
                    onChange={(e) => update(row.key, { sku: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Select
                    value={row.isActive ? "active" : "inactive"}
                    onValueChange={(v) => update(row.key, { isActive: v === "active" })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("admin.active")}</SelectItem>
                      <SelectItem value="inactive">{t("admin.inactive")}</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(row.key)}
                    aria-label={t("admin.removeOption")}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {rows.length === 0 && (
        <p className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
          {t("admin.noOptionsYet")}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={addRow}>
          <Plus /> {t("admin.addOption")}
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving && <Loader2 className="animate-spin" />}
          {t("admin.saveVariants")}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">{t("admin.variantsFootnote")}</p>
    </div>
  );
}