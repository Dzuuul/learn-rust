"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/features/motion/lib/gsap";

/** Nama situs raksasa yang naik dari dasar layar mengikuti scroll di akhir halaman. */
export function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-letter]", {
          yPercent: 100,
          ease: "none",
          stagger: 0.04,
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <p
      ref={ref}
      aria-hidden
      className="flex overflow-clip font-stencil text-[clamp(4.5rem,18.5vw,17rem)] leading-[0.8] font-black text-flare select-none"
    >
      {[..."belajar·rust"].map((letter, i) => (
        <span key={i} data-letter className="inline-block">
          {letter}
        </span>
      ))}
    </p>
  );
}
