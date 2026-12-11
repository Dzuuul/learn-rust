import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getModule, getModuleExercises, getModuleLessons } from "@/features/curriculum/content";
import { lessonHref, quizHref } from "@/features/curriculum/paths";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Magnetic } from "@/features/motion/components/magnetic";
import { Reveal } from "@/features/motion/components/reveal";
import { ModuleProgressSummary } from "@/features/progress/components/module-progress-summary";

export async function generateMetadata({
  params,
}: PageProps<"/belajar/[courseSlug]/[moduleSlug]">): Promise<Metadata> {
  const { courseSlug, moduleSlug } = await params;
  const courseModule = getModule(courseSlug, moduleSlug);
  return courseModule ? { title: courseModule.title, description: courseModule.summary } : {};
}

export default async function ModulePage({
  params,
}: PageProps<"/belajar/[courseSlug]/[moduleSlug]">) {
  const { courseSlug, moduleSlug } = await params;
  const courseModule = getModule(courseSlug, moduleSlug);
  if (!courseModule) notFound();

  const lessons = getModuleLessons(courseModule.id);
  const exercises = getModuleExercises(courseModule.id);
  const isDraft = courseModule.status === "draft";

  return (
    <div className="max-w-3xl">
      <div className="relative">
        <span
          aria-hidden
          className="animate-float pointer-events-none absolute -top-4 right-0 font-stencil text-[clamp(6rem,16vw,10rem)] leading-none font-black text-flare/20 select-none"
        >
          {String(courseModule.order).padStart(2, "0")}
        </span>
        <p className="relative font-semibold text-muted-foreground">Modul {courseModule.order}</p>
        <KineticText
          text={courseModule.title}
          className="relative mt-1 max-w-[16ch] font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
        />
        <p className="animate-line-in relative mt-4 max-w-[60ch] text-lg text-muted-foreground [--i:6]">
          {courseModule.summary}
        </p>
      </div>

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
            <ModuleProgressSummary moduleId={courseModule.id} />
          </Suspense>

          <section aria-labelledby="daftar-pelajaran" className="mt-10">
            <h2 id="daftar-pelajaran" className="font-display text-3xl font-extrabold">
              Pelajaran
            </h2>
            <Reveal stagger={0.07}>
              <ol className="mt-4 border-b-2 border-foreground/15">
                {lessons.map((lesson) => {
                  const exerciseCount = exercises.filter((e) => e.lessonId === lesson.id).length;
                  return (
                    <li
                      key={lesson.id}
                      data-reveal="slide"
                      className="border-t-2 border-foreground/15"
                    >
                      <Link
                        href={lessonHref(lesson.id)}
                        className="group grid grid-cols-[2.5rem_1fr] gap-3 py-4 pr-2 transition-[padding,background-color] duration-500 ease-(--ease-out-expo) hover:bg-card hover:pl-3 focus-visible:pl-3"
                      >
                        <span className="pt-0.5 text-right font-stencil text-2xl leading-none font-black text-flare tabular-nums transition-[rotate] duration-500 ease-(--ease-back) group-hover:-rotate-12">
                          {lesson.order}
                        </span>
                        <span>
                          <span className="block font-display text-[1.4rem] leading-tight font-bold">
                            {lesson.title}
                          </span>
                          <span className="block text-[0.95rem] text-muted-foreground">
                            {lesson.description}
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {lesson.duration} menit
                            {exerciseCount > 0 && `, ${exerciseCount} latihan`}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </Reveal>
          </section>

          <div className="mt-8 flex flex-wrap gap-2">
            {lessons[0] && (
              <Magnetic>
                <Button asChild size="lg">
                  <Link href={lessonHref(lessons[0].id)}>Mulai modul ini</Link>
                </Button>
              </Magnetic>
            )}
            {courseModule.quiz.length > 0 && (
              <Button asChild size="lg" variant="outline">
                <Link href={quizHref(courseModule.id)}>Kerjakan kuis</Link>
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
