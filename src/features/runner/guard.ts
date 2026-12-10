import "server-only";
import { headers } from "next/headers";
import { z } from "zod";
import { getCurrentUser } from "@/features/auth/session";
import { RateLimiter } from "./lib/rate-limiter";

export const MAX_CODE_LENGTH = 20_000;

export const codeSchema = z
  .string()
  .trim()
  .min(1, "Kode masih kosong.")
  .max(MAX_CODE_LENGTH, `Kode terlalu panjang (maksimal ${MAX_CODE_LENGTH} karakter).`);

const limiter = new RateLimiter({ limit: 12, windowMs: 60_000 });

/** Kunci rate limit: id pengguna jika login, selain itu alamat IP. */
async function clientKey(): Promise<string> {
  const user = await getCurrentUser();
  if (user) return `user:${user.id}`;

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return `ip:${ip}`;
}

export async function allowExecution(): Promise<boolean> {
  return limiter.consume(await clientKey());
}

export const RATE_LIMIT_MESSAGE = "Terlalu sering menjalankan kode. Tunggu sekitar satu menit.";
