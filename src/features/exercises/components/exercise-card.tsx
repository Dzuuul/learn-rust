import { InlineMarkdown } from "@/components/inline-markdown";
import type { PublicExercise } from "@/features/curriculum/content";
import { ExerciseWorkspaceLazy } from "./exercise-workspace-lazy";

export function ExerciseCard({ exercise, number }: { exercise: PublicExercise; number: number }) {
  return (
    <section aria-labelledby={`latihan-${exercise.id}`} className="border-t pt-8">
      <p className="text-sm text-muted-foreground">Latihan {number}</p>
      <h3 id={`latihan-${exercise.id}`} className="mt-1 text-xl font-bold">
        {exercise.title}
      </h3>
      <InlineMarkdown
        text={exercise.prompt}
        className="mt-3 mb-5 max-w-[68ch] text-[1.0625rem] leading-relaxed"
      />
      <ExerciseWorkspaceLazy exercise={exercise} />
    </section>
  );
}
