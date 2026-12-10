import type { Metadata } from "next";
import { PlaygroundLazy } from "@/features/playground/components/playground-lazy";

export const metadata: Metadata = {
  title: "Playground",
  description: "Tulis dan jalankan kode Rust langsung di browser.",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Playground</h1>
      <p className="mt-2 mb-6 max-w-[65ch] text-muted-foreground">
        Kode dikompilasi dengan Rust stable (edition 2024) di Rust Playground. Crate populer seperti{" "}
        <code className="font-mono">rand</code> dan <code className="font-mono">serde</code> bisa
        langsung dipakai.
      </p>
      <PlaygroundLazy />
    </div>
  );
}
