import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/features/auth/session";
import {
  getExercise,
  getLessonById,
  getModuleExercises,
  getModuleLessons,
  getPublishedLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import { lessonHref, moduleHref } from "@/features/curriculum/paths";
import { currentStreak, dayInTimeZone } from "../lib/streak";
import { firstUnfinished, overallPercent, summarizeModule } from "../lib/summary";
import { getLearnerProgress, getRecentSubmissions } from "../queries";
import { ProgressBar } from "./progress-bar";

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export async function Dashboard() {
  const user = await requireUser("/dashboard");
  const [progress, submissions] = await Promise.all([
    getLearnerProgress(user.id),
    getRecentSubmissions(user.id),
  ]);

  const modules = getPublishedModules().map((m) =>
    summarizeModule(
      {
        slug: m.slug,
        title: m.title,
        lessonIds: getModuleLessons(m.slug).map((l) => l.id),
        exerciseIds: getModuleExercises(m.slug).map((e) => e.id),
      },
      progress.completedLessons,
      progress.passedExercises,
    ),
  );
  const lessonsDone = modules.reduce((sum, m) => sum + m.lessonsDone, 0);
  const lessonsTotal = modules.reduce((sum, m) => sum + m.lessonsTotal, 0);
  const exercisesDone = modules.reduce((sum, m) => sum + m.exercisesDone, 0);
  const exercisesTotal = modules.reduce((sum, m) => sum + m.exercisesTotal, 0);
  const streak = currentStreak(progress.activeDays, dayInTimeZone());
  const nextLessonId = firstUnfinished(
    getPublishedLessons().map((l) => l.id),
    progress.completedLessons,
  );
  const nextLesson = nextLessonId ? getLessonById(nextLessonId) : undefined;

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Halo, {user.name}</h1>
        <p className="mt-2 text-muted-foreground">
          {streak > 0
            ? `Kamu sudah belajar ${streak} hari berturut-turut.`
            : "Selesaikan satu pelajaran hari ini untuk memulai streak."}
        </p>
      </header>

      {nextLesson ? (
        <section className="flex flex-col gap-4 rounded-lg border bg-card p-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">
              {lessonsDone === 0 ? "Mulai dari sini" : "Lanjutkan belajar"}
            </p>
            <p className="text-lg font-bold">{nextLesson.title}</p>
            <p className="text-sm text-muted-foreground">{nextLesson.description}</p>
          </div>
          <Button asChild size="lg">
            <Link href={lessonHref(nextLesson.id)}>Buka pelajaran</Link>
          </Button>
        </section>
      ) : (
        <section className="rounded-lg border bg-card p-5">
          <p className="font-bold">Semua pelajaran yang tersedia sudah kamu selesaikan.</p>
          <p className="text-sm text-muted-foreground">Modul berikutnya sedang disiapkan.</p>
        </section>
      )}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
        <Stat label="Progres keseluruhan" value={`${overallPercent(modules)}%`} />
        <Stat label="Pelajaran selesai" value={`${lessonsDone}/${lessonsTotal}`} />
        <Stat label="Latihan lulus" value={`${exercisesDone}/${exercisesTotal}`} />
        <Stat label="Streak" value={`${streak} hari`} />
      </dl>

      <section aria-labelledby="progres-modul">
        <h2 id="progres-modul" className="text-xl font-bold">
          Progres per modul
        </h2>
        <ul className="mt-4 divide-y border-y">
          {modules.map((m) => {
            const quiz = progress.bestQuizScores.get(m.slug);
            return (
              <li
                key={m.slug}
                className="grid gap-2 py-4 sm:grid-cols-[1fr_12rem] sm:items-center sm:gap-6"
              >
                <div>
                  <Link href={moduleHref(m.slug)} className="font-semibold hover:underline">
                    {m.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {m.lessonsDone}/{m.lessonsTotal} pelajaran, {m.exercisesDone}/{m.exercisesTotal}{" "}
                    latihan
                    {quiz ? `, kuis ${quiz.score}/${quiz.total}` : ""}
                  </p>
                </div>
                <ProgressBar percent={m.percent} label={`Progres ${m.title}`} />
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="latihan-terakhir">
        <h2 id="latihan-terakhir" className="text-xl font-bold">
          Latihan terakhir
        </h2>
        {submissions.length === 0 ? (
          <p className="mt-3 text-muted-foreground">
            Belum ada latihan yang diperiksa. Latihan ada di bagian bawah setiap pelajaran.
          </p>
        ) : (
          <ul className="mt-4 divide-y border-y">
            {submissions.map((s) => {
              const exercise = getExercise(s.exerciseId);
              return (
                <li
                  key={`${s.exerciseId}-${s.createdAt.toISOString()}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"
                >
                  <span
                    className={
                      s.passed ? "font-semibold text-verdigris" : "font-semibold text-oxide"
                    }
                  >
                    {s.passed ? "Lulus" : "Belum lulus"}
                  </span>
                  {exercise ? (
                    <Link href={lessonHref(exercise.lessonId)} className="flex-1 hover:underline">
                      {exercise.title}
                    </Link>
                  ) : (
                    <span className="flex-1">{s.exerciseId}</span>
                  )}
                  <time
                    className="text-sm text-muted-foreground"
                    dateTime={s.createdAt.toISOString()}
                  >
                    {dateFormat.format(s.createdAt)}
                  </time>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background px-4 py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
      <div className="h-24 animate-pulse rounded-lg bg-muted" />
      <div className="h-20 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}
