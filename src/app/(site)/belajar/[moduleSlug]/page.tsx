import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getModule, getModuleExercises, getModuleLessons } from "@/features/curriculum/content";
import { lessonHref, quizHref } from "@/features/curriculum/paths";
import { ModuleProgressSummary } from "@/features/progress/components/module-progress-summary";

export async function generateMetadata({
  params,
}: PageProps<"/belajar/[moduleSlug]">): Promise<Metadata> {
  const courseModule = getModule((await params).moduleSlug);
  return courseModule ? { title: courseModule.title, description: courseModule.summary } : {};
}

export default async function ModulePage({ params }: PageProps<"/belajar/[moduleSlug]">) {
  const { moduleSlug } = await params;
  const courseModule = getModule(moduleSlug);
  if (!courseModule) notFound();

  const lessons = getModuleLessons(moduleSlug);
  const exercises = getModuleExercises(moduleSlug);
  const isDraft = courseModule.status === "draft";

  return (
    <div className="max-w-3xl">
      <p className="font-semibold text-muted-foreground">Modul {courseModule.order}</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">{courseModule.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{courseModule.summary}</p>

      {isDraft ? (
        <section className="mt-10">
          <p className="rounded-lg border bg-card px-5 py-4">
            Modul ini sedang disiapkan. Berikut rencana pelajarannya:
          </p>
          <ol className="mt-6 list-decimal space-y-2 pl-6">
            {courseModule.outline.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ol>
        </section>
      ) : (
        <>
          <Suspense>
            <ModuleProgressSummary moduleSlug={moduleSlug} />
          </Suspense>

          <section aria-labelledby="daftar-pelajaran" className="mt-10">
            <h2 id="daftar-pelajaran" className="text-xl font-bold">
              Pelajaran
            </h2>
            <ol className="mt-4 divide-y border-y">
              {lessons.map((lesson) => {
                const exerciseCount = exercises.filter((e) => e.lessonId === lesson.id).length;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={lessonHref(lesson.id)}
                      className="grid grid-cols-[2rem_1fr] gap-3 px-2 py-4 hover:bg-card"
                    >
                      <span className="pt-0.5 text-right text-muted-foreground tabular-nums">
                        {lesson.order}
                      </span>
                      <span>
                        <span className="block font-semibold">{lesson.title}</span>
                        <span className="block text-[0.95rem] text-muted-foreground">
                          {lesson.description}
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {lesson.duration} menit{exerciseCount > 0 && `, ${exerciseCount} latihan`}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="mt-8 flex flex-wrap gap-2">
            {lessons[0] && (
              <Button asChild size="lg">
                <Link href={lessonHref(lessons[0].id)}>Mulai modul ini</Link>
              </Button>
            )}
            {courseModule.quiz.length > 0 && (
              <Button asChild size="lg" variant="outline">
                <Link href={quizHref(moduleSlug)}>Kerjakan kuis</Link>
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
