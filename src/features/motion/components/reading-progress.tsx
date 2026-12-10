"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../lib/gsap";

/** Garis tipis di bawah header yang terisi sesuai seberapa jauh artikel sudah dibaca. */
export function ReadingProgress({ target }: { target: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        bar.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: target, start: "top 64px", end: "bottom bottom", scrub: 0.3 },
        },
      );
    });
    return () => mm.revert();
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-14 z-40 h-1 motion-reduce:hidden"
    >
      <div ref={bar} className="h-full origin-left scale-x-0 bg-flare" />
    </div>
  );
}
