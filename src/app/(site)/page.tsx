import type { CSSProperties } from "react";
import Link from "next/link";
import { Ferris } from "@/components/ferris";
import { Button } from "@/components/ui/button";
import {
  getCourses,
  getCourseStats,
  getPublishedLessons,
  isCoursePublished,
} from "@/features/curriculum/content";
import { CourseGrid } from "@/features/curriculum/components/course-grid";
import { courseHref, lessonHref } from "@/features/curriculum/paths";
import { ClosingCta } from "@/features/landing/components/closing-cta";
import { CourseTicket } from "@/features/landing/components/course-ticket";
import { MethodSteps } from "@/features/landing/components/method-steps";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Magnetic } from "@/features/motion/components/magnetic";
import { Reveal } from "@/features/motion/components/reveal";

export default function HomePage() {
  const courses = getCourses().filter((c) => isCoursePublished(c.slug));
  const featured = courses[0];
  const lessons = getPublishedLessons();
  const firstLesson = featured && getPublishedLessons(featured.slug)[0];
  const bootLine = `   Memuat ${courses.length} kursus, ${lessons.length} pelajaran`;

  return (
    <>
      <section className="relative overflow-hidden bg-grid">
        <div className="relative mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
          <p aria-hidden className="font-mono text-sm text-muted-foreground">
            <span className="text-flare">$</span>{" "}
            <span className="type-in" style={{ "--chars": 13 } as CSSProperties}>
              belajar mulai
            </span>
            <span className="caret text-flare">▍</span>
            <span className="animate-line-in block [--i:22]">{bootLine}</span>
          </p>

          <KineticText
            text="Belajar Programming"
            variant="drop"
            delay={350}
            className="mt-2 font-stencil text-[14.2vw] leading-[0.86] font-black uppercase lg:text-[min(12.6vw,12rem)]"
          />

          <div className="mt-10 grid items-start gap-12 pb-24 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
            <div>
              <KineticText
                as="p"
                text="Kode yang langsung jalan."
                delay={950}
                className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[0.92] font-extrabold"
              />
              <p className="animate-line-in mt-5 max-w-[48ch] text-lg leading-relaxed text-muted-foreground [--i:24]">
                Kursus pemrograman berbahasa Indonesia. Latihannya dikerjakan di browser dan
                diperiksa otomatis, jadi kamu tahu kodenya benar, bukan cuma merasa benar.
              </p>
              <div className="animate-line-in mt-8 flex flex-wrap gap-3 [--i:24]">
                <Magnetic>
                  <Button asChild size="lg" className="h-12 px-6 text-base">
                    <Link href="/belajar">Pilih kursus</Link>
                  </Button>
                </Magnetic>
                <Magnetic>
                  <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
                    <Link href="/playground">Buka playground</Link>
                  </Button>
                </Magnetic>
              </div>
              <p aria-hidden className="mt-5 font-mono text-sm text-oxide">
                {"^^^^^^^^^^^^^^^^^^ tidak perlu memasang apa pun"}
              </p>
            </div>
            {featured && (
              <div className="animate-line-in [--i:16]">
                <CourseTicket
                  course={featured}
                  stats={getCourseStats(featured.slug)}
                  art={featured.slug === "rust" ? <Ferris mood="idle" /> : undefined}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="semua-kursus" className="pt-24 lg:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2
            id="semua-kursus"
            className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold"
          >
            Semua kursus
          </h2>
          <p className="mt-4 max-w-[50ch] text-lg text-muted-foreground">
            {courses.length} topik, dari bahasa dan database sampai keamanan dan desain.
          </p>
          <Reveal stagger={0.04}>
            <CourseGrid />
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="cara-belajar" className="bg-grid pt-24 pb-8 lg:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2
            id="cara-belajar"
            className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold"
          >
            Cara belajar di sini
          </h2>
          <p className="mt-4 max-w-[50ch] text-lg text-muted-foreground">
            Tiga langkah, dari membaca sampai membuktikan kodenya benar.
          </p>
        </div>
        <MethodSteps />
      </section>

      <ClosingCta word="ayo ngoding">
        <h2
          id="mulai-title"
          className="mt-6 max-w-[22ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95] font-extrabold"
        >
          Program pertamamu tinggal satu klik lagi.
        </h2>
        <p className="mt-4 max-w-[50ch] text-lg font-medium">
          Pelajaran pertama butuh sekitar {firstLesson?.duration ?? 10} menit dan berjalan langsung
          di browser.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {firstLesson && (
            <Magnetic>
              <Button
                asChild
                size="lg"
                className="h-12 bg-night px-6 text-base text-night-foreground hover:bg-night/85"
              >
                <Link href={lessonHref(firstLesson.id)}>Mulai kursus {featured.title}</Link>
              </Button>
            </Magnetic>
          )}
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 border-flare-foreground/40 bg-transparent px-6 text-base text-flare-foreground hover:bg-flare-foreground/10 dark:border-flare-foreground/40 dark:bg-transparent"
          >
            <Link href={featured ? courseHref(featured.slug) : "/belajar"}>Lihat kurikulumnya</Link>
          </Button>
        </div>
      </ClosingCta>
    </>
  );
}
