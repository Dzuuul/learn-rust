"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { lessonProgress } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { getLessonById } from "@/features/curriculum/content";
import type { ActionResult } from "@/lib/action-result";
import { recordActivity } from "./record-activity";

export async function setLessonCompleted(
  lessonId: string,
  completed: boolean,
): Promise<ActionResult<{ completed: boolean }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Masuk dulu agar progres belajarmu tersimpan." };
  if (!getLessonById(lessonId)) return { ok: false, error: "Pelajaran tidak ditemukan." };

  const db = getDb();
  if (completed) {
    await db.insert(lessonProgress).values({ userId: user.id, lessonId }).onConflictDoNothing();
    await recordActivity(user.id);
  } else {
    await db
      .delete(lessonProgress)
      .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, lessonId)));
  }

  refresh();
  return { ok: true, data: { completed } };
}
