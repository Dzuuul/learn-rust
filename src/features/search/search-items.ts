import "server-only";
import {
  getCheatsheet,
  getCourses,
  getGlossary,
  getModuleLessons,
  getPublishedModules,
  isCoursePublished,
} from "@/features/curriculum/content";
import {
  cheatsheetHref,
  courseHref,
  glossaryHref,
  lessonHref,
  moduleHref,
  quizHref,
} from "@/features/curriculum/paths";
import type { SearchGroup } from "./types";

const PAGES: SearchGroup = {
  heading: "Halaman",
  items: [
    { title: "Semua kursus", href: "/belajar" },
    {
      title: "Playground",
      description: "Jalankan kode Rust, SQL, TypeScript, React, MongoDB, Redis, dan Git",
      href: "/playground",
    },
    { title: "Dashboard", description: "Progres belajarmu", href: "/dashboard" },
    { title: "Peringkat", description: "Skor XP, rank, dan papan peringkat", href: "/peringkat" },
  ],
};

/** Indeks pencarian kecil (judul + deskripsi) yang dibangun dari konten saat build. */
export function getSearchGroups(): SearchGroup[] {
  const courseGroups = getCourses()
    .filter((course) => isCoursePublished(course.slug))
    .map((course) => ({
      heading: `Kursus ${course.title}`,
      items: [
        { title: course.title, description: course.summary, href: courseHref(course.slug) },
        ...(getCheatsheet(course.slug)
          ? [{ title: `Cheatsheet ${course.title}`, href: cheatsheetHref(course.slug) }]
          : []),
        ...(getGlossary(course.slug)
          ? [{ title: `Glosarium ${course.title}`, href: glossaryHref(course.slug) }]
          : []),
      ],
    }));

  const moduleGroups = getPublishedModules().map((courseModule) => ({
    heading: `${courseModule.order}. ${courseModule.title}`,
    items: [
      {
        title: courseModule.title,
        description: courseModule.summary,
        href: moduleHref(courseModule.id),
      },
      ...getModuleLessons(courseModule.id).map((lesson) => ({
        title: lesson.title,
        description: lesson.description,
        href: lessonHref(lesson.id),
      })),
      ...(courseModule.quiz.length > 0
        ? [{ title: `Kuis: ${courseModule.title}`, href: quizHref(courseModule.id) }]
        : []),
    ],
  }));

  return [PAGES, ...courseGroups, ...moduleGroups];
}
