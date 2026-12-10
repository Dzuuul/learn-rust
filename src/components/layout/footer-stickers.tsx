"use client";

import type { CSSProperties } from "react";
import { useRef } from "react";
import { Draggable, gsap, MOTION_OK, useGSAP } from "@/features/motion/lib/gsap";
import { cn } from "@/lib/utils";

const SHAPE = {
  circle: "size-20 rounded-full sm:size-28",
  crate:
    "size-20 rounded-xl shadow-[inset_0_0_0_6px_rgb(0_0_0/0.12),inset_0_-10px_0_rgb(0_0_0/0.1)] sm:size-28",
  pill: "h-12 rounded-full px-5 sm:h-16 sm:px-7",
  tag: "h-14 rounded-lg px-5 sm:h-20 sm:px-6",
  hex: "size-24 [clip-path:polygon(25%_6%,75%_6%,100%_50%,75%_94%,25%_94%,0_50%)] sm:size-32",
} as const;

const TONE = {
  flare: "bg-flare text-flare-foreground",
  cobalt: "bg-cobalt text-cobalt-foreground",
  signal: "bg-signal text-signal-foreground",
  paper: "bg-[#edf0f5] text-[#0e1838]",
  hazard: "bg-hazard text-[#0e1838]",
} as const;

type Sticker = {
  label: string;
  shape: keyof typeof SHAPE;
  tone: keyof typeof TONE;
  /** Posisi diam di tumpukan: tengah stiker dari kiri (%) dan jarak dari dasar. */
  x: number;
  y: string;
  rotate: number;
  desktopOnly?: boolean;
  stencil?: boolean;
};

/** Tipe dan kata kunci Rust yang akan ditemui di kursus, ditumpuk seperti stiker di peti. */
const STICKERS: Sticker[] = [
  { label: "&str", shape: "circle", tone: "flare", x: 7, y: "0rem", rotate: -12 },
  { label: "Box<T>", shape: "crate", tone: "cobalt", x: 17, y: "0rem", rotate: 8 },
  {
    label: "Option<T>",
    shape: "pill",
    tone: "paper",
    x: 13,
    y: "6.5rem",
    rotate: -6,
    desktopOnly: true,
  },
  { label: "'a", shape: "circle", tone: "signal", x: 27, y: "0.5rem", rotate: 14 },
  { label: "Result<T, E>", shape: "pill", tone: "flare", x: 38, y: "0rem", rotate: 4 },
  {
    label: "mut",
    shape: "hex",
    tone: "cobalt",
    x: 33,
    y: "4.5rem",
    rotate: -10,
    desktopOnly: true,
  },
  { label: "unsafe", shape: "tag", tone: "hazard", x: 52, y: "0rem", rotate: -4 },
  {
    label: "Vec<T>",
    shape: "pill",
    tone: "signal",
    x: 56,
    y: "5rem",
    rotate: 9,
    desktopOnly: true,
  },
  {
    label: "impl Trait",
    shape: "tag",
    tone: "paper",
    x: 68,
    y: "0rem",
    rotate: -7,
    desktopOnly: true,
  },
  { label: "?", shape: "circle", tone: "flare", x: 74, y: "4rem", rotate: 16 },
  {
    label: "async",
    shape: "pill",
    tone: "cobalt",
    x: 82,
    y: "0rem",
    rotate: -9,
    desktopOnly: true,
  },
  { label: "cargo", shape: "crate", tone: "signal", x: 92, y: "0rem", rotate: 6, stencil: true },
];

/**
 * Stiker jatuh dan memantul saat footer terlihat, lalu bisa diseret dan dilempar.
 * Hiasan saja: disembunyikan dari pembaca layar. Tanpa gerak, stiker langsung diam di tumpukan.
 */
export function FooterStickers() {
  const pile = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = pile.current;
      if (!container) return;
      const stickers = gsap.utils.toArray<HTMLElement>("[data-sticker]", container);
      const mm = gsap.matchMedia();

      mm.add({ motion: MOTION_OK, reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
        const motion = Boolean(context.conditions?.motion);
        if (motion) {
          gsap.set(stickers, { y: () => -(container.offsetHeight + gsap.utils.random(80, 360)) });
          gsap.to(stickers, {
            y: 0,
            duration: () => gsap.utils.random(1.1, 1.7),
            ease: "bounce.out",
            stagger: { each: 0.07, from: "random" },
            scrollTrigger: { trigger: container, start: "top 80%", once: true },
          });
        }
        const draggables = Draggable.create(stickers, {
          bounds: container,
          inertia: motion,
          edgeResistance: 0.7,
          zIndexBoost: true,
          onPress() {
            gsap.to(this.target, { scale: 1.08, duration: 0.2 });
          },
          onRelease() {
            gsap.to(this.target, { scale: 1, duration: 0.4, ease: "back.out(3)" });
          },
        });
        return () => draggables.forEach((d) => d.kill());
      });
      return () => mm.revert();
    },
    { scope: pile },
  );

  return (
    <div ref={pile} aria-hidden className="relative h-64 touch-pan-y select-none sm:h-80">
      <p className="absolute top-6 right-4 hidden font-mono text-sm text-night-foreground/60 sm:right-6 pointer-fine:block">
        {"// stiker ini bisa diseret"}
      </p>
      {STICKERS.map((sticker) => (
        <span
          key={sticker.label}
          data-sticker
          style={
            {
              left: `${sticker.x}%`,
              bottom: sticker.y,
              rotate: `${sticker.rotate}deg`,
            } as CSSProperties
          }
          className={cn(
            "absolute -translate-x-1/2 cursor-grab items-center justify-center text-center leading-none font-bold whitespace-nowrap shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)] active:cursor-grabbing",
            sticker.desktopOnly ? "hidden sm:flex" : "flex",
            sticker.stencil ? "font-stencil text-2xl sm:text-4xl" : "font-mono text-lg sm:text-2xl",
            SHAPE[sticker.shape],
            TONE[sticker.tone],
          )}
        >
          {sticker.tone === "hazard" ? (
            <span className="rounded-sm bg-[#edf0f5] px-2 py-1">{sticker.label}</span>
          ) : (
            sticker.label
          )}
        </span>
      ))}
    </div>
  );
}
