import { Marquee } from "@/features/motion/components/marquee";
import { CompilerDemo } from "./compiler-demo";
import { OwnershipStory } from "./ownership-story";

const TOPICS = [
  "ownership",
  "borrowing",
  "lifetimes",
  "trait",
  "generics",
  "pattern matching",
  "error handling",
  "closure",
  "iterator",
  "smart pointer",
  "concurrency",
  "async/await",
];

const COMMANDS = [
  "cargo new",
  "cargo run",
  "cargo test",
  "cargo clippy",
  "cargo fmt",
  "rustc --explain E0382",
  "cargo doc --open",
  "cargo build --release",
];

/** Bagian halaman kursus Rust: topik, cerita ownership, dan demo pesan error kompilator. */
export function RustShowcase() {
  return (
    <>
      <section
        aria-label="Topik dan perintah yang akan kamu temui"
        className="overflow-hidden py-16"
      >
        <Marquee
          items={TOPICS}
          className="-mx-[5vw] -rotate-2 bg-flare py-4 font-display text-[clamp(1.9rem,3.6vw,3.1rem)] leading-none font-extrabold text-flare-foreground"
        />
        <Marquee
          items={COMMANDS}
          reverse
          seconds={55}
          className="relative -mx-[5vw] mt-8 rotate-[1.5deg] bg-cobalt py-3 font-mono text-[clamp(1rem,1.6vw,1.3rem)] text-cobalt-foreground"
        />
      </section>

      <OwnershipStory />

      <section aria-labelledby="kompilator-guru" className="bg-grid py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
          <div>
            <h2
              id="kompilator-guru"
              className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold"
            >
              Kompilator sebagai guru
            </h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
              Pesan error Rust terkenal panjang tapi jujur. Di kursus ini kamu belajar membacanya,
              langsung di browser, tanpa memasang apa pun. Coba tombol di samping.
            </p>
          </div>
          <div className="lg:rotate-[1.2deg]">
            <CompilerDemo />
          </div>
        </div>
      </section>
    </>
  );
}
