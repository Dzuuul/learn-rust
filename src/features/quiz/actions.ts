"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { quizAttempts } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { getModuleById } from "@/features/curriculum/content";
import { recordActivity } from "@/features/progress/record-activity";
import type { RewardGain } from "@/features/rewards/lib/gain";
import { trackReward } from "@/features/rewards/queries";
import type { ActionResult } from "@/lib/action-result";
import { gradeQuiz, type QuizGrade } from "./lib/grade";

const answersSchema = z.array(z.number().int().min(0).max(10));

/** Kunci jawaban hanya ada di server; browser hanya menerima hasil penilaian. */
export async function submitQuiz(
  moduleId: string,
  answers: number[],
): Promise<ActionResult<QuizGrade & { reward: RewardGain | null }>> {
  const courseModule = getModuleById(moduleId);
  if (!courseModule || courseModule.quiz.length === 0) {
    return { ok: false, error: "Kuis tidak ditemukan." };
  }

  const parsed = answersSchema.length(courseModule.quiz.length).safeParse(answers);
  if (!parsed.success) return { ok: false, error: "Jawab semua pertanyaan terlebih dahulu." };

  const grade = gradeQuiz(courseModule.quiz, parsed.data);

  const user = await getCurrentUser();
  let reward: RewardGain | null = null;
  if (user) {
    reward = await trackReward(user.id, async () => {
      await getDb().insert(quizAttempts).values({
        userId: user.id,
        moduleId: courseModule.id,
        score: grade.score,
        total: grade.total,
        answers: parsed.data,
      });
      await recordActivity(user.id);
    });
    // Chip XP di header ikut diperbarui.
    if (reward.gained > 0) refresh();
  }

  return { ok: true, data: { ...grade, reward } };
}
