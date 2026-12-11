"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "../auth-client";
import { authErrorMessage, oauthErrorMessage } from "../auth-errors";
import { RETURN_TO_PARAM, safeReturnTo } from "../paths";

type Mode = "login" | "register";

const COPY: Record<
  Mode,
  { submit: string; pending: string; switchText: string; switchLink: string; switchHref: string }
> = {
  login: {
    submit: "Masuk",
    pending: "Memeriksa…",
    switchText: "Belum punya akun?",
    switchLink: "Daftar",
    switchHref: "/daftar",
  },
  register: {
    submit: "Buat akun",
    pending: "Membuat akun…",
    switchText: "Sudah punya akun?",
    switchLink: "Masuk",
    switchHref: "/masuk",
  },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get(RETURN_TO_PARAM));
  const oauthError = searchParams.get("error");
  const [error, setError] = useState<string | null>(
    oauthError ? oauthErrorMessage(oauthError) : null,
  );
  const [pending, setPending] = useState(false);
  const copy = COPY[mode];

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setPending(true);
    setError(null);

    const { error: authError } =
      mode === "login"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({
            email,
            password,
            name: String(form.get("name") ?? "").trim(),
          });

    if (authError) {
      setError(authErrorMessage(authError));
      setPending(false);
      return;
    }

    router.replace(returnTo);
    router.refresh();
  }

  const switchHref =
    returnTo === "/dashboard"
      ? copy.switchHref
      : `${copy.switchHref}?${RETURN_TO_PARAM}=${encodeURIComponent(returnTo)}`;

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      {mode === "register" && (
        <Field label="Nama" htmlFor="name">
          <Input id="name" name="name" autoComplete="name" required maxLength={80} />
        </Field>
      )}
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field
        label="Kata sandi"
        htmlFor="password"
        hint={mode === "register" ? "Minimal 8 karakter." : undefined}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={8}
          required
        />
      </Field>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? copy.pending : copy.submit}
      </Button>

      <p className="text-sm text-muted-foreground">
        {copy.switchText}{" "}
        <Link
          href={switchHref}
          className="font-semibold text-foreground underline underline-offset-2"
        >
          {copy.switchLink}
        </Link>
      </p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
