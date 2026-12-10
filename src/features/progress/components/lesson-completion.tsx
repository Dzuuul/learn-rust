import Link from "next/link";
import { loginHref } from "@/features/auth/paths";
import { getCurrentUser } from "@/features/auth/session";
import { lessonHref } from "@/features/curriculum/paths";
import { isLessonCompleted } from "../queries";
import { CompleteLessonButton } from "./complete-lesson-button";

export async function LessonCompletion({ lessonId }: { lessonId: string }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <p className="text-muted-foreground">
        <Link
          href={loginHref(lessonHref(lessonId))}
          className="font-semibold text-foreground underline underline-offset-2"
        >
          Masuk
        </Link>{" "}
        untuk menyimpan progres belajarmu.
      </p>
    );
  }

  return (
    <CompleteLessonButton
      lessonId={lessonId}
      completed={await isLessonCompleted(user.id, lessonId)}
    />
  );
}

export function LessonCompletionFallback() {
  return <div className="h-10 w-56 animate-pulse rounded-lg bg-muted" aria-hidden />;
}
