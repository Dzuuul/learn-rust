import Link from "next/link";
import type { ReactNode } from "react";
import { CourseMark } from "@/features/curriculum/components/course-mark";
import type { Course } from "@/features/curriculum/content";
import { LEVEL_LABEL } from "@/features/curriculum/levels";
import { courseHref } from "@/features/curriculum/paths";

/** Kartu satu kursus di beranda. `art` (misalnya Ferris) mengintip dari tepi atas kartu. */
export function CourseTicket({
  course,
  stats,
  art,
}: {
  course: Course;
  stats: { modules: number; lessons: number; exercises: number };
  art?: ReactNode;
}) {
  return (
    <Link
      href={courseHref(course.slug)}
      className="group relative mt-[18%] block rounded-[1.25rem] bg-night p-6 text-night-foreground shadow-[0_28px_60px_-30px_rgb(14_24_56/0.7)] transition-[rotate] duration-500 ease-(--ease-back) hover:rotate-0 sm:p-8 lg:mt-[12%] lg:rotate-[1.2deg] dark:ring-1 dark:ring-night-foreground/20"
    >
      {art && (
        <div aria-hidden className="absolute right-[6%] bottom-[calc(100%-1.2rem)] w-[40%]">
          {art}
        </div>
      )}
      <div className="flex items-center gap-3">
        <CourseMark title={course.title} logo={course.logo} className="size-14 -rotate-6" />
        <span className="rounded-full bg-signal px-3 py-1 text-sm font-bold text-signal-foreground">
          Level {LEVEL_LABEL[course.level].toLowerCase()}
        </span>
      </div>
      <p className="mt-6 font-stencil text-[clamp(4rem,9vw,7rem)] leading-[0.8] font-black text-flare uppercase">
        {course.title}
      </p>
      <p className="mt-4 max-w-[44ch] text-night-foreground/80">{course.summary}</p>
      <p className="mt-4 font-semibold">
        {stats.modules} modul, {stats.lessons} pelajaran, {stats.exercises} latihan
      </p>
      <span className="mt-6 inline-block font-display text-xl font-bold text-signal underline decoration-2 underline-offset-[6px] group-hover:decoration-4">
        Buka kursus {course.title}
      </span>
    </Link>
  );
}
