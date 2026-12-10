import type { CSSProperties } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  getModuleExercises,
  getModuleLessons,
  getModules,
  getPublishedExercises,
  getPublishedLessons,
} from "@/features/curriculum/content";
import { lessonHref, moduleHref } from "@/features/curriculum/paths";
import { ClosingCta } from "@/features/landing/components/closing-cta";
import { CompilerDemo } from "@/features/landing/components/compiler-demo";
import { Crate3D } from "@/features/landing/components/crate-3d";
import {
  CurriculumConveyor,
  type ConveyorModule,
} from "@/features/landing/components/curriculum-conveyor";
import { MethodSteps } from "@/features/landing/components/method-steps";
import { OwnershipStory } from "@/features/landing/components/ownership-story";
import { CountUp } from "@/features/motion/components/count-up";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Magnetic } from "@/features/motion/components/magnetic";
import { Marquee } from "@/features/motion/components/marquee";

const TOPICS = [
  "ownership",
  "borrowing",
  "lifetimes",
  "trait",
  "generics",
  "pattern matching",
  "error handling",
  "closure",
  "iterator",
  "smart pointer",
  "concurrency",
  "async/await",
];

const COMMANDS = [
  "cargo new",
  "cargo run",
  "cargo test",
  "cargo clippy",
  "cargo fmt",
  "rustc --explain E0382",
  "cargo doc --open",
  "cargo build --release",
];

export default function HomePage() {
  const modules = getModules();
  const lessons = getPublishedLessons();
  const firstLesson = lessons[0];
  const conveyor: ConveyorModule[] = modules.map((m) => ({
    slug: m.slug,
    href: moduleHref(m.slug),
    order: m.order,
    title: m.title,
    summary: m.summary,
    lessons: getModuleLessons(m.slug).length,
    exercises: getModuleExercises(m.slug).length,
    hasQuiz: m.quiz.length > 0,
  }));

  return (
    <>
      <section className="relative overflow-hidden bg-grid">
        <div className="relative mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
          <p aria-hidden className="font-mono text-sm text-muted-foreground">
            <span className="text-flare">$</span>{" "}
            <span className="type-in" style={{ "--chars": 9 } as CSSProperties}>
              cargo run
            </span>
            <span className="caret text-flare">▍</span>
            <span className="animate-line-in block [--i:22]">
              {"   Compiling belajar-rust v1.0.0"}
            </span>
          </p>

          <KineticText
            text="Belajar Rust"
            variant="drop"
            delay={350}
            className="mt-2 font-stencil text-[24vw] leading-[0.8] font-black uppercase sm:text-[19vw] lg:text-[min(13vw,12.5rem)]"
          />

          <Crate3D className="absolute top-[calc(4.5rem+20vw)] right-[7%] [--crate:20vw] sm:top-[calc(5rem+15vw)] sm:[--crate:16vw] lg:top-[1.5rem] lg:right-[3%] lg:[--crate:min(10vw,9.5rem)]" />

          <div className="mt-10 grid items-start gap-12 pb-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <KineticText
                as="p"
                text="Dengan kompilator sebagai guru."
                delay={950}
                className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[0.92] font-extrabold"
              />
              <p className="animate-line-in mt-5 max-w-[48ch] text-lg leading-relaxed text-muted-foreground [--i:24]">
                Kursus Rust berbahasa Indonesia dari nol sampai concurrency. Pesan error Rust
                terkenal panjang tapi jujur. Di sini kamu belajar membacanya, langsung di browser.
              </p>
              <div className="animate-line-in mt-8 flex flex-wrap gap-3 [--i:24]">
                {firstLesson && (
                  <Magnetic>
                    <Button asChild size="lg" className="h-12 px-6 text-base">
                      <Link href={lessonHref(firstLesson.id)}>Mulai dari modul 1</Link>
                    </Button>
                  </Magnetic>
                )}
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
            <div className="animate-line-in [--i:16] lg:rotate-[1.2deg]">
              <CompilerDemo />
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Topik dan perintah yang akan kamu temui"
        className="overflow-hidden py-16"
      >
        <Marquee
          items={TOPICS}
          className="-mx-[5vw] -rotate-2 bg-flare py-4 font-display text-[clamp(1.9rem,3.6vw,3.1rem)] leading-none font-extrabold text-flare-foreground"
        />
        <Marquee
          items={COMMANDS}
          reverse
          seconds={55}
          className="relative -mx-[5vw] mt-8 rotate-[1.5deg] bg-cobalt py-3 font-mono text-[clamp(1rem,1.6vw,1.3rem)] text-cobalt-foreground"
        />
      </section>

      <OwnershipStory />

      <section aria-labelledby="cara-belajar" className="bg-grid pt-24 pb-8 lg:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2
            id="cara-belajar"
            className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold"
          >
            Cara belajar di sini
          </h2>
          <p className="mt-4 max-w-[50ch] text-lg text-muted-foreground">
            Setiap pelajaran mengikuti tiga langkah yang sama, dari membaca sampai membuktikan
            kodenya benar.
          </p>
        </div>
        <MethodSteps />
      </section>

      <section aria-labelledby="kurikulum" className="bg-night-grid text-night-foreground">
        <CurriculumConveyor modules={conveyor}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2
                id="kurikulum"
                className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold"
              >
                Kurikulum
              </h2>
              <p className="mt-4 max-w-[52ch] text-lg text-night-foreground/75">
                <CountUp value={modules.length} /> modul, <CountUp value={lessons.length} />{" "}
                pelajaran, dan <CountUp value={getPublishedExercises().length} /> latihan yang
                diperiksa dengan cargo test. Kerjakan berurutan.
              </p>
            </div>
            <Link
              href="/belajar"
              className="font-display text-2xl font-bold text-signal underline decoration-2 underline-offset-[6px]"
            >
              <span className="roll">
                <span>Lihat semua materi</span>
                <span aria-hidden>Lihat semua materi</span>
              </span>
            </Link>
          </div>
        </CurriculumConveyor>
      </section>

      <ClosingCta>
        <h2
          id="mulai-title"
          className="mt-6 max-w-[22ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95] font-extrabold"
        >
          Program Rust pertamamu tinggal satu klik lagi.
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
                <Link href={lessonHref(firstLesson.id)}>Mulai dari modul 1</Link>
              </Button>
            </Magnetic>
          )}
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 border-flare-foreground/40 bg-transparent px-6 text-base text-flare-foreground hover:bg-flare-foreground/10 dark:border-flare-foreground/40 dark:bg-transparent"
          >
            <Link href="/belajar">Lihat semua materi</Link>
          </Button>
        </div>
      </ClosingCta>
    </>
  );
}
