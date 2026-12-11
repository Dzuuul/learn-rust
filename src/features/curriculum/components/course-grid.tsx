import Link from "next/link";
import { courseHref } from "../paths";
import { getCourses, getCourseStats, isCoursePublished } from "../content";
import { LEVEL_LABEL } from "../levels";
import { CourseMark } from "./course-mark";

/** Semua kursus terbit dalam bentuk ringkas, untuk beranda. Daftar lengkapnya di /belajar. */
export function CourseGrid() {
  const courses = getCourses().filter((c) => isCoursePublished(c.slug));

  return (
    <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => {
        const stats = getCourseStats(course.slug);
        return (
          <li key={course.slug} data-reveal className="border-t-2 border-foreground/15">
            <Link href={courseHref(course.slug)} className="group flex items-center gap-4 py-5">
              <CourseMark
                title={course.title}
                logo={course.logo}
                className="size-14 transition-[rotate,scale] duration-500 ease-(--ease-back) group-hover:scale-110 group-hover:-rotate-12"
              />
              <span className="min-w-0">
                <span className="block font-display text-2xl leading-tight font-extrabold underline-offset-4 group-hover:underline">
                  {course.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Level {LEVEL_LABEL[course.level].toLowerCase()}, {stats.lessons} pelajaran
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
