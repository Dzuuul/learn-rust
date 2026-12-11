import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AskMaterial } from "@/features/ask/components/ask-material";
import {
  getCourse,
  getLesson,
  getLessonExercises,
  getModule,
  getPublishedLessons,
  toPublicExercise,
} from "@/features/curriculum/content";
import { LessonPager } from "@/features/curriculum/components/lesson-pager";
import { MdxContent } from "@/features/curriculum/components/mdx-content";
import { TableOfContents } from "@/features/curriculum/components/table-of-contents";
import { getLessonPagerLinks } from "@/features/curriculum/pager-links";
import { lessonHref, moduleHref } from "@/features/curriculum/paths";
import { ExerciseCard } from "@/features/exercises/components/exercise-card";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { ReadingProgress } from "@/features/motion/components/reading-progress";
import { Reveal } from "@/features/motion/components/reveal";
import {
  LessonCompletion,
  LessonCompletionFallback,
} from "@/features/progress/components/lesson-completion";

type Props = PageProps<"/belajar/[courseSlug]/[moduleSlug]/[lessonSlug]">;

export function generateStaticParams() {
  return getPublishedLessons().map((lesson) => ({
    courseSlug: lesson.courseSlug,
    moduleSlug: lesson.moduleSlug,
    lessonSlug: lesson.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseSlug, moduleSlug, lessonSlug } = await params;
  const lesson = getLesson(courseSlug, moduleSlug, lessonSlug);
  return lesson ? { title: lesson.title, description: lesson.description } : {};
}

export default async function LessonPage({ params }: Props) {
  const { courseSlug, moduleSlug, lessonSlug } = await params;
  const lesson = getLesson(courseSlug, moduleSlug, lessonSlug);
  const courseModule = getModule(courseSlug, moduleSlug);
  if (!lesson || !courseModule) notFound();

  const exercises = getLessonExercises(lesson.id).map(toPublicExercise);
  const { previous, next } = getLessonPagerLinks(lesson);
  const headings = exercises.length
    ? [...lesson.headings, { depth: 2 as const, text: "Latihan", id: "latihan" }]
    : lesson.headings;

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-12">
      <ReadingProgress target="#isi-pelajaran" />
      <article id="isi-pelajaran" className="min-w-0">
        <header className="relative mb-10 max-w-[68ch]">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-6 right-0 font-stencil text-[clamp(5.5rem,13vw,9rem)] leading-none font-black text-flare/20 select-none"
          >
            {String(courseModule.order).padStart(2, "0")}.{lesson.order}
          </span>
          <Link
            href={moduleHref(courseModule.id)}
            className="relative font-semibold text-muted-foreground hover:text-foreground hover:underline"
          >
            Modul {courseModule.order}: {courseModule.title}
          </Link>
          <KineticText
            text={lesson.title}
            className="relative mt-2 font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.95] font-extrabold"
          />
          <p className="animate-line-in relative mt-4 text-lg text-muted-foreground [--i:6]">
            {lesson.description}
          </p>
          <p className="animate-line-in relative mt-2 text-sm text-muted-foreground [--i:8]">
            Sekitar {lesson.duration} menit
          </p>
        </header>

        <Reveal>
          <MdxContent code={lesson.body} />
        </Reveal>

        {exercises.length > 0 && (
          <section aria-labelledby="latihan" className="mt-16 space-y-10">
            <h2 id="latihan" className="font-display text-[2.5rem] leading-none font-extrabold">
              Latihan
            </h2>
            {exercises.map((exercise, index) => (
              <ExerciseCard key={exercise.id} exercise={exercise} number={index + 1} />
            ))}
          </section>
        )}

        <div className="mt-14">
          <Suspense fallback={<LessonCompletionFallback />}>
            <LessonCompletion lessonId={lesson.id} />
          </Suspense>
        </div>

        <LessonPager previous={previous} next={next} />
      </article>

      <AskMaterial
        courseSlug={courseSlug}
        courseTitle={getCourse(courseSlug)!.title}
        href={lessonHref(lesson.id)}
      />

      <aside className="hidden xl:block">
        <div className="sticky top-22 py-2">
          <TableOfContents headings={headings} />
        </div>
      </aside>
    </div>
  );
}
