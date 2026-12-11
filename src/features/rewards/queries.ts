import "server-only";
import { eq, inArray } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import {
  dailyActivity,
  exerciseSubmissions,
  leaderboardProfile,
  lessonProgress,
  quizAttempts,
} from "@/db/schema";
import {
  getModuleExercises,
  getModuleLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import { dayInTimeZone } from "@/features/progress/lib/streak";
import { type BadgeId, earnedBadges } from "./lib/badges";
import { type RewardGain, rewardGain } from "./lib/gain";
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

const emptyActivity = (): LearnerActivity => ({
  lessons: [],
  submissions: [],
  quizzes: [],
  activeDays: [],
});

/** Data progres beberapa pelajar sekaligus (empat query, bukan empat per pelajar). */
export async function getLearnerActivities(
  userIds: string[],
): Promise<Map<string, LearnerActivity>> {
  const activities = new Map(userIds.map((id) => [id, emptyActivity()]));
  if (userIds.length === 0) return activities;

  const db = getDb();
  const [lessons, submissions, quizzes, days] = await Promise.all([
    db
      .select({
        userId: lessonProgress.userId,
        lessonId: lessonProgress.lessonId,
        completedAt: lessonProgress.completedAt,
      })
      .from(lessonProgress)
      .where(inArray(lessonProgress.userId, userIds)),
    db
      .select({
        userId: exerciseSubmissions.userId,
        exerciseId: exerciseSubmissions.exerciseId,
        passed: exerciseSubmissions.passed,
        createdAt: exerciseSubmissions.createdAt,
      })
      .from(exerciseSubmissions)
      .where(inArray(exerciseSubmissions.userId, userIds)),
    db
      .select({
        userId: quizAttempts.userId,
        moduleId: quizAttempts.moduleId,
        score: quizAttempts.score,
        total: quizAttempts.total,
        createdAt: quizAttempts.createdAt,
      })
      .from(quizAttempts)
      .where(inArray(quizAttempts.userId, userIds)),
    db
      .select({ userId: dailyActivity.userId, day: dailyActivity.day })
      .from(dailyActivity)
      .where(inArray(dailyActivity.userId, userIds)),
  ]);

  for (const { userId, ...row } of lessons) activities.get(userId)?.lessons.push(row);
  for (const { userId, ...row } of submissions) activities.get(userId)?.submissions.push(row);
  for (const { userId, ...row } of quizzes) activities.get(userId)?.quizzes.push(row);
  for (const { userId, day } of days) activities.get(userId)?.activeDays.push(day);
  return activities;
}

export async function getLearnerActivity(userId: string): Promise<LearnerActivity> {
  return (await getLearnerActivities([userId])).get(userId) ?? emptyActivity();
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
  modules: CatalogModule[] = getRewardCatalog(),
): RewardSummary {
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

/** Versi untuk render: header dan isi halaman berbagi satu hasil per request. */
export const getViewerRewards = cache(getRewardSummary);

/** Menjalankan penulisan progres lalu melaporkan XP, rank, dan lencana yang bertambah karenanya. */
export async function trackReward(userId: string, write: () => Promise<void>): Promise<RewardGain> {
  const before = await getRewardSummary(userId);
  await write();
  return rewardGain(before, await getRewardSummary(userId));
}

export type LeaderboardPeriod = "pekan" | "semua";

export type LeaderboardRow = {
  position: number;
  nickname: string;
  xp: number;
  rankName: string;
  isViewer: boolean;
};

/** Papan peringkat: hanya pelajar yang ikut (opt-in) dan sudah punya XP pada periode itu. */
export async function getLeaderboard(
  period: LeaderboardPeriod,
  viewerId?: string,
  limit = 50,
): Promise<LeaderboardRow[]> {
  const profiles = await getDb()
    .select({ userId: leaderboardProfile.userId, nickname: leaderboardProfile.nickname })
    .from(leaderboardProfile)
    .where(eq(leaderboardProfile.visible, true));
  const activities = await getLearnerActivities(profiles.map((p) => p.userId));
  const today = dayInTimeZone();
  const modules = getRewardCatalog();

  const ranked = profiles
    .map((profile) => {
      const summary = summarizeRewards(
        activities.get(profile.userId) ?? emptyActivity(),
        today,
        modules,
      );
      return {
        nickname: profile.nickname,
        xp: period === "pekan" ? summary.weeklyXp : summary.xp,
        rankName: summary.rank.rank.name,
        isViewer: profile.userId === viewerId,
      };
    })
    .filter((row) => row.xp > 0)
    .sort((a, b) => b.xp - a.xp || a.nickname.localeCompare(b.nickname, "id"))
    .slice(0, limit);

  // XP sama berarti posisi sama (1, 2, 2, 4).
  return ranked.map((row) => ({
    ...row,
    position: ranked.findIndex((other) => other.xp === row.xp) + 1,
  }));
}

export async function getLeaderboardProfile(userId: string) {
  const [profile] = await getDb()
    .select({ nickname: leaderboardProfile.nickname, visible: leaderboardProfile.visible })
    .from(leaderboardProfile)
    .where(eq(leaderboardProfile.userId, userId));
  return profile ?? null;
}
