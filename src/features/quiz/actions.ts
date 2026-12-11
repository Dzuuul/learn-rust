"use server";

import { z } from "zod";
import { getDb } from "@/db";
import { quizAttempts } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { getModuleById } from "@/features/curriculum/content";
import { recordActivity } from "@/features/progress/record-activity";
import type { ActionResult } from "@/lib/action-result";
import { gradeQuiz, type QuizGrade } from "./lib/grade";

const answersSchema = z.array(z.number().int().min(0).max(10));

/** Kunci jawaban hanya ada di server; browser hanya menerima hasil penilaian. */
export async function submitQuiz(
  moduleId: string,
  answers: number[],
): Promise<ActionResult<QuizGrade>> {
  const courseModule = getModuleById(moduleId);
  if (!courseModule || courseModule.quiz.length === 0) {
    return { ok: false, error: "Kuis tidak ditemukan." };
  }

  const parsed = answersSchema.length(courseModule.quiz.length).safeParse(answers);
  if (!parsed.success) return { ok: false, error: "Jawab semua pertanyaan terlebih dahulu." };

  const grade = gradeQuiz(courseModule.quiz, parsed.data);

  const user = await getCurrentUser();
  if (user) {
    await getDb().insert(quizAttempts).values({
      userId: user.id,
      moduleId: courseModule.id,
      score: grade.score,
      total: grade.total,
      answers: parsed.data,
    });
    await recordActivity(user.id);
  }

  return { ok: true, data: grade };
}
