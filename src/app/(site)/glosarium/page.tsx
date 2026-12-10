import { glossary } from "content-collections";
import type { Metadata } from "next";
import { InlineMarkdown } from "@/components/inline-markdown";

export const metadata: Metadata = {
  title: "Glosarium",
  description: "Arti istilah-istilah penting dalam Rust, dijelaskan dalam Bahasa Indonesia.",
};

export default function GlossaryPage() {
  const terms = [...glossary.terms].sort((a, b) => a.term.localeCompare(b.term, "id"));

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">Glosarium</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Istilah teknis tetap ditulis dalam bahasa Inggris, seperti yang akan kamu temui di
        dokumentasi dan pesan kompilator.
      </p>
      <dl className="mt-10 divide-y border-y">
        {terms.map((item) => (
          <div
            key={item.term}
            id={item.term.toLowerCase().replace(/\s+/g, "-")}
            className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6"
          >
            <dt>
              <span className="font-mono font-bold">{item.term}</span>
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
    </div>
  );
}
