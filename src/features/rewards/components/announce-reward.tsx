"use client";

import { toast } from "sonner";
import { Ferris } from "@/components/ferris";
import { celebrate } from "@/features/motion/lib/celebrate";
import type { RewardGain } from "../lib/gain";

/** Memberi tahu pelajar XP yang baru didapat. Naik rank dirayakan dengan Ferris dan serpihan. */
export function announceReward({ gained, xp, rankUp, newBadges }: RewardGain, reason: string) {
  if (gained <= 0) return;

  const badges = newBadges.length > 0 ? ` Lencana baru: ${newBadges.join(", ")}.` : "";

  if (!rankUp) {
    toast.success(`+${gained} XP`, { description: `${reason} Totalmu ${xp} XP.${badges}` });
    return;
  }

  toast(`Naik rank: ${rankUp}`, {
    description: `+${gained} XP, totalmu ${xp} XP.${badges}`,
    icon: <Ferris mood="happy" className="w-10" />,
    duration: 8000,
    classNames: { icon: "!size-10 !mr-3" },
  });
  celebrate(document.querySelector("header") ?? document.body, 64);
}
