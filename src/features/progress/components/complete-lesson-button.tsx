"use client";

import { CheckIcon } from "lucide-react";
import { useOptimistic, useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { celebrate } from "@/features/motion/lib/celebrate";
import { announceReward } from "@/features/rewards/components/announce-reward";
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
  const button = useRef<HTMLButtonElement>(null);

  function toggle() {
    const next = !optimistic;
    if (next && button.current) celebrate(button.current, 48);
    startTransition(async () => {
      setOptimistic(next);
      const result = await setLessonCompleted(lessonId, next);
      if (!result.ok) toast.error(result.error);
      else if (next) {
        const { reward } = result.data;
        if (reward && reward.gained > 0) announceReward(reward, "Pelajaran ditandai selesai.");
        else toast.success("Pelajaran ditandai selesai.");
      }
    });
  }

  return optimistic ? (
    <div className="flex flex-wrap items-center gap-3">
      <span aria-hidden className="stamp text-2xl text-verdigris">
        SELESAI
      </span>
      <span className="font-semibold text-verdigris">Pelajaran ini sudah selesai</span>
      <Button variant="ghost" size="sm" onClick={toggle} disabled={pending}>
        Batalkan tanda selesai
      </Button>
    </div>
  ) : (
    <Button ref={button} size="lg" onClick={toggle} disabled={pending}>
      <CheckIcon />
      Tandai pelajaran selesai
    </Button>
  );
}
