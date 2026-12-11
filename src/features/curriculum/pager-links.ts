import "server-only";
import { getLessonNeighbors, getModuleById, type Lesson } from "./content";
import type { PagerLink } from "./components/lesson-pager";
import { lessonHref, quizHref } from "./paths";

/** Setelah pelajaran terakhir sebuah modul, tombol "berikutnya" mengarah ke kuis modul itu. */
export function getLessonPagerLinks(lesson: Lesson): { previous?: PagerLink; next?: PagerLink } {
  const { previous, next } = getLessonNeighbors(lesson.id);
  const courseModule = getModuleById(lesson.moduleId);
  const endsModule = !next || next.moduleId !== lesson.moduleId;

  return {
    previous: previous && {
      href: lessonHref(previous.id),
      title: previous.title,
      label: "Sebelumnya",
    },
    next:
      endsModule && courseModule && courseModule.quiz.length > 0
        ? {
            href: quizHref(courseModule.id),
            title: `Kuis: ${courseModule.title}`,
            label: "Berikutnya",
          }
        : next && { href: lessonHref(next.id), title: next.title, label: "Berikutnya" },
  };
}
