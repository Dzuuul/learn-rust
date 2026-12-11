"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { leaderboardProfile } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import type { ActionResult } from "@/lib/action-result";

const profileSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(3, "Nama panggilan minimal 3 karakter.")
    .max(24, "Nama panggilan maksimal 24 karakter.")
    .regex(
      /^[\p{L}\p{N} _.-]+$/u,
      "Pakai huruf, angka, spasi, titik, garis bawah, atau tanda hubung.",
    ),
  visible: z.boolean(),
});

type LeaderboardProfileInput = z.input<typeof profileSchema>;

/** Kode Postgres untuk pelanggaran unique (nama panggilan sudah dipakai). */
function isUniqueViolation(error: unknown): boolean {
  const code = (e: unknown) => (e as { code?: unknown } | null)?.code;
  return code(error) === "23505" || code((error as { cause?: unknown } | null)?.cause) === "23505";
}

export async function saveLeaderboardProfile(
  input: LeaderboardProfileInput,
): Promise<ActionResult<z.output<typeof profileSchema>>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Masuk dulu untuk ikut papan peringkat." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { nickname, visible } = parsed.data;

  try {
    await getDb()
      .insert(leaderboardProfile)
      .values({ userId: user.id, nickname, visible })
      .onConflictDoUpdate({
        target: leaderboardProfile.userId,
        set: { nickname, visible, updatedAt: new Date() },
      });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "Nama panggilan itu sudah dipakai. Coba yang lain." };
    }
    throw error;
  }

  refresh();
  return { ok: true, data: parsed.data };
}
