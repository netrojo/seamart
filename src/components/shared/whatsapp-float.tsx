"use client";

import { MessageCircle } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";

export function WhatsAppFloat() {
  const { t } = useLocale();

  return (
    <a
      href="https://wa.me/201080683081"
      target="_blank"
      rel="noreferrer"
      aria-label={t("footer.whatsappCta")}
      className="fixed bottom-5 end-5 z-30 flex size-12 items-center justify-center rounded-full bg-[#25d366] text-[#0b2e18] shadow-[0_10px_25px_-8px_rgba(37,211,102,0.7)] transition-transform hover:scale-105 sm:bottom-6 sm:end-6"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
