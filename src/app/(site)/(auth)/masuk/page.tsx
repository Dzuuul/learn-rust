import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthPage } from "@/features/auth/components/auth-page";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <AuthPage title="Masuk" description="Lanjutkan belajar dari pelajaran terakhirmu.">
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </AuthPage>
  );
}
