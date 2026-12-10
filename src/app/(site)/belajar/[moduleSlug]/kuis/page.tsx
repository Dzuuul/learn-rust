import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getModule, getModuleLessons, getPublishedModules } from "@/features/curriculum/content";
import { lessonHref } from "@/features/curriculum/paths";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { QuizForm } from "@/features/quiz/components/quiz-form";

type Props = PageProps<"/belajar/[moduleSlug]/kuis">;

export function generateStaticParams() {
  return getPublishedModules()
    .filter((m) => m.quiz.length > 0)
    .map((m) => ({ moduleSlug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const courseModule = getModule((await params).moduleSlug);
  return courseModule ? { title: `Kuis: ${courseModule.title}` } : {};
}

export default async function QuizPage({ params }: Props) {
  const { moduleSlug } = await params;
  const courseModule = getModule(moduleSlug);
  if (!courseModule || courseModule.status !== "published" || courseModule.quiz.length === 0)
    notFound();

  const modules = getPublishedModules();
  const nextModule = modules[modules.findIndex((m) => m.slug === moduleSlug) + 1];
  const nextLesson = nextModule && getModuleLessons(nextModule.slug)[0];

  return (
    <div className="max-w-3xl">
      <p className="font-semibold text-muted-foreground">
        Modul {courseModule.order}: {courseModule.title}
      </p>
      <KineticText
        text="Kuis modul"
        className="mt-1 font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
      />
      <p className="mt-3 mb-10 text-lg text-muted-foreground">
        {courseModule.quiz.length} pertanyaan untuk mengecek pemahamanmu. Penjelasan setiap jawaban
        muncul setelah kuis dikirim.
      </p>
      <QuizForm
        moduleSlug={moduleSlug}
        questions={courseModule.quiz.map(({ question, code, options }) => ({
          question,
          code,
          options,
        }))}
        nextHref={nextLesson ? lessonHref(nextLesson.id) : "/dashboard"}
        nextLabel={nextLesson ? `Lanjut ke modul ${nextModule.order}` : "Lihat dashboard"}
      />
    </div>
  );
}
