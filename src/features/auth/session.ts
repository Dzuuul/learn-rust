import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "@/lib/auth";
import { loginHref } from "./paths";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

/** Data Access Layer: satu-satunya tempat membaca sesi. Hasilnya di-dedupe per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const result = await getAuth().api.getSession({ headers: await headers() });
  if (!result) return null;

  const { id, name, email } = result.user;
  return { id, name, email };
});

export async function requireUser(returnTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(loginHref(returnTo));
  return user;
}
