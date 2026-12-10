import type { Metadata } from "next";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { PlaygroundLazy } from "@/features/playground/components/playground-lazy";

export const metadata: Metadata = {
  title: "Playground",
  description: "Tulis dan jalankan kode Rust langsung di browser.",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <KineticText
        text="Playground"
        className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
      />
      <p className="mt-2 mb-6 max-w-[65ch] text-muted-foreground">
        Kode dikompilasi dengan Rust stable (edition 2024) di Rust Playground. Crate populer seperti{" "}
        <code className="font-mono">rand</code> dan <code className="font-mono">serde</code> bisa
        langsung dipakai.
      </p>
      <PlaygroundLazy />
    </div>
  );
}
