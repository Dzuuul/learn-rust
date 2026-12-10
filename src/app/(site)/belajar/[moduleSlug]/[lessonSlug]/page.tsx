import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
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
import { moduleHref } from "@/features/curriculum/paths";
import { ExerciseCard } from "@/features/exercises/components/exercise-card";
import {
  LessonCompletion,
  LessonCompletionFallback,
} from "@/features/progress/components/lesson-completion";

type Props = PageProps<"/belajar/[moduleSlug]/[lessonSlug]">;

export function generateStaticParams() {
  return getPublishedLessons().map((lesson) => ({
    moduleSlug: lesson.moduleSlug,
    lessonSlug: lesson.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { moduleSlug, lessonSlug } = await params;
  const lesson = getLesson(moduleSlug, lessonSlug);
  return lesson ? { title: lesson.title, description: lesson.description } : {};
}

export default async function LessonPage({ params }: Props) {
  const { moduleSlug, lessonSlug } = await params;
  const lesson = getLesson(moduleSlug, lessonSlug);
  const courseModule = getModule(moduleSlug);
  if (!lesson || !courseModule) notFound();

  const exercises = getLessonExercises(lesson.id).map(toPublicExercise);
  const { previous, next } = getLessonPagerLinks(lesson);
  const headings = exercises.length
    ? [...lesson.headings, { depth: 2 as const, text: "Latihan", id: "latihan" }]
    : lesson.headings;

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-12">
      <article className="min-w-0">
        <header className="mb-10 max-w-[68ch]">
          <Link
            href={moduleHref(moduleSlug)}
            className="font-semibold text-muted-foreground hover:underline"
          >
            Modul {courseModule.order}: {courseModule.title}
          </Link>
          <h1 className="mt-2 text-[2.25rem] leading-tight font-extrabold tracking-tight sm:text-[2.6rem]">
            {lesson.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">{lesson.description}</p>
          <p className="mt-2 text-sm text-muted-foreground">Sekitar {lesson.duration} menit</p>
        </header>

        <MdxContent code={lesson.body} />

        {exercises.length > 0 && (
          <section aria-labelledby="latihan" className="mt-16 space-y-10">
            <h2 id="latihan" className="text-2xl font-bold">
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

      <aside className="hidden xl:block">
        <div className="sticky top-22 py-2">
          <TableOfContents headings={headings} />
        </div>
      </aside>
    </div>
  );
}
