"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "../lib/gsap";

/**
 * Pita teks berjalan tanpa ujung. Kecepatannya ikut kecepatan scroll dan arahnya berbalik
 * saat pengguna menggulir ke atas. Diam (dan terpotong rapi) jika gerak dikurangi.
 */
export function Marquee({
  items,
  className,
  reverse = false,
  seconds = 40,
}: {
  items: readonly string[];
  className?: string;
  reverse?: boolean;
  seconds?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const sign = reverse ? -1 : 1;
        const loop = gsap.fromTo(
          track.current,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, duration: seconds, ease: "none", repeat: -1 },
        );
        // Ruang mundur yang cukup panjang agar timeScale negatif tidak berhenti di awal.
        loop.totalTime(loop.duration() * 200);

        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate(self) {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
            const direction = self.direction * sign;
            gsap.to(loop, {
              timeScale: direction * boost,
              duration: 0.25,
              overwrite: true,
              onComplete: () => {
                gsap.to(loop, { timeScale: direction, duration: 1.4, ease: "power2.out" });
              },
            });
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const sequence = (hidden: boolean) =>
    items.map((item, i) => (
      <span key={`${hidden}-${i}`} aria-hidden={hidden || undefined} className="flex items-center">
        <span className="px-6 whitespace-nowrap">{item}</span>
        <span aria-hidden className="font-mono opacity-60">
          ::
        </span>
      </span>
    ));

  return (
    <div ref={root} className={cn("overflow-hidden", className)}>
      <div ref={track} className="flex w-max">
        {sequence(false)}
        {sequence(true)}
      </div>
    </div>
  );
}
