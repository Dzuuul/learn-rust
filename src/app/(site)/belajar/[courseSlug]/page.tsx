import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CourseMark } from "@/features/curriculum/components/course-mark";
import { MdxContent } from "@/features/curriculum/components/mdx-content";
import {
  getCheatsheet,
  getCourse,
  getCourses,
  getCourseStats,
  getGlossary,
  getModuleExercises,
  getModuleLessons,
  getModules,
  getPublishedExercises,
  getPublishedLessons,
  isCoursePublished,
} from "@/features/curriculum/content";
import { LEVEL_LABEL } from "@/features/curriculum/levels";
import { cheatsheetHref, glossaryHref, lessonHref, moduleHref } from "@/features/curriculum/paths";
import { ClosingCta } from "@/features/landing/components/closing-cta";
import {
  CurriculumConveyor,
  type ConveyorModule,
} from "@/features/landing/components/curriculum-conveyor";
import { COURSE_SHOWCASE } from "@/features/landing/course-showcase";
import { CountUp } from "@/features/motion/components/count-up";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Magnetic } from "@/features/motion/components/magnetic";
import { Reveal } from "@/features/motion/components/reveal";
import { playgroundHref } from "@/features/playground/paths";
import { cn } from "@/lib/utils";

type Props = PageProps<"/belajar/[courseSlug]">;

export function generateStaticParams() {
  return getCourses()
    .filter((c) => isCoursePublished(c.slug))
    .map((c) => ({ courseSlug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = getCourse((await params).courseSlug);
  return course ? { title: `Kursus ${course.title}`, description: course.summary } : {};
}

export default async function CoursePage({ params }: Props) {
  const { courseSlug } = await params;
  const course = getCourse(courseSlug);
  if (!course || !isCoursePublished(courseSlug)) notFound();

  const stats = getCourseStats(courseSlug);
  const firstLesson = getPublishedLessons(courseSlug)[0];
  const showcase = COURSE_SHOWCASE[courseSlug];
  const references = [
    getCheatsheet(courseSlug) && { href: cheatsheetHref(courseSlug), label: "Cheatsheet" },
    getGlossary(courseSlug) && { href: glossaryHref(courseSlug), label: "Glosarium" },
    {
      href: playgroundHref(getPublishedExercises(courseSlug)[0]?.kind ?? "rust"),
      label: "Playground",
    },
  ].filter((item) => item !== undefined);
  const conveyor: ConveyorModule[] = getModules(courseSlug).map((m) => ({
    slug: m.id,
    href: moduleHref(m.id),
    order: m.order,
    title: m.title,
    summary: m.summary,
    lessons: getModuleLessons(m.id).length,
    exercises: getModuleExercises(m.id).length,
    hasQuiz: m.quiz.length > 0,
  }));

  return (
    <>
      <section className="relative overflow-hidden bg-grid">
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:pt-12">
          <Link
            href="/belajar"
            className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Semua kursus
          </Link>
          <div className="mt-6 grid items-end gap-12 pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div>
              <div className="animate-line-in flex items-center gap-4">
                <CourseMark
                  title={course.title}
                  logo={course.logo}
                  className="size-16 -rotate-6 sm:size-20"
                />
                <p className="font-semibold">Level {LEVEL_LABEL[course.level].toLowerCase()}</p>
              </div>
              <KineticText
                text={course.title}
                variant="drop"
                delay={200}
                // Judul pendek ("Rust") dibuat raksasa; judul panjang butuh huruf lebih kecil dan jarak baris.
                className={cn(
                  "mt-5 font-stencil font-black uppercase",
                  course.title.length <= 6
                    ? "text-[clamp(6rem,30vw,15rem)] leading-[0.8]"
                    : "text-[clamp(3.5rem,13vw,8rem)] leading-[0.9]",
                )}
              />
              <p className="animate-line-in mt-6 max-w-[50ch] text-xl leading-relaxed [--i:14]">
                {course.summary}
              </p>
              <p className="animate-line-in mt-4 font-semibold text-muted-foreground [--i:16]">
                <CountUp value={stats.modules} /> modul, <CountUp value={stats.lessons} />{" "}
                pelajaran, <CountUp value={stats.exercises} /> latihan
              </p>
              <div className="animate-line-in mt-8 flex flex-wrap gap-3 [--i:18]">
                {firstLesson && (
                  <Magnetic>
                    <Button asChild size="lg" className="h-12 px-6 text-base">
                      <Link href={lessonHref(firstLesson.id)}>Mulai dari modul 1</Link>
                    </Button>
                  </Magnetic>
                )}
                {references.map((item) => (
                  <Button
                    key={item.href}
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-12 px-6 text-base"
                  >
                    <Link href={item.href}>{item.label}</Link>
                  </Button>
                ))}
              </div>
            </div>
            {showcase && <div className="animate-line-in [--i:10]">{showcase.art}</div>}
          </div>
        </div>
      </section>

      <section
        aria-label={`Pengantar kursus ${course.title}`}
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28 [&_.prose-lesson]:max-w-4xl [&_.prose-lesson>h2:first-child]:mt-0 [&_.prose-lesson>h2:first-child]:text-[clamp(2.75rem,6vw,5rem)]"
      >
        <Reveal stagger={0.08}>
          <MdxContent code={course.body} />
        </Reveal>
      </section>

      {showcase?.sections}

      <section aria-labelledby="kurikulum" className="bg-night-grid text-night-foreground">
        <CurriculumConveyor modules={conveyor}>
          <h2
            id="kurikulum"
            className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold"
          >
            Kurikulum
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg text-night-foreground/75">
            {stats.modules} modul, {stats.lessons} pelajaran, dan {stats.exercises} latihan yang
            diperiksa otomatis. Kerjakan berurutan: setiap modul memakai konsep dari modul
            sebelumnya.
          </p>
        </CurriculumConveyor>
      </section>

      <ClosingCta word={showcase?.ctaWord ?? "ayo mulai"}>
        <h2
          id="mulai-title"
          className="mt-6 max-w-[22ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95] font-extrabold"
        >
          Program {course.title} pertamamu tinggal satu klik lagi.
        </h2>
        <p className="mt-4 max-w-[50ch] text-lg font-medium">
          Pelajaran pertama butuh sekitar {firstLesson?.duration ?? 10} menit dan berjalan langsung
          di browser.
        </p>
        {firstLesson && (
          <div className="mt-8">
            <Magnetic>
              <Button
                asChild
                size="lg"
                className="h-12 bg-night px-6 text-base text-night-foreground hover:bg-night/85"
              >
                <Link href={lessonHref(firstLesson.id)}>Mulai dari modul 1</Link>
              </Button>
            </Magnetic>
          </div>
        )}
      </ClosingCta>
    </>
  );
}
