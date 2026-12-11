import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthPage } from "@/features/auth/components/auth-page";
import { SocialLogin } from "@/features/auth/components/social-login";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <AuthPage
      title="Buat akun"
      description="Akun dipakai untuk menyimpan pelajaran yang selesai, hasil latihan, dan skor kuis."
    >
      <Suspense>
        <SocialLogin />
      </Suspense>
      <Suspense>
        <AuthForm mode="register" />
      </Suspense>
    </AuthPage>
  );
}
