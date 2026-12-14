import type { Metadata } from "next";

import { CategoryManager } from "@/components/admin/category-manager";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getTranslate } from "@/lib/i18n/get-t";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("admin.categories"),
    robots: { index: false, follow: false },
  };
}

export default function AdminCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-8 w-48" />
              <Skeleton className="mt-2 h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <CategoryManager />
    </Suspense>
  );
}