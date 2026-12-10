import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Satu-satunya tempat plugin GSAP didaftarkan. Komponen klien mengimpor dari sini. */
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, Draggable, InertiaPlugin, Physics2DPlugin);
}

/** Kondisi gsap.matchMedia() yang dipakai di seluruh situs. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP_MOTION = "(prefers-reduced-motion: no-preference) and (min-width: 1024px)";
export const FINE_POINTER = "(prefers-reduced-motion: no-preference) and (pointer: fine)";

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { Draggable, gsap, ScrollTrigger, useGSAP };
