import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck, Truck, Undo2 } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { Wordmark } from "@/components/shared/wordmark";
import { getTranslate } from "@/lib/i18n/get-t";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("meta.signInTitle"),
    description: t("meta.signInDescription"),
  };
}

export default async function LoginPage() {
  const { t } = await getTranslate();
  return (
    <div className="container-x grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
      {/* Brand panel */}
      <div className="relative hidden min-h-[520px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#718479] via-[#8a5a48] to-[#b22222] p-9 text-white lg:flex">
        <div className="surface-grid absolute inset-0 opacity-30" />
        <div className="relative">
          <Wordmark inverted />
        </div>
        <div className="relative">
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            {t("auth.brandPanelTitle")}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
            {t("auth.brandPanelText")}
          </p>
          <ul className="mt-6 space-y-2.5 text-[12.5px] text-white/80">
            {[
              { icon: Truck, label: t("trust.fastShipping") },
              { icon: ShieldCheck, label: t("trust.securePayment") },
              { icon: Undo2, label: t("trust.returns") },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-gold" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <p className="kicker">
          <span className="h-px w-6 bg-primary" />
          {t("auth.welcomeBack")}
        </p>
        <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t("auth.signInTitle")}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">{t("auth.loginHint")}</p>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="rounded-xl border border-border bg-white p-6 text-center text-sm text-muted-foreground">
                {t("auth.loading")}
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>

        <p className="text-muted-foreground mt-6 text-center text-sm">
          {t("auth.noAccount")}{" "}
          <Link
            href="/register"
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            {t("auth.createOne")}
          </Link>
        </p>
      </div>
    </div>
  );
}
