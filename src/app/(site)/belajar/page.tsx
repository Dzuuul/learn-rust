import type { Metadata } from "next";
import Link from "next/link";
import { CourseMark } from "@/features/curriculum/components/course-mark";
import { getCourses, getCourseStats, isCoursePublished } from "@/features/curriculum/content";
import { LEVEL_LABEL } from "@/features/curriculum/levels";
import { courseHref } from "@/features/curriculum/paths";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Reveal } from "@/features/motion/components/reveal";

export const metadata: Metadata = {
  title: "Kursus",
  description:
    "Daftar kursus pemrograman berbahasa Indonesia dengan contoh kode yang bisa langsung dijalankan.",
};

export default function CatalogPage() {
  const courses = getCourses().filter((c) => isCoursePublished(c.slug));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <KineticText
        text="Kursus"
        className="font-display text-[clamp(3.5rem,10vw,7rem)] leading-[0.85] font-extrabold"
      />
      <p className="animate-line-in mt-4 max-w-[60ch] text-lg text-muted-foreground [--i:6]">
        Pilih satu kursus, lalu kerjakan modulnya berurutan. Kursus lain sedang disiapkan.
      </p>

      <Reveal stagger={0.06}>
        <ul className="mt-12 border-b-2 border-foreground/15">
          {courses.map((course) => {
            const stats = getCourseStats(course.slug);
            return (
              <li key={course.slug} data-reveal className="border-t-2 border-foreground/15">
                <Link
                  href={courseHref(course.slug)}
                  className="group relative isolate grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 py-7 pr-3 transition-[padding] duration-500 ease-(--ease-out-expo) before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-signal before:transition-transform before:duration-500 before:ease-(--ease-out-expo) hover:pl-4 hover:text-signal-foreground hover:before:scale-x-100 focus-visible:pl-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6"
                >
                  <CourseMark
                    title={course.title}
                    logo={course.logo}
                    className="size-16 transition-[rotate,scale] duration-500 ease-(--ease-back) group-hover:scale-110 group-hover:-rotate-12 sm:size-24"
                  />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="font-display text-[2.25rem] leading-none font-extrabold sm:text-[3rem]">
                        {course.title}
                      </span>
                      <span className="text-sm font-semibold">
                        Level {LEVEL_LABEL[course.level].toLowerCase()}
                      </span>
                    </span>
                    <span className="mt-2 block max-w-[62ch] text-muted-foreground group-hover:text-signal-foreground/80">
                      {course.summary}
                    </span>
                    <span className="mt-2 block text-sm font-semibold">
                      {stats.modules} modul, {stats.lessons} pelajaran, {stats.exercises} latihan
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </div>
  );
}
