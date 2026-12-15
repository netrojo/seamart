"use client";

import Link from "next/link";
import {
  Clock,
  Heart,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Undo2,
} from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import { Wordmark } from "@/components/shared/wordmark";
import type { MessageKey } from "@/lib/i18n/core";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.9 3.77-3.9 1.09 0 2.24.19 2.24.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.94 8.44-9.94Z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.6 5.82A5.4 5.4 0 0 0 15.6 3h-3v13.2a2.7 2.7 0 1 1-2.7-2.7c.14 0 .28.01.42.03v-3.1a5.8 5.8 0 1 0 5.28 5.77V9.4a8.4 8.4 0 0 0 4.4 1.28V7.6a5.4 5.4 0 0 1-3.4-1.78Z" />
    </svg>
  );
}

const PHONE_DISPLAY = "+20 10 80683081";
const PHONE_HREF = "tel:+201080683081";
const WHATSAPP_HREF = "https://wa.me/201080683081";
const FACEBOOK_HREF = "https://www.facebook.com/share/14VyeGLh4TU/";
const TIKTOK_HREF = "https://www.tiktok.com/@palestinian2024";

export function Footer() {
  const { t } = useLocale();

  const shopLinks: { href: string; label: MessageKey }[] = [
    { href: "/products", label: "nav.allProducts" },
    { href: "/products?sort=featured", label: "nav.featured" },
    { href: "/products?sort=newest", label: "nav.newArrivals" },
    { href: "/products?sale=1", label: "nav.offers" },
    { href: "/bundles", label: "nav.bundles" },
  ];

  const accountLinks: { href: string; label: MessageKey }[] = [
    { href: "/account", label: "header.myAccount" },
    { href: "/account/orders", label: "header.orderHistory" },
    { href: "/cart", label: "header.cart" },
    { href: "/login", label: "header.signIn" },
  ];

  return (
    <footer className="bg-ink text-white">
      {/* Trust strip */}
      <div className="border-b border-white/10">
        <div className="container-x grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {[
            { icon: Truck, title: t("trust.fastShipping"), hint: t("trust.fastShippingHint") },
            { icon: ShieldCheck, title: t("trust.securePayment"), hint: t("trust.securePaymentHint") },
            { icon: Undo2, title: t("trust.returns"), hint: t("trust.returnsHint") },
            { icon: MessageCircle, title: t("trust.support"), hint: t("trust.supportHint") },
          ].map(({ icon: Icon, title, hint }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-gold">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-white">{title}</p>
                <p className="text-[11px] text-white/55">{hint}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        {/* Brand */}
        <div>
          <Wordmark inverted />
          <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-white/60">
            {t("footer.blurb")}
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href={FACEBOOK_HREF}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex size-9 items-center justify-center rounded-lg bg-white/[0.07] text-white/75 transition-colors hover:bg-primary hover:text-white"
            >
              <FacebookIcon className="size-4" />
            </a>
            <a
              href={TIKTOK_HREF}
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
              className="flex size-9 items-center justify-center rounded-lg bg-white/[0.07] text-white/75 transition-colors hover:bg-primary hover:text-white"
            >
              <TikTokIcon className="size-4" />
            </a>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noreferrer"
              aria-label={t("footer.whatsappLabel")}
              className="flex size-9 items-center justify-center rounded-lg bg-[#25d366] text-[#0b2e18] transition-colors hover:brightness-110"
            >
              <MessageCircle className="size-4" />
            </a>
          </div>
        </div>

        {/* Shop */}
        <div>
          <h3 className="text-[13px] font-bold text-white">{t("footer.shopHeading")}</h3>
          <ul className="mt-4 space-y-2.5 text-[13px] text-white/60">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link className="transition-colors hover:text-gold" href={link.href}>
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account */}
        <div>
          <h3 className="text-[13px] font-bold text-white">{t("footer.accountHeading")}</h3>
          <ul className="mt-4 space-y-2.5 text-[13px] text-white/60">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link className="transition-colors hover:text-gold" href={link.href}>
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-[13px] font-bold text-white">{t("footer.contactHeading")}</h3>
          <ul className="mt-4 space-y-3 text-[13px] text-white/60">
            <li>
              <a href={PHONE_HREF} className="flex items-center gap-2.5 transition-colors hover:text-gold">
                <Phone className="size-4 shrink-0 text-primary" />
                <span dir="ltr">{PHONE_DISPLAY}</span>
              </a>
            </li>
            <li>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 transition-colors hover:text-gold"
              >
                <MessageCircle className="size-4 shrink-0 text-[#25d366]" />
                {t("footer.whatsappCta")}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="size-4 shrink-0 text-gold" />
              {t("footer.hours")}
            </li>
            <li className="flex items-center gap-2.5">
              <Truck className="size-4 shrink-0 text-gold" />
              {t("footer.shippingNote")}
            </li>
          </ul>
        </div>
      </div>

      {/* Payments + legal */}
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="me-1 text-[11px] text-white/45">{t("footer.paymentsHeading")}</span>
            {[
              { label: t("footer.paymentVisa"), className: "text-[#1a1f71]" },
              { label: t("footer.paymentMastercard"), className: "text-[#eb001b]" },
              { label: t("footer.paymentMeeza"), className: "text-[#7b1fa2]" },
              { label: t("footer.paymentCod"), className: "text-[#241f1b]" },
            ].map((payment) => (
              <span
                key={payment.label}
                className={`inline-flex h-6 items-center rounded bg-white px-2 text-[10px] font-extrabold ${payment.className}`}
              >
                {payment.label}
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-1 text-[11px] text-white/45 sm:flex-row sm:items-center sm:gap-4">
            <p>{t("footer.rights", { year: String(new Date().getFullYear()) })}</p>
            <span className="hidden h-3 w-px bg-white/15 sm:block" />
            <p className="flex items-center gap-1.5">
              <Heart className="size-3" /> {t("footer.madeWith")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
