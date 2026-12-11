import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/db";
import { account, session, user, verification } from "@/db/schema";
import { socialProviderConfig } from "@/features/auth/social-providers";
import { getEnv } from "@/lib/env";
import { SITE_NAME } from "@/lib/constants";

function createAuth() {
  const env = getEnv();

  return betterAuth({
    appName: SITE_NAME,
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.BETTER_AUTH_URL],
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    // Login Google/GitHub dengan email yang sudah terdaftar lewat kata sandi tidak otomatis
    // digabung: Better Auth hanya menautkan ke akun lokal yang emailnya terverifikasi, dan akun
    // kata sandi di sini tidak diverifikasi. Ini mencegah orang mendaftarkan email korban
    // lebih dulu lalu ikut masuk ke akunnya. Penggunanya diminta masuk dengan kata sandi.
    socialProviders: socialProviderConfig(env),
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let instance: Auth | undefined;

/** Dibuat saat request pertama agar build tidak membutuhkan kredensial. */
export function getAuth(): Auth {
  instance ??= createAuth();
  return instance;
}
