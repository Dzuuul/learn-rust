const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email atau kata sandi salah.",
  USER_ALREADY_EXISTS: "Email ini sudah terdaftar. Silakan masuk.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Email ini sudah terdaftar. Silakan masuk.",
  PASSWORD_TOO_SHORT: "Kata sandi minimal 8 karakter.",
  PASSWORD_TOO_LONG: "Kata sandi maksimal 128 karakter.",
  INVALID_EMAIL: "Format email tidak valid.",
};

export function authErrorMessage(error: { code?: string; status?: number } | null): string {
  if (error?.status === 429) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  return (error?.code && MESSAGES[error.code]) ?? "Terjadi kesalahan. Coba lagi.";
}
