import type { MetadataRoute } from "next";
import {
  getCheatsheet,
  getCourses,
  getGlossary,
  getModules,
  getPublishedLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import {
  cheatsheetHref,
  courseHref,
  glossaryHref,
  lessonHref,
  moduleHref,
  quizHref,
} from "@/features/curriculum/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const courses = getCourses();
  const paths = [
    "/",
    "/belajar",
    "/playground",
    "/peringkat",
    ...courses.flatMap((c) => [
      courseHref(c.slug),
      ...(getCheatsheet(c.slug) ? [cheatsheetHref(c.slug)] : []),
      ...(getGlossary(c.slug) ? [glossaryHref(c.slug)] : []),
      ...getModules(c.slug).map((m) => moduleHref(m.id)),
    ]),
    ...getPublishedLessons().map((l) => lessonHref(l.id)),
    ...getPublishedModules()
      .filter((m) => m.quiz.length > 0)
      .map((m) => quizHref(m.id)),
  ];
  return paths.map((path) => ({ url: `${base}${path}` }));
}
