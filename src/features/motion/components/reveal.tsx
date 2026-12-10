"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "../lib/gsap";

/**
 * Memunculkan setiap elemen [data-reveal] di dalamnya saat masuk layar, berkelompok dan
 * bertahap. Varian lewat nilai atribut: "rise" (bawaan), "stamp", "slide".
 * CSS menyembunyikan elemen ini hanya jika JavaScript aktif, dengan failsafe: elemen tetap
 * muncul sendiri setelah 2,5 detik jika skrip gagal dimuat.
 */
export function Reveal({
  children,
  className,
  stagger = 0.08,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", ref.current);
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        for (const el of items) {
          el.style.animation = "none";
          gsap.set(el, FROM[el.dataset.reveal as Variant] ?? FROM.rise);
        }
        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              duration: 0.9,
              ease: "expo.out",
              stagger,
              clearProps: "transform",
            }),
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

type Variant = "rise" | "stamp" | "slide";

const FROM: Record<Variant, gsap.TweenVars> = {
  rise: { opacity: 0, y: 56 },
  stamp: { opacity: 0, scale: 1.35, rotate: -6 },
  slide: { opacity: 0, x: -48 },
};
