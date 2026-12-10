import { glossary } from "content-collections";
import type { Metadata } from "next";
import { InlineMarkdown } from "@/components/inline-markdown";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Reveal } from "@/features/motion/components/reveal";

export const metadata: Metadata = {
  title: "Glosarium",
  description: "Arti istilah-istilah penting dalam Rust, dijelaskan dalam Bahasa Indonesia.",
};

export default function GlossaryPage() {
  const terms = [...glossary.terms].sort((a, b) => a.term.localeCompare(b.term, "id"));

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <KineticText
        text="Glosarium"
        className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
      />
      <p className="animate-line-in mt-4 text-lg text-muted-foreground [--i:6]">
        Istilah teknis tetap ditulis dalam bahasa Inggris, seperti yang akan kamu temui di
        dokumentasi dan pesan kompilator.
      </p>
      <Reveal stagger={0.05}>
        <dl className="mt-10 border-b-2 border-foreground/15">
          {terms.map((item) => (
            <div
              key={item.term}
              id={item.term.toLowerCase().replace(/\s+/g, "-")}
              data-reveal
              className="grid scroll-mt-24 gap-1 border-t-2 border-foreground/15 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6"
            >
              <dt>
                <span className="font-display text-2xl leading-tight font-extrabold">
                  {item.term}
                </span>
                {item.english && (
                  <span className="block text-sm text-muted-foreground">{item.english}</span>
                )}
              </dt>
              <dd>
                <InlineMarkdown text={item.definition} />
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </div>
  );
}
