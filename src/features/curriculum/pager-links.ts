import "server-only";
import { getLessonNeighbors, getModule, type Lesson } from "./content";
import type { PagerLink } from "./components/lesson-pager";
import { lessonHref, quizHref } from "./paths";

/** Setelah pelajaran terakhir sebuah modul, tombol "berikutnya" mengarah ke kuis modul itu. */
export function getLessonPagerLinks(lesson: Lesson): { previous?: PagerLink; next?: PagerLink } {
  const { previous, next } = getLessonNeighbors(lesson.id);
  const courseModule = getModule(lesson.moduleSlug);
  const endsModule = !next || next.moduleSlug !== lesson.moduleSlug;

  return {
    previous: previous && {
      href: lessonHref(previous.id),
      title: previous.title,
      label: "Sebelumnya",
    },
    next:
      endsModule && courseModule && courseModule.quiz.length > 0
        ? {
            href: quizHref(courseModule.slug),
            title: `Kuis: ${courseModule.title}`,
            label: "Berikutnya",
          }
        : next && { href: lessonHref(next.id), title: next.title, label: "Berikutnya" },
  };
}
