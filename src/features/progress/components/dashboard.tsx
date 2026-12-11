import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/features/auth/session";
import {
  getCourses,
  getExercise,
  getLessonById,
  getModuleExercises,
  getModuleLessons,
  getPublishedLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import { lessonHref, moduleHref } from "@/features/curriculum/paths";
import { CountUp } from "@/features/motion/components/count-up";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Magnetic } from "@/features/motion/components/magnetic";
import { Reveal } from "@/features/motion/components/reveal";
import { BadgeGrid } from "@/features/rewards/components/badge-grid";
import { RankCard } from "@/features/rewards/components/rank-card";
import { getViewerRewards } from "@/features/rewards/queries";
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
  const [progress, submissions, rewards] = await Promise.all([
    getLearnerProgress(user.id),
    getRecentSubmissions(user.id),
    getViewerRewards(user.id),
  ]);

  // `slug` di ringkasan berisi ID modul ("rust/ownership"), kunci yang sama dengan kuis.
  const modules = getPublishedModules().map((m) => ({
    courseSlug: m.courseSlug,
    ...summarizeModule(
      {
        slug: m.id,
        title: m.title,
        lessonIds: getModuleLessons(m.id).map((l) => l.id),
        exerciseIds: getModuleExercises(m.id).map((e) => e.id),
      },
      progress.completedLessons,
      progress.passedExercises,
    ),
  }));
  const courses = getCourses().filter((c) => modules.some((m) => m.courseSlug === c.slug));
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
        <KineticText
          text={`Halo, ${user.name}`}
          className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
        />
        <p className="animate-line-in mt-3 text-lg text-muted-foreground [--i:6]">
          {streak > 0
            ? `Kamu sudah belajar ${streak} hari berturut-turut.`
            : "Selesaikan satu pelajaran hari ini untuk memulai streak."}
        </p>
      </header>

      {nextLesson ? (
        <section className="animate-line-in flex -rotate-[0.6deg] flex-col gap-4 rounded-2xl bg-flare p-6 text-flare-foreground shadow-[0_24px_48px_-28px_rgb(14_24_56/0.6)] [--i:8] sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="font-semibold">
              {lessonsDone === 0 ? "Mulai dari sini" : "Lanjutkan belajar"}
            </p>
            <p className="font-display text-3xl leading-tight font-extrabold">{nextLesson.title}</p>
            <p className="mt-1 opacity-80">{nextLesson.description}</p>
          </div>
          <Magnetic>
            <Button
              asChild
              size="lg"
              className="h-12 bg-night px-6 text-base text-night-foreground hover:bg-night/85"
            >
              <Link href={lessonHref(nextLesson.id)}>Buka pelajaran</Link>
            </Button>
          </Magnetic>
        </section>
      ) : (
        <section className="rounded-lg border bg-card p-5">
          <p className="font-bold">Semua pelajaran yang tersedia sudah kamu selesaikan.</p>
          <p className="text-sm text-muted-foreground">Modul berikutnya sedang disiapkan.</p>
        </section>
      )}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border-2 border-foreground/15 bg-foreground/15 sm:grid-cols-4">
        <Stat label="Progres keseluruhan">
          <CountUp value={overallPercent(modules)} suffix="%" />
        </Stat>
        <Stat label="Pelajaran selesai">
          <CountUp value={lessonsDone} />/{lessonsTotal}
        </Stat>
        <Stat label="Latihan lulus">
          <CountUp value={exercisesDone} />/{exercisesTotal}
        </Stat>
        <Stat label="Streak">
          <CountUp value={streak} suffix=" hari" />
        </Stat>
      </dl>

      <section aria-labelledby="skor" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="skor" className="font-display text-3xl font-extrabold">
            Skor dan lencana
          </h2>
          <Link href="/peringkat" className="font-semibold underline underline-offset-4">
            Lihat papan peringkat
          </Link>
        </div>
        <RankCard rewards={rewards} />
        <BadgeGrid earned={rewards.badges} />
      </section>

      {courses.map((course) => (
        <section key={course.slug} aria-labelledby={`progres-${course.slug}`}>
          <h2 id={`progres-${course.slug}`} className="font-display text-3xl font-extrabold">
            Progres kursus {course.title}
          </h2>
          <Reveal stagger={0.05}>
            <ul className="mt-4 divide-y border-y">
              {modules
                .filter((m) => m.courseSlug === course.slug)
                .map((m) => {
                  const quiz = progress.bestQuizScores.get(m.slug);
                  return (
                    <li
                      key={m.slug}
                      data-reveal="slide"
                      className="grid gap-2 py-4 sm:grid-cols-[1fr_12rem] sm:items-center sm:gap-6"
                    >
                      <div>
                        <Link href={moduleHref(m.slug)} className="font-semibold hover:underline">
                          {m.title}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {m.lessonsDone}/{m.lessonsTotal} pelajaran, {m.exercisesDone}/
                          {m.exercisesTotal} latihan
                          {quiz ? `, kuis ${quiz.score}/${quiz.total}` : ""}
                        </p>
                      </div>
                      <ProgressBar percent={m.percent} label={`Progres ${m.title}`} />
                    </li>
                  );
                })}
            </ul>
          </Reveal>
        </section>
      ))}

      <section aria-labelledby="latihan-terakhir">
        <h2 id="latihan-terakhir" className="font-display text-3xl font-extrabold">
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

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-background px-4 py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-4xl font-extrabold tabular-nums">{children}</dd>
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
