import { getCurrentUser } from "@/features/auth/session";
import { getModule, getModuleExercises, getModuleLessons } from "@/features/curriculum/content";
import { summarizeModule } from "../lib/summary";
import { getLearnerProgress } from "../queries";
import { ProgressBar } from "./progress-bar";

export async function ModuleProgressSummary({ moduleSlug }: { moduleSlug: string }) {
  const user = await getCurrentUser();
  const courseModule = getModule(moduleSlug);
  if (!user || !courseModule) return null;

  const progress = await getLearnerProgress(user.id);
  const summary = summarizeModule(
    {
      slug: moduleSlug,
      title: courseModule.title,
      lessonIds: getModuleLessons(moduleSlug).map((l) => l.id),
      exerciseIds: getModuleExercises(moduleSlug).map((e) => e.id),
    },
    progress.completedLessons,
    progress.passedExercises,
  );
  const quiz = progress.bestQuizScores.get(moduleSlug);

  return (
    <div className="mt-8 max-w-md space-y-2">
      <ProgressBar percent={summary.percent} label={`Progres modul ${courseModule.title}`} />
      <p className="text-sm text-muted-foreground">
        {summary.lessonsDone}/{summary.lessonsTotal} pelajaran selesai, {summary.exercisesDone}/
        {summary.exercisesTotal} latihan lulus
        {quiz && `, skor kuis terbaik ${quiz.score}/${quiz.total}`}
      </p>
    </div>
  );
}
