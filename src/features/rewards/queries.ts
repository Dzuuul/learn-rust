import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { dailyActivity, exerciseSubmissions, lessonProgress, quizAttempts } from "@/db/schema";
import {
  getModuleExercises,
  getModuleLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import { dayInTimeZone } from "@/features/progress/lib/streak";
import { type BadgeId, earnedBadges } from "./lib/badges";
import { type RankStatus, rankFor } from "./lib/ranks";
import { type CatalogModule, type LearnerActivity, totalXp, weekStart, xpEvents } from "./lib/xp";

/** Modul terbit beserta isinya, sebagai dasar menilai modul tuntas. */
export function getRewardCatalog(): CatalogModule[] {
  return getPublishedModules().map((m) => ({
    id: m.id,
    courseSlug: m.courseSlug,
    lessonIds: getModuleLessons(m.id).map((lesson) => lesson.id),
    exerciseIds: getModuleExercises(m.id).map((exercise) => exercise.id),
    hasQuiz: m.quiz.length > 0,
  }));
}

export async function getLearnerActivity(userId: string): Promise<LearnerActivity> {
  const db = getDb();
  const [lessons, submissions, quizzes, days] = await Promise.all([
    db
      .select({ lessonId: lessonProgress.lessonId, completedAt: lessonProgress.completedAt })
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, userId)),
    db
      .select({
        exerciseId: exerciseSubmissions.exerciseId,
        passed: exerciseSubmissions.passed,
        createdAt: exerciseSubmissions.createdAt,
      })
      .from(exerciseSubmissions)
      .where(eq(exerciseSubmissions.userId, userId)),
    db
      .select({
        moduleId: quizAttempts.moduleId,
        score: quizAttempts.score,
        total: quizAttempts.total,
        createdAt: quizAttempts.createdAt,
      })
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, userId)),
    db.select({ day: dailyActivity.day }).from(dailyActivity).where(eq(dailyActivity.userId, userId)),
  ]);
  return { lessons, submissions, quizzes, activeDays: days.map((d) => d.day) };
}

export type RewardSummary = {
  xp: number;
  weeklyXp: number;
  rank: RankStatus;
  badges: BadgeId[];
};

export function summarizeRewards(
  activity: LearnerActivity,
  today: string = dayInTimeZone(),
): RewardSummary {
  const modules = getRewardCatalog();
  const events = xpEvents(activity, modules);
  const xp = totalXp(events);
  return {
    xp,
    weeklyXp: totalXp(events, weekStart(today)),
    rank: rankFor(xp),
    badges: earnedBadges(events, activity, modules),
  };
}

export async function getRewardSummary(userId: string): Promise<RewardSummary> {
  return summarizeRewards(await getLearnerActivity(userId));
}
