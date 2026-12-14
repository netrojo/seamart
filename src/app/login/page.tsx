import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-16 sm:px-6">
      <p className="kicker text-primary">{t("auth.welcomeBack")}</p>
      <h1 className="font-display mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
        {t("auth.signInTitle")}
      </h1>
      <div className="mt-8 w-full max-w-md">
        <Suspense
          fallback={
            <Card className="w-full">
              <CardContent className="flex justify-center py-12 text-sm text-muted-foreground">
                {t("auth.loading")}
              </CardContent>
            </Card>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
      <p className="text-muted-foreground mt-6 text-sm">
        {t("auth.noAccount")}{" "}
        <Link href="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
          {t("auth.createOne")}
        </Link>
      </p>
    </div>
  );
}