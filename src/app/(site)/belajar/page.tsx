import type { Metadata } from "next";
import Link from "next/link";
import { getModuleExercises, getModuleLessons, getModules } from "@/features/curriculum/content";
import { moduleHref } from "@/features/curriculum/paths";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Materi",
  description: "Kurikulum Rust dari dasar hingga concurrency, disusun bertahap dalam 16 modul.",
};

export default function CoursePage() {
  const modules = getModules();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">Materi</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">
        Kerjakan modul secara berurutan. Setiap modul dibangun di atas konsep dari modul sebelumnya.
      </p>

      <ol className="mt-12 space-y-0">
        {modules.map((courseModule) => {
          const isDraft = courseModule.status === "draft";
          const lessons = getModuleLessons(courseModule.slug).length;
          const exercises = getModuleExercises(courseModule.slug).length;

          return (
            <li key={courseModule.slug} className="relative grid grid-cols-[3rem_1fr] gap-4 pb-8">
              <span
                className={cn(
                  "grid size-10 place-items-center rounded-full border-2 font-bold tabular-nums",
                  isDraft ? "border-dashed text-muted-foreground" : "border-foreground",
                )}
              >
                {courseModule.order}
              </span>
              <div className="pt-1.5">
                <Link
                  href={moduleHref(courseModule.slug)}
                  className="text-xl font-bold hover:underline"
                >
                  {courseModule.title}
                </Link>
                <p className="mt-1 text-muted-foreground">{courseModule.summary}</p>
                <p className="mt-2 text-sm">
                  {isDraft
                    ? "Sedang disiapkan"
                    : `${lessons} pelajaran, ${exercises} latihan${courseModule.quiz.length ? ", 1 kuis" : ""}`}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
