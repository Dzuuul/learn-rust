import type { MetadataRoute } from "next";
import {
  getModules,
  getPublishedLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import { lessonHref, moduleHref, quizHref } from "@/features/curriculum/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const paths = [
    "/",
    "/belajar",
    "/playground",
    "/cheatsheet",
    "/glosarium",
    ...getModules().map((m) => moduleHref(m.slug)),
    ...getPublishedLessons().map((l) => lessonHref(l.id)),
    ...getPublishedModules()
      .filter((m) => m.quiz.length > 0)
      .map((m) => quizHref(m.slug)),
  ];
  return paths.map((path) => ({ url: `${base}${path}` }));
}
