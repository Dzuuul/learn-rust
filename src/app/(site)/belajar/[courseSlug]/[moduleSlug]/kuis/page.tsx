import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getModule, getModuleLessons, getPublishedModules } from "@/features/curriculum/content";
import { courseHref, lessonHref } from "@/features/curriculum/paths";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { QuizForm } from "@/features/quiz/components/quiz-form";

type Props = PageProps<"/belajar/[courseSlug]/[moduleSlug]/kuis">;

export function generateStaticParams() {
  return getPublishedModules()
    .filter((m) => m.quiz.length > 0)
    .map((m) => ({ courseSlug: m.courseSlug, moduleSlug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseSlug, moduleSlug } = await params;
  const courseModule = getModule(courseSlug, moduleSlug);
  return courseModule ? { title: `Kuis: ${courseModule.title}` } : {};
}

export default async function QuizPage({ params }: Props) {
  const { courseSlug, moduleSlug } = await params;
  const courseModule = getModule(courseSlug, moduleSlug);
  if (
    !courseModule ||
    !getPublishedModules(courseSlug).includes(courseModule) ||
    courseModule.quiz.length === 0
  )
    notFound();

  const modules = getPublishedModules(courseSlug);
  const nextModule = modules[modules.indexOf(courseModule) + 1];
  const nextLesson = nextModule && getModuleLessons(nextModule.id)[0];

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
        {courseModule.quiz.length} pertanyaan untuk mengecek pemahamanmu. Setiap jawaban langsung
        diperiksa begitu kamu memilih, dan pilihan pertamamu yang dinilai.
      </p>
      <QuizForm
        moduleId={courseModule.id}
        questions={courseModule.quiz.map(({ question, code, options }) => ({
          question,
          code,
          options,
        }))}
        nextHref={nextLesson ? lessonHref(nextLesson.id) : courseHref(courseSlug)}
        nextLabel={nextLesson ? `Lanjut ke modul ${nextModule.order}` : "Kembali ke halaman kursus"}
      />
    </div>
  );
}
