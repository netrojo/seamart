"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { ProductImage } from "@/components/shared/product-image";
import { ImageUpload } from "@/components/admin/image-upload";
import { useLocale } from "@/components/i18n/locale-provider";
import { localized } from "@/lib/i18n/localize";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { categorySchema, type CategoryInput } from "@/lib/validations/category";

interface CategoryRow {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  description: string | null;
  descriptionAr: string | null;
  image: string | null;
  productCount: number;
}

export function CategoryManager() {
  const { t, locale } = useLocale();
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [toDelete, setToDelete] = useState<CategoryRow | null>(null);

  const load = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json().catch(() => ({ categories: [] }));
    setCategories(data.categories ?? []);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load();
  }, []);

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "" },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", nameAr: "", description: "", descriptionAr: "", image: "" });
    setDialogOpen(true);
  };

  const openEdit = (category: CategoryRow) => {
    setEditing(category);
    form.reset({
      name: category.name,
      nameAr: category.nameAr ?? "",
      description: category.description ?? "",
      descriptionAr: category.descriptionAr ?? "",
      image: category.image ?? "",
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: CategoryInput) => {
    try {
      const res = await fetch(
        editing ? `/api/categories/${editing.id}` : "/api/categories",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.name,
            nameAr: values.nameAr || undefined,
            description: values.description,
            descriptionAr: values.descriptionAr || undefined,
            image: values.image || undefined,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? t("admin.somethingWentWrong"));
        return;
      }

      toast.success(editing ? t("admin.categoryUpdated") : t("admin.categoryCreated"));
      setDialogOpen(false);
      await load();
      router.refresh();
    } catch {
      toast.error(t("admin.somethingWentWrong"));
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      const res = await fetch(`/api/categories/${toDelete.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? t("admin.failedDeleteCategory"));
        setToDelete(null);
        return;
      }

      toast.success(t("admin.categoryDeleted"));
      setToDelete(null);
      await load();
      router.refresh();
    } catch {
      toast.error(t("admin.somethingWentWrong"));
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("admin.categories")}
          </h1>
          <p className="text-muted-foreground text-sm">
            {t("admin.categoriesDescription")}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus /> {t("admin.newCategory")}
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> {t("admin.loadingCategories")}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("admin.name")}</TableHead>
                  <TableHead>{t("admin.slug")}</TableHead>
                  <TableHead>{t("admin.description")}</TableHead>
                  <TableHead className="text-center">{t("admin.products")}</TableHead>
                  <TableHead className="text-end">{t("admin.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-11 shrink-0 overflow-hidden rounded-md">
                          <ProductImage src={category.image} alt={category.name} />
                        </div>
                        <span className="font-medium">
                          {localized(locale, category.name, category.nameAr)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {category.slug}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-xs truncate">
                      {localized(locale, category.description ?? "", category.descriptionAr) || "—"}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={category.productCount > 0 ? "default" : "secondary"}>
                        {category.productCount}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                          <Pencil /> {t("common.edit")}
                        </Button>
                        <AlertDialog
                          open={toDelete?.id === category.id}
                          onOpenChange={(open) => !open && setToDelete(null)}
                        >
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => setToDelete(category)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                {t("admin.deleteCategoryConfirm", { name: toDelete?.name ?? "" })}
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                {t("admin.deleteCategoryDescription")}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-destructive text-white hover:bg-destructive/90"
                              >
                                {t("common.delete")}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {categories.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-muted-foreground py-12 text-center">
                      {t("admin.noCategoriesYet")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? t("admin.editCategory") : t("admin.newCategory")}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? t("admin.updatingCategory", { name: editing.name })
                : t("admin.newCategoryDescription")}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("admin.name")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("admin.categoryNamePlaceholder")} {...field} />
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
                        placeholder={t("admin.arabicNamePlaceholder")}
                        dir="rtl"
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
                      <Textarea rows={3} placeholder={t("admin.categoryDescriptionPlaceholder")} {...field} />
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
                        rows={3}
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
                    <FormDescription>{t("admin.coverImageHint")}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit">
                  {editing ? t("common.save") : t("admin.createCategory")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}