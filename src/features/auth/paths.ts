export const RETURN_TO_PARAM = "kembali";
export const DEFAULT_AFTER_LOGIN = "/dashboard";

export function loginHref(returnTo?: string): string {
  if (!returnTo) return "/masuk";
  return `/masuk?${RETURN_TO_PARAM}=${encodeURIComponent(returnTo)}`;
}

/** Hanya izinkan path internal agar tidak bisa dipakai untuk open redirect. */
export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return DEFAULT_AFTER_LOGIN;
  return value;
}
