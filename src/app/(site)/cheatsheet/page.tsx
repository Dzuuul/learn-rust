import { cheatsheet } from "content-collections";
import type { Metadata } from "next";
import { MdxContent } from "@/features/curriculum/components/mdx-content";
import { TableOfContents } from "@/features/curriculum/components/table-of-contents";

export const metadata: Metadata = { title: cheatsheet.title, description: cheatsheet.description };

export default function CheatsheetPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-12">
      <article className="min-w-0">
        <h1 className="text-4xl font-extrabold tracking-tight">{cheatsheet.title}</h1>
        <p className="mt-3 mb-10 max-w-[65ch] text-lg text-muted-foreground">
          {cheatsheet.description}
        </p>
        <MdxContent code={cheatsheet.body} />
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-22">
          <TableOfContents headings={cheatsheet.headings} />
        </div>
      </aside>
    </div>
  );
}
