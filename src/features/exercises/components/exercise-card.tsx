import { InlineMarkdown } from "@/components/inline-markdown";
import type { PublicExercise } from "@/features/curriculum/content";
import { ExerciseWorkspaceLazy } from "./exercise-workspace-lazy";

export function ExerciseCard({ exercise, number }: { exercise: PublicExercise; number: number }) {
  return (
    <section
      aria-labelledby={`latihan-${exercise.id}`}
      className="border-t-2 border-foreground/15 pt-8"
    >
      <p className="inline-block -rotate-2 rounded-md bg-signal px-2 font-display text-lg font-bold text-signal-foreground">
        Latihan {number}
      </p>
      <h3
        id={`latihan-${exercise.id}`}
        className="mt-2 font-display text-[1.75rem] leading-tight font-extrabold"
      >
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
