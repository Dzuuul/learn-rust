import type { Metadata } from "next";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { PlaygroundLazy } from "@/features/playground/components/playground-lazy";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Tulis dan jalankan kode Rust, SQL, TypeScript, React, MongoDB, Redis, dan Git langsung di browser.",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <KineticText
        text="Playground"
        className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
      />
      <p className="mt-2 mb-6 max-w-[65ch] text-muted-foreground">
        Tulis dan jalankan kode tanpa memasang apa pun. Pilih bahasa sesuai kursus yang sedang kamu
        pelajari.
      </p>
      <PlaygroundLazy />
    </div>
  );
}
