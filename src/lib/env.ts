import { z } from "zod";

/** Kosong atau tidak ada sama-sama berarti belum diatur. */
const optionalSecret = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const envSchema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET minimal 32 karakter"),
  BETTER_AUTH_URL: z.url(),
  RUST_PLAYGROUND_URL: z.url().default("https://play.rust-lang.org"),
  // Login pihak ketiga. Provider hanya aktif jika ID dan secret-nya sama-sama diisi.
  GOOGLE_CLIENT_ID: optionalSecret,
  GOOGLE_CLIENT_SECRET: optionalSecret,
  GITHUB_CLIENT_ID: optionalSecret,
  GITHUB_CLIENT_SECRET: optionalSecret,
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

/**
 * Dibaca saat dipakai (bukan saat modul di-import) agar `next build`
 * tetap jalan tanpa kredensial produksi.
 */
export function getEnv(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Environment variable tidak valid:\n${issues.join("\n")}`);
  }

  cached = parsed.data;
  return cached;
}
