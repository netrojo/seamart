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
      <div className="flex aspect-square items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground">
        <Package className="size-16" />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-card">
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
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-all",
                index === active
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                  : "opacity-80 hover:opacity-100",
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
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}