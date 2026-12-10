import "server-only";
import { getModuleLessons, getPublishedModules } from "@/features/curriculum/content";
import { lessonHref, moduleHref, quizHref } from "@/features/curriculum/paths";
import type { SearchGroup } from "./types";

const PAGES: SearchGroup = {
  heading: "Halaman",
  items: [
    { title: "Semua materi", href: "/belajar" },
    { title: "Playground", description: "Tulis dan jalankan kode Rust", href: "/playground" },
    { title: "Cheatsheet", description: "Ringkasan sintaks Rust", href: "/cheatsheet" },
    { title: "Glosarium", description: "Istilah-istilah Rust", href: "/glosarium" },
    { title: "Dashboard", description: "Progres belajarmu", href: "/dashboard" },
  ],
};

/** Indeks pencarian kecil (judul + deskripsi) yang dibangun dari konten saat build. */
export function getSearchGroups(): SearchGroup[] {
  const moduleGroups = getPublishedModules().map((courseModule) => ({
    heading: `${courseModule.order}. ${courseModule.title}`,
    items: [
      {
        title: courseModule.title,
        description: courseModule.summary,
        href: moduleHref(courseModule.slug),
      },
      ...getModuleLessons(courseModule.slug).map((lesson) => ({
        title: lesson.title,
        description: lesson.description,
        href: lessonHref(lesson.id),
      })),
      ...(courseModule.quiz.length > 0
        ? [{ title: `Kuis: ${courseModule.title}`, href: quizHref(courseModule.slug) }]
        : []),
    ],
  }));

  return [PAGES, ...moduleGroups];
}
