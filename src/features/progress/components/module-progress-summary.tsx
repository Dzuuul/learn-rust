import { getCurrentUser } from "@/features/auth/session";
import { getModuleById, getModuleExercises, getModuleLessons } from "@/features/curriculum/content";
import { summarizeModule } from "../lib/summary";
import { getLearnerProgress } from "../queries";
import { ProgressBar } from "./progress-bar";

export async function ModuleProgressSummary({ moduleId }: { moduleId: string }) {
  const user = await getCurrentUser();
  const courseModule = getModuleById(moduleId);
  if (!user || !courseModule) return null;

  const progress = await getLearnerProgress(user.id);
  const summary = summarizeModule(
    {
      slug: moduleId,
      title: courseModule.title,
      lessonIds: getModuleLessons(moduleId).map((l) => l.id),
      exerciseIds: getModuleExercises(moduleId).map((e) => e.id),
    },
    progress.completedLessons,
    progress.passedExercises,
  );
  const quiz = progress.bestQuizScores.get(moduleId);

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
