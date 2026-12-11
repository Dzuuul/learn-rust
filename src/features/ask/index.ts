import { getGlossary, getPublishedLessons } from "@/features/curriculum/content";
import { glossaryHref, lessonHref } from "@/features/curriculum/paths";
import type { Passage } from "./search";

/** Semua kutipan yang bisa dijadikan jawaban untuk satu kursus. */
export function getPassages(courseSlug: string): Passage[] {
  const lessons: Passage[] = getPublishedLessons(courseSlug).flatMap((lesson) =>
    lesson.sections.map((section) => ({
      href: lessonHref(lesson.id) + (section.id ? `#${section.id}` : ""),
      title: lesson.title,
      heading: section.heading,
      text: section.text,
      source: "materi" as const,
    })),
  );
  const terms: Passage[] = (getGlossary(courseSlug)?.terms ?? []).map((term) => ({
    href: glossaryHref(courseSlug),
    title: term.term,
    heading: term.english ?? null,
    text: term.definition,
    source: "glosarium" as const,
  }));
  return [...lessons, ...terms];
}
