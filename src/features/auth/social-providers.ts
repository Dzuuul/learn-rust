import "server-only";
import { getEnv, type Env } from "@/lib/env";

export const SOCIAL_PROVIDERS = ["google", "github"] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

/** Konfigurasi Better Auth untuk provider yang kredensialnya lengkap di environment. */
export function socialProviderConfig(env: Env) {
  const config: Partial<Record<SocialProvider, { clientId: string; clientSecret: string }>> = {};
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    config.google = { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET };
  }
  if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
    config.github = { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET };
  }
  return config;
}

export function enabledSocialProviders(): SocialProvider[] {
  const config = socialProviderConfig(getEnv());
  return SOCIAL_PROVIDERS.filter((provider) => config[provider]);
}
