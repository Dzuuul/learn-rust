"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { DESKTOP_MOTION, gsap, useGSAP } from "@/features/motion/lib/gsap";
import { cn } from "@/lib/utils";

export type ConveyorModule = {
  slug: string;
  href: string;
  order: number;
  title: string;
  summary: string;
  lessons: number;
  exercises: number;
  hasQuiz: boolean;
};

const TONES = [
  "bg-flare text-flare-foreground",
  "bg-signal text-signal-foreground",
  "bg-[#edf0f5] text-[#0e1838]",
  "bg-cobalt text-cobalt-foreground",
];
const TILTS = [-2.5, 1.5, -1, 2.5, -1.5, 1];

/**
 * Enam belas modul sebagai peti di ban berjalan. Di desktop bagian ini dipin dan peti
 * meluncur ke kiri mengikuti scroll; rol berputar dan peti miring sesuai kecepatan.
 * Di layar kecil (atau saat gerak dikurangi) barisnya digeser biasa dengan jari atau trackpad.
 */
export function CurriculumConveyor({
  modules,
  children,
}: {
  modules: ConveyorModule[];
  /** Judul dan pengantar, ikut dipin bersama ban berjalan. */
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const viewport = q("[data-viewport]")[0] as HTMLElement;
      const track = q("[data-track]")[0] as HTMLElement;
      const crates = q("[data-crate-card]");
      const mm = gsap.matchMedia();

      mm.add(DESKTOP_MOTION, () => {
        section.dataset.pinned = "true";
        const distance = () => track.scrollWidth - viewport.clientWidth;
        const skew = gsap.quickTo(crates, "skewX", { duration: 0.5, ease: "power3" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (self) => skew(gsap.utils.clamp(-9, 9, self.getVelocity() / -250)),
            onScrubComplete: () => skew(0),
          },
        });
        tl.to(track, { x: () => -distance(), ease: "none" }).to(
          q("[data-roller]"),
          { rotate: 1080, ease: "none" },
          0,
        );

        return () => {
          delete section.dataset.pinned;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="group/conveyor flex min-h-dvh flex-col justify-center py-16 lg:pt-20 lg:pb-8"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">{children}</div>
      <div
        data-viewport
        className="snap-x snap-mandatory [scrollbar-width:thin] overflow-x-auto px-4 pt-6 pb-8 group-data-[pinned]/conveyor:snap-none group-data-[pinned]/conveyor:overflow-visible sm:px-6"
      >
        <ol
          data-track
          className="flex w-max gap-6 lg:gap-8 lg:pr-[10vw] lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
        >
          {modules.map((m, index) => (
            <li key={m.slug} className="snap-center">
              <Link
                href={m.href}
                data-crate-card
                style={{ "--tilt": `${TILTS[index % TILTS.length]}deg` } as CSSProperties}
                className={cn(
                  "group/crate relative flex h-[25rem] w-[min(19rem,78vw)] rotate-(--tilt) flex-col rounded-2xl p-6 shadow-[inset_0_0_0_0.5rem_rgb(0_0_0/0.1),0_30px_50px_-30px_rgb(0_0_0/0.8)] transition-[rotate,translate] duration-500 ease-(--ease-back) hover:-translate-y-3 hover:rotate-0 focus-visible:-translate-y-3 focus-visible:rotate-0",
                  TONES[index % TONES.length],
                )}
              >
                <span className="font-stencil text-[5.5rem] leading-[0.8] font-black">
                  {String(m.order).padStart(2, "0")}
                </span>
                <span className="mt-auto font-display text-[2rem] leading-[0.92] font-extrabold text-balance">
                  {m.title}
                </span>
                <span className="mt-3 line-clamp-3 text-[0.95rem] leading-snug opacity-80">
                  {m.summary}
                </span>
                <span className="mt-4 border-t-2 border-current/20 pt-3 text-sm font-semibold">
                  {m.lessons} pelajaran, {m.exercises} latihan{m.hasQuiz ? ", 1 kuis" : ""}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <div aria-hidden className="mt-2 hidden overflow-hidden px-6 lg:block">
        <div className="mx-auto flex max-w-[100rem] justify-between border-t-4 border-night-foreground/25 pt-3">
          {Array.from({ length: 22 }, (_, i) => (
            <svg
              key={i}
              data-roller
              viewBox="0 0 40 40"
              className="size-9 text-night-foreground/45"
            >
              <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="4" />
              <path d="M20 5v30M5 20h30" stroke="currentColor" strokeWidth="3" />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
