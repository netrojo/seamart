import type { Metadata } from "next";
import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";
import { getTranslate } from "@/lib/i18n/get-t";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslate();
  return {
    title: t("meta.createAccountTitle"),
    description: t("meta.createAccountDescription"),
  };
}

export default async function RegisterPage() {
  const { t } = await getTranslate();
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-16 sm:px-6">
      <p className="kicker text-primary">{t("auth.newHere")}</p>
      <h1 className="font-display mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
        {t("auth.createTitle")}
      </h1>
      <div className="mt-8 w-full max-w-md">
        <RegisterForm />
      </div>
      <p className="text-muted-foreground mt-6 text-sm">
        {t("auth.haveAccount")}{" "}
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          {t("auth.signInLink")}
        </Link>
      </p>
    </div>
  );
}