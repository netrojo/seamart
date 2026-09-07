import Image from "next/image";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority = false,
}: ProductImageProps) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex aspect-square items-center justify-center bg-muted text-muted-foreground",
          className,
        )}
      >
        <Package className="size-12" />
      </div>
    );
  }

  return (
    <div className={cn("relative aspect-square overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}