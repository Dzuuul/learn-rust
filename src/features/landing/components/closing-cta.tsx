"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/features/motion/lib/gsap";

/**
 * Blok penutup oranye. Tepi atasnya melengkung lalu merata saat digulir, dan `word`
 * (misalnya "cargo run") jatuh huruf demi huruf ketika terlihat.
 */
export function ClosingCta({ word, children }: { word: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-arc]",
          { scaleY: 1 },
          {
            scaleY: 0.15,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "top 30%",
              scrub: true,
            },
          },
        );
        gsap.from("[data-drop]", {
          yPercent: -130,
          rotate: () => gsap.utils.random(-30, 30),
          opacity: 0,
          duration: 1.1,
          ease: "bounce.out",
          stagger: 0.06,
          scrollTrigger: { trigger: root.current, start: "top 65%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="mulai-title"
      className="relative mt-[max(6rem,9vw)] bg-flare text-flare-foreground"
    >
      <div
        data-arc
        aria-hidden
        className="absolute inset-x-0 bottom-[calc(100%-1px)] h-[7vw] origin-bottom rounded-t-[50%_100%] bg-flare"
      />
      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 lg:pt-24 lg:pb-32">
        <p
          aria-hidden
          className="flex flex-wrap pb-[0.18em] font-stencil text-[clamp(5rem,19vw,17rem)] leading-[0.78] font-black select-none"
        >
          {[...word].map((char, i) =>
            char === " " ? (
              <span key={i} className="w-[0.25em]" />
            ) : (
              <span key={i} data-drop className="inline-block">
                {char}
              </span>
            ),
          )}
        </p>
        {children}
      </div>
    </section>
  );
}
