"use client";

import { CheckIcon } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setLessonCompleted } from "../actions";

export function CompleteLessonButton({
  lessonId,
  completed,
}: {
  lessonId: string;
  completed: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(completed);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !optimistic;
    startTransition(async () => {
      setOptimistic(next);
      const result = await setLessonCompleted(lessonId, next);
      if (!result.ok) toast.error(result.error);
      else if (next) toast.success("Pelajaran ditandai selesai.");
    });
  }

  return optimistic ? (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex items-center gap-2 font-semibold text-verdigris">
        <CheckIcon className="size-5" />
        Pelajaran ini sudah selesai
      </span>
      <Button variant="ghost" size="sm" onClick={toggle} disabled={pending}>
        Batalkan tanda selesai
      </Button>
    </div>
  ) : (
    <Button size="lg" onClick={toggle} disabled={pending}>
      <CheckIcon />
      Tandai pelajaran selesai
    </Button>
  );
}
