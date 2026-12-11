import type { ReactNode } from "react";
import { Ferris } from "@/components/ferris";
import { RustShowcase } from "./components/rust-showcase";

type Showcase = {
  /** Ilustrasi di samping judul kursus. */
  art: ReactNode;
  /** Bagian khas kursus, di antara pengantar dan kurikulum. */
  sections: ReactNode;
  /** Kata yang jatuh huruf demi huruf di blok penutup. */
  ctaWord: string;
};

/** Bagian halaman yang khas satu kursus. Kursus tanpa entri memakai tampilan umum saja. */
export const COURSE_SHOWCASE: Partial<Record<string, Showcase>> = {
  rust: {
    art: (
      <div className="mx-auto w-full max-w-lg">
        <Ferris
          mood="walk"
          title="Ferris, kepiting maskot Rust, berjalan menyamping"
          className="mx-auto w-[72%]"
        />
        <div aria-hidden className="mt-2 border-t-4 border-dashed border-foreground/25" />
      </div>
    ),
    sections: <RustShowcase />,
    ctaWord: "cargo run",
  },
};
