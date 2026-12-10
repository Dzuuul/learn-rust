import "server-only";
import { and, desc, eq, max } from "drizzle-orm";
import { getDb } from "@/db";
import { dailyActivity, exerciseSubmissions, lessonProgress, quizAttempts } from "@/db/schema";

export type LearnerProgress = {
  completedLessons: Set<string>;
  passedExercises: Set<string>;
  bestQuizScores: Map<string, { score: number; total: number }>;
  activeDays: string[];
};

export async function getLearnerProgress(userId: string): Promise<LearnerProgress> {
  const db = getDb();

  const [lessons, exercises, quizzes, days] = await Promise.all([
    db
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, userId)),
    db
      .selectDistinct({ exerciseId: exerciseSubmissions.exerciseId })
      .from(exerciseSubmissions)
      .where(and(eq(exerciseSubmissions.userId, userId), eq(exerciseSubmissions.passed, true))),
    db
      .select({
        moduleId: quizAttempts.moduleId,
        score: max(quizAttempts.score),
        total: max(quizAttempts.total),
      })
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, userId))
      .groupBy(quizAttempts.moduleId),
    db
      .select({ day: dailyActivity.day })
      .from(dailyActivity)
      .where(eq(dailyActivity.userId, userId))
      .orderBy(desc(dailyActivity.day))
      .limit(400),
  ]);

  return {
    completedLessons: new Set(lessons.map((l) => l.lessonId)),
    passedExercises: new Set(exercises.map((e) => e.exerciseId)),
    bestQuizScores: new Map(
      quizzes.map((q) => [q.moduleId, { score: q.score ?? 0, total: q.total ?? 0 }]),
    ),
    activeDays: days.map((d) => d.day),
  };
}

export async function getCompletedLessonIds(userId: string): Promise<string[]> {
  const rows = await getDb()
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));
  return rows.map((r) => r.lessonId);
}

export async function isLessonCompleted(userId: string, lessonId: string): Promise<boolean> {
  const rows = await getDb()
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);
  return rows.length > 0;
}

export async function getRecentSubmissions(userId: string, limit = 5) {
  return getDb()
    .select({
      exerciseId: exerciseSubmissions.exerciseId,
      passed: exerciseSubmissions.passed,
      createdAt: exerciseSubmissions.createdAt,
    })
    .from(exerciseSubmissions)
    .where(eq(exerciseSubmissions.userId, userId))
    .orderBy(desc(exerciseSubmissions.createdAt))
    .limit(limit);
}
