export const COURSE_ROOT = "/belajar";

export function moduleHref(moduleSlug: string): string {
  return `${COURSE_ROOT}/${moduleSlug}`;
}

export function lessonHref(lessonId: string): string {
  return `${COURSE_ROOT}/${lessonId}`;
}

export function quizHref(moduleSlug: string): string {
  return `${COURSE_ROOT}/${moduleSlug}/kuis`;
}
