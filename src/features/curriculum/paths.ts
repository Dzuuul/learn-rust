/**
 * Semua URL materi diturunkan dari ID konten, yang selalu diawali slug kursus:
 * kursus "rust" -> /belajar/rust, modul "rust/ownership" -> /belajar/rust/ownership,
 * pelajaran "rust/ownership/referensi" -> /belajar/rust/ownership/referensi.
 */
export const COURSE_ROOT = "/belajar";

export function courseHref(courseSlug: string): string {
  return `${COURSE_ROOT}/${courseSlug}`;
}

export function moduleHref(moduleId: string): string {
  return `${COURSE_ROOT}/${moduleId}`;
}

export function lessonHref(lessonId: string): string {
  return `${COURSE_ROOT}/${lessonId}`;
}

export function quizHref(moduleId: string): string {
  return `${COURSE_ROOT}/${moduleId}/kuis`;
}

export function cheatsheetHref(courseSlug: string): string {
  return `${COURSE_ROOT}/${courseSlug}/cheatsheet`;
}

export function glossaryHref(courseSlug: string): string {
  return `${COURSE_ROOT}/${courseSlug}/glosarium`;
}
