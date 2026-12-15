"use client";

import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/admin/image-upload";
import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPrice } from "@/lib/format";
import { bundleSchema, type BundleInput } from "@/lib/validations/bundle";

interface ProductOption {
  id: string;
  name: string;
  nameAr: string | null;
  price: number;
}

interface BundleFormProps {
  bundle?: {
    id: string;
    name: string;
    nameAr?: string | null;
    description: string;
    descriptionAr?: string | null;
    price: number | null;
    image: string | null;
    isActive: boolean;
    isFeatured: boolean;
    items: { productId: string; quantity: number }[];
  };
  products: ProductOption[];
}

export function BundleForm({ bundle, products }: BundleFormProps) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const isEdit = Boolean(bundle);

  const form = useForm<BundleInput>({
    resolver: zodResolver(bundleSchema),
    defaultValues: {
      name: bundle?.name ?? "",
      nameAr: bundle?.nameAr ?? "",
      description: bundle?.description ?? "",
      descriptionAr: bundle?.descriptionAr ?? "",
      price: bundle?.price ?? undefined,
      image: bundle?.image ?? "",
      isActive: bundle?.isActive ?? true,
      isFeatured: bundle?.isFeatured ?? false,
      items:
        bundle?.items.length
          ? bundle.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
          : [{ productId: "", quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });

  const onSubmit = async (values: BundleInput) => {
    try {
      const res = await fetch(
        isEdit ? `/api/admin/bundles/${bundle!.id}` : "/api/admin/bundles",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          data.error ?? (isEdit ? t("admin.failedUpdateBundle") : t("admin.failedCreateBundle")),
        );
        return;
      }

      toast.success(isEdit ? t("admin.bundleUpdated") : t("admin.bundleCreated"));
      router.push("/admin/bundles");
      router.refresh();
    } catch {
      toast.error(t("admin.genericError"));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("admin.details")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.bundleName")}</FormLabel>
                    <FormControl>
                      <Input dir="auto" placeholder={t("admin.bundleNamePlaceholder")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nameAr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.arabicName")}</FormLabel>
                    <FormControl>
                      <Input
                        dir="rtl"
                        placeholder={t("admin.bundleArabicNamePlaceholder")}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.description")}</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        dir="auto"
                        placeholder={t("admin.bundleDescriptionPlaceholder")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="descriptionAr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.arabicDescription")}</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        dir="rtl"
                        placeholder={t("admin.arabicDescriptionPlaceholder")}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.coverImage")}</FormLabel>
                    <FormControl>
                      <ImageUpload
                        value={field.value ? [field.value] : []}
                        onChange={(images) => field.onChange(images[0] ?? "")}
                        max={1}
                      />
                    </FormControl>
                    <FormDescription>
                      {t("admin.coverImageHint")}
                    </FormDescription>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-3">
              <div className="space-y-1">
                <CardTitle className="text-base">{t("admin.includedProducts")}</CardTitle>
                <p className="text-muted-foreground text-xs">
                  {t("admin.includedProductsHint")}
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ productId: "", quantity: 1 })}>
                <Plus /> {t("admin.addBundleProduct")}
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <FormField
                    control={form.control}
                    name={`items.${index}.productId`}
                    render={({ field: f }) => (
                      <FormItem className="flex-1">
                        <Select value={f.value} onValueChange={f.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("admin.selectProduct")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {products.map((product) => (
                              <SelectItem key={product.id} value={product.id}>
                                {localized(locale, product.name, product.nameAr)} ·{" "}
                                {formatPrice(product.price, locale)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.quantity`}
                    render={({ field: f }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            className="w-20"
                            value={f.value ?? ""}
                            onChange={(e) =>
                              f.onChange(e.target.value === "" ? 1 : e.target.valueAsNumber)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    aria-label={t("admin.removeProduct")}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}

              {fields.length === 0 && (
                <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                  {t("admin.bundleNeedsProduct")}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("admin.pricingVisibility")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.bundlePriceUsd")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={t("admin.sumOfItems")}
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                        }
                      />
                    </FormControl>
                    <FormDescription>
                      {t("admin.bundlePriceHint")}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3 rounded-lg border p-4">
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal">{t("admin.visibleInStore")}</FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal">{t("admin.featuredHomepage")}</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
              {isEdit ? t("common.save") : t("admin.createBundle")}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}