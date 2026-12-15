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
    <div className="container-x flex flex-col items-center py-12 sm:py-16">
      <p className="kicker">
        <span className="h-px w-6 bg-primary" />
        {t("auth.newHere")}
      </p>
      <h1 className="font-display mt-2.5 text-center text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {t("auth.createTitle")}
      </h1>
      <div className="mt-7 w-full max-w-md">
        <RegisterForm />
      </div>
      <p className="text-muted-foreground mt-6 text-sm">
        {t("auth.haveAccount")}{" "}
        <Link href="/login" className="font-bold text-primary underline-offset-4 hover:underline">
          {t("auth.signInLink")}
        </Link>
      </p>
    </div>
  );
}
