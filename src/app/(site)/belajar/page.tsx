import type { Metadata } from "next";
import Link from "next/link";
import { getModuleExercises, getModuleLessons, getModules } from "@/features/curriculum/content";
import { moduleHref } from "@/features/curriculum/paths";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Reveal } from "@/features/motion/components/reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Materi",
  description: "Kurikulum Rust dari dasar hingga concurrency, disusun bertahap dalam 16 modul.",
};

const NUMBER_TONES = ["text-flare", "text-blueprint", "text-oxide"];

export default function CoursePage() {
  const modules = getModules();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <KineticText
        text="Materi"
        className="font-display text-[clamp(3.5rem,10vw,7rem)] leading-[0.85] font-extrabold"
      />
      <p className="animate-line-in mt-4 max-w-[60ch] text-lg text-muted-foreground [--i:6]">
        Kerjakan modul secara berurutan. Setiap modul dibangun di atas konsep dari modul sebelumnya.
      </p>

      <Reveal stagger={0.06}>
        <ol className="mt-12 border-b-2 border-foreground/15">
          {modules.map((courseModule, index) => {
            const isDraft = courseModule.status === "draft";
            const lessons = getModuleLessons(courseModule.slug).length;
            const exercises = getModuleExercises(courseModule.slug).length;

            return (
              <li key={courseModule.slug} data-reveal className="border-t-2 border-foreground/15">
                <Link
                  href={moduleHref(courseModule.slug)}
                  className="group relative isolate grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 py-6 pr-3 transition-[padding] duration-500 ease-(--ease-out-expo) before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-signal before:transition-transform before:duration-500 before:ease-(--ease-out-expo) hover:pl-4 hover:text-signal-foreground hover:before:scale-x-100 focus-visible:pl-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6"
                >
                  <span
                    className={cn(
                      "font-stencil text-[3.25rem] leading-[0.8] font-black tabular-nums transition-[rotate,scale,color] duration-500 ease-(--ease-back) group-hover:scale-110 group-hover:-rotate-6 group-hover:text-signal-foreground sm:text-[5rem]",
                      NUMBER_TONES[index % NUMBER_TONES.length],
                    )}
                  >
                    {String(courseModule.order).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[1.75rem] leading-none font-extrabold sm:text-[2.25rem]">
                      {courseModule.title}
                    </span>
                    <span className="mt-2 block max-w-[62ch] text-muted-foreground group-hover:text-signal-foreground/80">
                      {courseModule.summary}
                    </span>
                    <span className="mt-2 block text-sm font-semibold">
                      {isDraft
                        ? "Sedang disiapkan"
                        : `${lessons} pelajaran, ${exercises} latihan${courseModule.quiz.length ? ", 1 kuis" : ""}`}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </div>
  );
}
