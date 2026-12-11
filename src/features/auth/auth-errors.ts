const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email atau kata sandi salah.",
  USER_ALREADY_EXISTS: "Email ini sudah terdaftar. Silakan masuk.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Email ini sudah terdaftar. Silakan masuk.",
  PASSWORD_TOO_SHORT: "Kata sandi minimal 8 karakter.",
  PASSWORD_TOO_LONG: "Kata sandi maksimal 128 karakter.",
  INVALID_EMAIL: "Format email tidak valid.",
};

/** Kode `?error=` yang dikirim Better Auth setelah login Google/GitHub gagal. */
const OAUTH_MESSAGES: Record<string, string> = {
  account_not_linked:
    "Email ini sudah terdaftar dengan kata sandi. Masuk dengan email dan kata sandimu.",
  unable_to_link_account:
    "Email ini sudah terdaftar dengan kata sandi. Masuk dengan email dan kata sandimu.",
  email_not_found: "Akun itu tidak membagikan alamat email. Coba cara masuk yang lain.",
  email_not_verified: "Email di akun itu belum diverifikasi. Coba cara masuk yang lain.",
  access_denied: "Izin login dibatalkan. Coba lagi kapan saja.",
};

export function oauthErrorMessage(code: string): string {
  return OAUTH_MESSAGES[code.replaceAll(" ", "_")] ?? "Login lewat akun luar gagal. Coba lagi.";
}

export function authErrorMessage(error: { code?: string; status?: number } | null): string {
  if (error?.status === 429) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  return (error?.code && MESSAGES[error.code]) ?? "Terjadi kesalahan. Coba lagi.";
}
