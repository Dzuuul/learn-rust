import { dayInTimeZone } from "@/features/progress/lib/streak";

/** Poin per kejadian. Skor selalu dihitung ulang dari data progres, jadi angka ini aman diubah. */
export const XP = {
  lesson: 10,
  exercise: 30,
  firstTry: 10,
  quizCorrect: 5,
  module: 50,
  activeDay: 5,
} as const;

/** Bagian kuis yang harus benar agar modul dianggap tuntas. */
export const MODULE_QUIZ_PASS = 0.8;

export type XpKind = "lesson" | "exercise" | "first-try" | "quiz" | "module" | "active-day";

/** Satu perolehan XP. `day` = tanggal "YYYY-MM-DD" (zona waktu aplikasi) saat XP didapat. */
export type XpEvent = { kind: XpKind; ref: string; points: number; day: string };

export type LearnerActivity = {
  lessons: { lessonId: string; completedAt: Date }[];
  submissions: { exerciseId: string; passed: boolean; createdAt: Date }[];
  quizzes: { moduleId: string; score: number; total: number; createdAt: Date }[];
  activeDays: string[];
};

/** Modul terbit beserta isinya: dasar untuk menilai kapan sebuah modul tuntas. */
export type CatalogModule = {
  id: string;
  courseSlug: string;
  lessonIds: string[];
  exerciseIds: string[];
  hasQuiz: boolean;
};

const byTime = <T extends { createdAt: Date }>(a: T, b: T) =>
  a.createdAt.getTime() - b.createdAt.getTime();

/**
 * Semua perolehan XP seorang pelajar, diturunkan dari data progresnya.
 * Hanya penyelesaian pertama yang dihitung dan kuis memakai skor terbaik,
 * jadi mengulang aksi yang sama tidak menambah skor.
 */
export function xpEvents(activity: LearnerActivity, modules: CatalogModule[]): XpEvent[] {
  const knownLessons = new Set(modules.flatMap((m) => m.lessonIds));
  const knownExercises = new Set(modules.flatMap((m) => m.exerciseIds));
  const knownModules = new Set(modules.map((m) => m.id));
  const events: XpEvent[] = [];

  const lessonDay = new Map<string, string>();
  for (const { lessonId, completedAt } of activity.lessons) {
    if (!knownLessons.has(lessonId)) continue;
    const day = dayInTimeZone(completedAt);
    lessonDay.set(lessonId, day);
    events.push({ kind: "lesson", ref: lessonId, points: XP.lesson, day });
  }

  const passedDay = new Map<string, string>();
  const attempted = new Set<string>();
  for (const submission of [...activity.submissions].sort(byTime)) {
    const { exerciseId } = submission;
    if (!knownExercises.has(exerciseId)) continue;
    const firstAttempt = !attempted.has(exerciseId);
    attempted.add(exerciseId);
    if (!submission.passed || passedDay.has(exerciseId)) continue;

    const day = dayInTimeZone(submission.createdAt);
    passedDay.set(exerciseId, day);
    events.push({ kind: "exercise", ref: exerciseId, points: XP.exercise, day });
    if (firstAttempt) events.push({ kind: "first-try", ref: exerciseId, points: XP.firstTry, day });
  }

  // Tiap percobaan yang memperbaiki skor terbaik memberi selisihnya, jadi total = skor terbaik × poin.
  const bestScore = new Map<string, number>();
  const quizPassDay = new Map<string, string>();
  for (const attempt of [...activity.quizzes].sort(byTime)) {
    const { moduleId, score, total } = attempt;
    if (!knownModules.has(moduleId)) continue;
    const day = dayInTimeZone(attempt.createdAt);
    const best = bestScore.get(moduleId) ?? 0;
    if (score > best) {
      bestScore.set(moduleId, score);
      events.push({ kind: "quiz", ref: moduleId, points: (score - best) * XP.quizCorrect, day });
    }
    if (total > 0 && score / total >= MODULE_QUIZ_PASS && !quizPassDay.has(moduleId)) {
      quizPassDay.set(moduleId, day);
    }
  }

  for (const courseModule of modules) {
    if (courseModule.lessonIds.length === 0) continue;
    const days = [
      ...courseModule.lessonIds.map((id) => lessonDay.get(id)),
      ...courseModule.exerciseIds.map((id) => passedDay.get(id)),
      ...(courseModule.hasQuiz ? [quizPassDay.get(courseModule.id)] : []),
    ];
    if (!days.every((day): day is string => day !== undefined)) continue;
    const completedOn = days.reduce((latest, day) => (day > latest ? day : latest));
    events.push({ kind: "module", ref: courseModule.id, points: XP.module, day: completedOn });
  }

  for (const day of new Set(activity.activeDays)) {
    events.push({ kind: "active-day", ref: day, points: XP.activeDay, day });
  }

  return events;
}

/** Jumlah XP, atau hanya yang didapat sejak `sinceDay` (inklusif). */
export function totalXp(events: XpEvent[], sinceDay?: string): number {
  return events.reduce((sum, e) => (sinceDay && e.day < sinceDay ? sum : sum + e.points), 0);
}

/** Senin pada pekan yang memuat tanggal "YYYY-MM-DD"; papan peringkat mingguan mulai dari sini. */
export function weekStart(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}
