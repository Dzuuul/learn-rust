import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getCurrentUser } from "../session";
import { DEFAULT_AFTER_LOGIN } from "../paths";

async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect(DEFAULT_AFTER_LOGIN);
  return null;
}

export function AuthPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16 sm:py-24">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 mb-8 text-muted-foreground">{description}</p>
      {children}
    </div>
  );
}
