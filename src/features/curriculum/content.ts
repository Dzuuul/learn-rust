import "server-only";
import {
  allCheatsheets,
  allCourses,
  allExercises,
  allGlossaries,
  allLessons,
  allModules,
} from "content-collections";

export type Course = (typeof allCourses)[number];
export type CourseModule = (typeof allModules)[number];
export type Lesson = (typeof allLessons)[number];
export type Exercise = (typeof allExercises)[number];
export type QuizQuestion = CourseModule["quiz"][number];
export type CourseLevel = Course["level"];

/** Bentuk latihan yang aman dikirim ke browser: tanpa test tersembunyi dan solusi. */
export type PublicExercise = Pick<
  Exercise,
  "id" | "kind" | "title" | "prompt" | "starter" | "check" | "hints"
>;

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

const courses = [...allCourses].sort(byOrder);
const courseOrder = new Map(courses.map((c) => [c.slug, c.order]));
const publishedCourseSlugs = new Set(
  courses.filter((c) => c.status === "published").map((c) => c.slug),
);

// Urutan kurikulum: kursus, lalu modul, lalu pelajaran.
const modules = [...allModules].sort(
  (a, b) =>
    (courseOrder.get(a.courseSlug) ?? 0) - (courseOrder.get(b.courseSlug) ?? 0) || byOrder(a, b),
);
const moduleRank = new Map(modules.map((m, index) => [m.id, index]));
const lessons = [...allLessons].sort(
  (a, b) => (moduleRank.get(a.moduleId) ?? 0) - (moduleRank.get(b.moduleId) ?? 0) || byOrder(a, b),
);
const exercises = [...allExercises].sort(
  (a, b) => (moduleRank.get(a.moduleId) ?? 0) - (moduleRank.get(b.moduleId) ?? 0) || byOrder(a, b),
);

/** Modul terbit jika modulnya dan kursusnya sama-sama berstatus published. */
const publishedModuleIds = new Set(
  modules
    .filter((m) => m.status === "published" && publishedCourseSlugs.has(m.courseSlug))
    .map((m) => m.id),
);
const publishedLessons = lessons.filter((l) => publishedModuleIds.has(l.moduleId));

const inCourse = (courseSlug?: string) => (item: { courseSlug: string }) =>
  courseSlug === undefined || item.courseSlug === courseSlug;

export function getCourses(): Course[] {
  return courses;
}

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug);
}

export function isCoursePublished(slug: string): boolean {
  return publishedCourseSlugs.has(slug);
}

/** Jumlah materi yang sudah terbit di satu kursus, untuk kartu dan katalog. */
export function getCourseStats(courseSlug: string) {
  return {
    modules: getPublishedModules(courseSlug).length,
    lessons: getPublishedLessons(courseSlug).length,
    exercises: getPublishedExercises(courseSlug).length,
  };
}

export function getModules(courseSlug: string): CourseModule[] {
  return modules.filter(inCourse(courseSlug));
}

export function getPublishedModules(courseSlug?: string): CourseModule[] {
  return modules.filter((m) => publishedModuleIds.has(m.id)).filter(inCourse(courseSlug));
}

export function getModule(courseSlug: string, moduleSlug: string): CourseModule | undefined {
  return getModuleById(`${courseSlug}/${moduleSlug}`);
}

export function getModuleById(moduleId: string): CourseModule | undefined {
  return modules.find((m) => m.id === moduleId);
}

export function getModuleLessons(moduleId: string): Lesson[] {
  return lessons.filter((l) => l.moduleId === moduleId);
}

export function getModuleExercises(moduleId: string): Exercise[] {
  return exercises.filter((e) => e.moduleId === moduleId);
}

/** Pelajaran dari modul yang sudah terbit, dalam urutan kurikulum. Tanpa argumen: semua kursus. */
export function getPublishedLessons(courseSlug?: string): Lesson[] {
  return publishedLessons.filter(inCourse(courseSlug));
}

export function getLesson(
  courseSlug: string,
  moduleSlug: string,
  lessonSlug: string,
): Lesson | undefined {
  return getLessonById(`${courseSlug}/${moduleSlug}/${lessonSlug}`);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return publishedLessons.find((l) => l.id === lessonId);
}

/** Pelajaran sebelum dan sesudahnya di kursus yang sama. */
export function getLessonNeighbors(lessonId: string): { previous?: Lesson; next?: Lesson } {
  const lesson = getLessonById(lessonId);
  if (!lesson) return {};
  const courseLessons = getPublishedLessons(lesson.courseSlug);
  const index = courseLessons.findIndex((l) => l.id === lessonId);
  return { previous: courseLessons[index - 1], next: courseLessons[index + 1] };
}

export function getLessonExercises(lessonId: string): Exercise[] {
  return exercises.filter((e) => e.lessonId === lessonId);
}

export function getExercise(exerciseId: string): Exercise | undefined {
  return exercises.find((e) => e.id === exerciseId);
}

export function getPublishedExercises(courseSlug?: string): Exercise[] {
  return exercises.filter((e) => publishedModuleIds.has(e.moduleId)).filter(inCourse(courseSlug));
}

export function getGlossary(courseSlug: string) {
  return allGlossaries.find((g) => g.courseSlug === courseSlug);
}

export function getCheatsheet(courseSlug: string) {
  return allCheatsheets.find((c) => c.courseSlug === courseSlug);
}

export function toPublicExercise(exercise: Exercise): PublicExercise {
  const { id, kind, title, prompt, starter, check, hints } = exercise;
  return { id, kind, title, prompt, starter, check, hints };
}
