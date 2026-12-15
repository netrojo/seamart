"use client";

import { useState } from "react";
import Image from "next/image";
import { Package } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const { t } = useLocale();
  const current = images.length > 0 ? images[active % images.length] : null;

  if (!current) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
        <Package className="size-16" />
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          src={current}
          alt={name}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "relative aspect-square w-[68px] shrink-0 overflow-hidden rounded-lg border bg-muted transition-all",
                index === active
                  ? "border-primary ring-1 ring-primary"
                  : "border-border opacity-70 hover:opacity-100",
              )}
              aria-label={t("productDetail.viewImage", {
                index: String(index + 1),
                name,
              })}
            >
              <Image
                src={image}
                alt={`${name} ${index + 1}`}
                fill
                sizes="68px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
