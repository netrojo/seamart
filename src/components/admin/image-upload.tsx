"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_SIZE = 5 * 1024 * 1024;

interface ImageUploadProps {
  value: string[];
  onChange: (images: string[]) => void;
  max?: number;
}

export function ImageUpload({ value, onChange, max = 8 }: ImageUploadProps) {
  const { t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    if (file.type && !ACCEPTED.includes(file.type)) {
      toast.error(t("admin.fileTypeNotSupported"));
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error(t("admin.fileTooLarge"));
      return;
    }
    if (value.length >= max) {
      toast.error(t("admin.uploadLimit", { max }));
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? t("admin.uploadFailed"));
        return;
      }

      onChange([...value, data.url]);
    } catch {
      toast.error(t("admin.uploadFailedRetry"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {value.map((url) => (
          <div
            key={url}
            className="relative size-24 overflow-hidden rounded-md border"
          >
            <Image src={url} alt={t("admin.productAlt")} fill sizes="96px" className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v !== url))}
              className="bg-black/60 hover:bg-black/80 absolute top-1 end-1 rounded-full p-1 text-white"
              aria-label={t("admin.removeImage")}
            >
              <X className="size-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || value.length >= max}
          className={cn(
            "text-muted-foreground hover:bg-muted flex size-24 flex-col items-center justify-center gap-1 rounded-md border border-dashed",
            (uploading || value.length >= max) && "pointer-events-none opacity-60",
          )}
        >
          {uploading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <ImagePlus className="size-5" />
          )}
          <span className="text-xs">{uploading ? t("admin.uploading") : t("admin.addImage")}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}