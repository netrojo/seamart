import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Seamart account.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-16 sm:px-6">
      <Suspense
        fallback={
          <Card className="mx-auto w-full max-w-md">
            <CardContent className="flex justify-center py-12 text-sm text-muted-foreground">
              Loading…
            </CardContent>
          </Card>
        }
      >
        <LoginForm />
      </Suspense>
      <p className="text-muted-foreground mt-6 text-sm">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-foreground font-medium hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}