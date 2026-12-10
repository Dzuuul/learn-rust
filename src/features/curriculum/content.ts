import "server-only";
import { allExercises, allLessons, allModules } from "content-collections";

export type CourseModule = (typeof allModules)[number];
export type Lesson = (typeof allLessons)[number];
export type Exercise = (typeof allExercises)[number];
export type QuizQuestion = CourseModule["quiz"][number];

/** Bentuk latihan yang aman dikirim ke browser: tanpa test tersembunyi dan solusi. */
export type PublicExercise = Pick<Exercise, "id" | "title" | "prompt" | "starter" | "hints">;

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

const modules = [...allModules].sort(byOrder);
const moduleOrder = new Map(modules.map((m) => [m.slug, m.order]));

const lessons = [...allLessons].sort(
  (a, b) =>
    (moduleOrder.get(a.moduleSlug) ?? 0) - (moduleOrder.get(b.moduleSlug) ?? 0) || byOrder(a, b),
);
const exercises = [...allExercises].sort(byOrder);

const publishedModuleSlugs = new Set(
  modules.filter((m) => m.status === "published").map((m) => m.slug),
);
const publishedLessons = lessons.filter((l) => publishedModuleSlugs.has(l.moduleSlug));

export function getModules(): CourseModule[] {
  return modules;
}

export function getPublishedModules(): CourseModule[] {
  return modules.filter((m) => publishedModuleSlugs.has(m.slug));
}

export function getModule(slug: string): CourseModule | undefined {
  return modules.find((m) => m.slug === slug);
}

export function getModuleLessons(moduleSlug: string): Lesson[] {
  return lessons.filter((l) => l.moduleSlug === moduleSlug);
}

export function getModuleExercises(moduleSlug: string): Exercise[] {
  return exercises.filter((e) => e.moduleSlug === moduleSlug);
}

/** Semua pelajaran dari modul yang sudah terbit, dalam urutan kurikulum. */
export function getPublishedLessons(): Lesson[] {
  return publishedLessons;
}

export function getLesson(moduleSlug: string, lessonSlug: string): Lesson | undefined {
  if (!publishedModuleSlugs.has(moduleSlug)) return undefined;
  return lessons.find((l) => l.moduleSlug === moduleSlug && l.slug === lessonSlug);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return publishedLessons.find((l) => l.id === lessonId);
}

export function getLessonNeighbors(lessonId: string): { previous?: Lesson; next?: Lesson } {
  const index = publishedLessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return {};
  return { previous: publishedLessons[index - 1], next: publishedLessons[index + 1] };
}

export function getLessonExercises(lessonId: string): Exercise[] {
  return exercises.filter((e) => e.lessonId === lessonId);
}

export function getExercise(exerciseId: string): Exercise | undefined {
  return exercises.find((e) => e.id === exerciseId);
}

export function getPublishedExercises(): Exercise[] {
  return exercises.filter((e) => publishedModuleSlugs.has(e.moduleSlug));
}

export function toPublicExercise({ id, title, prompt, starter, hints }: Exercise): PublicExercise {
  return { id, title, prompt, starter, hints };
}
