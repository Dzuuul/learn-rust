import { longestStreak } from "@/features/progress/lib/streak";
import type { CatalogModule, LearnerActivity, XpEvent } from "./xp";

export const BADGES = {
  "pelajaran-pertama": {
    title: "Langkah pertama",
    description: "Menyelesaikan pelajaran pertama.",
  },
  "latihan-pertama": { title: "Test hijau", description: "Lulus latihan pertama." },
  "kuis-sempurna": {
    title: "Nilai sempurna",
    description: "Menjawab semua soal satu kuis dengan benar.",
  },
  "streak-7": { title: "Seminggu penuh", description: "Belajar 7 hari berturut-turut." },
  "streak-30": { title: "Sebulan penuh", description: "Belajar 30 hari berturut-turut." },
  "modul-tuntas": {
    title: "Modul tuntas",
    description: "Menyelesaikan semua pelajaran, latihan, dan kuis satu modul.",
  },
  "kursus-tuntas": { title: "Kursus tuntas", description: "Menuntaskan semua modul satu kursus." },
} as const;

export type BadgeId = keyof typeof BADGES;

export function earnedBadges(
  events: XpEvent[],
  activity: LearnerActivity,
  modules: CatalogModule[],
): BadgeId[] {
  const kinds = new Set(events.map((e) => e.kind));
  const doneModules = new Set(events.filter((e) => e.kind === "module").map((e) => e.ref));
  const knownModules = new Set(modules.map((m) => m.id));
  const streak = longestStreak(activity.activeDays);

  const modulesByCourse = new Map<string, CatalogModule[]>();
  for (const m of modules)
    modulesByCourse.set(m.courseSlug, [...(modulesByCourse.get(m.courseSlug) ?? []), m]);
  const courseDone = [...modulesByCourse.values()].some((list) =>
    list.every((m) => doneModules.has(m.id)),
  );

  const checks: Record<BadgeId, boolean> = {
    "pelajaran-pertama": kinds.has("lesson"),
    "latihan-pertama": kinds.has("exercise"),
    "kuis-sempurna": activity.quizzes.some(
      (q) => knownModules.has(q.moduleId) && q.total > 0 && q.score === q.total,
    ),
    "streak-7": streak >= 7,
    "streak-30": streak >= 30,
    "modul-tuntas": doneModules.size > 0,
    "kursus-tuntas": courseDone,
  };
  return (Object.keys(BADGES) as BadgeId[]).filter((id) => checks[id]);
}
